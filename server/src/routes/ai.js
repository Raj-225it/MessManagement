const express = require('express')
const router = express.Router()
const { Inventory } = require('../models/Inventory')
const { auth } = require('../middleware/auth')

// Lazy load Gemini model to avoid startup errors
let model = null
let modelInitAttempted = false

const getModel = () => {
  try {
    console.log('getModel called, current model:', model ? 'exists' : 'null')
    console.log('GEMINI_API_KEY exists:', !!process.env.GEMINI_API_KEY)
    console.log('GEMINI_API_KEY value starts with:', process.env.GEMINI_API_KEY?.substring(0, 10) + '...')

    if (!model) {
      if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
        console.log('API key not configured or is placeholder')
        return null
      }
      console.log('Initializing Gemini model...')
      const { GoogleGenerativeAI } = require('@google/generative-ai')
      const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
      model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })
      console.log('Gemini model initialized successfully')
    }
    return model
  } catch (err) {
    console.error('Failed to initialize Gemini model:', err)
    return null
  }
}

// Generate meal suggestions based on ingredients
router.post('/meal-suggestions', auth(['manager', 'student_rep']), async (req, res) => {
  console.log('=== AI meal-suggestions endpoint hit ===')

  // Explicitly set CORS headers for this long-running request
  res.setHeader('Access-Control-Allow-Origin', 'http://localhost:5173')
  res.setHeader('Access-Control-Allow-Credentials', 'true')

  try {
    console.log('Request body:', JSON.stringify(req.body))

    let geminiModel
    try {
      geminiModel = getModel()
    } catch (modelErr) {
      console.error('Error getting model:', modelErr)
      return res.status(503).json({
        message: 'Failed to initialize AI service.',
        error: modelErr.message
      })
    }

    if (!geminiModel) {
      return res.status(503).json({
        message: 'AI service not configured. Please add GEMINI_API_KEY to your .env file.',
        setup: 'Get your API key from https://aistudio.google.com/app/apikey'
      })
    }

    const { ingredients, mealType, servings, dietaryRestrictions } = req.body

    if (!ingredients || !Array.isArray(ingredients) || ingredients.length === 0) {
      return res.status(400).json({ message: 'Please provide ingredients as an array' })
    }

    // Build the prompt for Gemini
    const prompt = `You are a professional mess/hostel chef assistant. Generate creative and practical meal suggestions.

Available Ingredients: ${ingredients.join(', ')}
Meal Type: ${mealType || 'Any'}
Number of Servings: ${servings || '50-100 students'}
Dietary Restrictions: ${dietaryRestrictions || 'None'}

Please suggest 3-5 delicious, nutritious, and budget-friendly meal options that can be prepared in a mess/hostel kitchen. For each suggestion, provide:

1. Dish Name
2. Brief Description (1-2 sentences)
3. Main Ingredients Used (from the available list)
4. Preparation Time
5. Difficulty Level (Easy/Medium/Hard)
6. Nutritional Highlights
7. Student Appeal Rating (1-5 stars)

Format each suggestion clearly and make them practical for large-scale cooking. Focus on Indian cuisine preferences but include variety.`

    console.log('Calling Gemini API with', ingredients.length, 'ingredients...')

    let text
    try {
      const result = await geminiModel.generateContent(prompt)
      const response = result.response
      text = response.text()
      console.log('Gemini API response received, length:', text.length)
    } catch (geminiErr) {
      console.error('Gemini API call failed:', geminiErr.message)
      return res.status(500).json({
        message: 'Failed to get response from AI service.',
        error: geminiErr.message
      })
    }

    // Check if response is already sent/closed
    if (res.headersSent) {
      console.error('Headers already sent, cannot send response')
      return
    }

    const responseData = {
      success: true,
      suggestions: text,
      ingredientsUsed: ingredients,
      generatedAt: new Date().toISOString(),
    }

    console.log('Sending response to client...')
    return res.json(responseData)
  } catch (err) {
    console.error('Gemini AI Error:', err.message || err)
    console.error('Error stack:', err.stack)

    // Check if response is already sent
    if (res.headersSent) {
      console.error('Headers already sent, cannot send error response')
      return
    }

    // Handle rate limit errors
    if (err.status === 429 || err.message?.includes('429') || err.message?.includes('quota')) {
      return res.status(429).json({
        message: 'AI service quota exceeded. Please wait a few minutes and try again.',
        suggestion: 'The free tier has limited requests. Wait 1-2 minutes or upgrade your plan.',
        helpUrl: 'https://ai.google.dev/gemini-api/docs/rate-limits'
      })
    }

    if (err.message?.includes('API_KEY')) {
      return res.status(503).json({
        message: 'Invalid Gemini API key. Please check your GEMINI_API_KEY in .env file.',
        setup: 'Get your API key from https://aistudio.google.com/app/apikey'
      })
    }

    // Return a proper error response
    return res.status(500).json({
      message: 'Failed to generate meal suggestions. Please try again.',
      error: err.message || 'Unknown error'
    })
  }
})

// Get available inventory items for suggestions
router.get('/available-ingredients', auth(['manager', 'student_rep']), async (req, res, next) => {
  try {
    const inventory = await Inventory.find({ qty: { $gt: 0 } }).sort({ itemName: 1 })

    const ingredients = inventory.map(item => ({
      id: item._id,
      name: item.itemName,
      quantity: item.qty,
      unit: item.unit,
    }))

    res.json(ingredients)
  } catch (err) {
    console.error('Failed to fetch inventory', err)
    next(err)
  }
})

// Quick suggestion with current inventory
router.post('/quick-meal-suggestion', auth(['manager', 'student_rep']), async (req, res, next) => {
  try {
    const geminiModel = getModel()
    if (!geminiModel) {
      return res.status(503).json({
        message: 'AI service not configured. Please add GEMINI_API_KEY to your .env file.',
        setup: 'Get your API key from https://aistudio.google.com/app/apikey'
      })
    }

    // Get all available inventory items
    const inventory = await Inventory.find({ qty: { $gt: 0 } }).sort({ itemName: 1 })

    if (inventory.length === 0) {
      return res.status(400).json({ message: 'No ingredients available in inventory. Please add items to inventory first.' })
    }

    const ingredients = inventory.map(item => item.itemName)
    const { mealType } = req.body

    const prompt = `You are a professional mess/hostel chef assistant. Based on the current inventory, suggest ONE complete meal plan.

Available Ingredients: ${ingredients.join(', ')}
Meal Type: ${mealType || 'Lunch'}

Provide a complete meal plan with:
1. Main Dish
2. Side Dish or Accompaniment
3. Vegetable/Salad
4. Estimated time and difficulty

Keep it practical for serving 50-100 students in a hostel mess. Format the response in a clear, structured way.`

    const result = await geminiModel.generateContent(prompt)
    const response = await result.response
    const text = response.text()

    res.json({
      success: true,
      mealPlan: text,
      availableIngredients: ingredients,
      generatedAt: new Date(),
    })
  } catch (err) {
    console.error('Gemini AI Error:', err)

    // Handle rate limit errors
    if (err.status === 429 || err.message?.includes('429') || err.message?.includes('quota')) {
      return res.status(429).json({
        message: 'AI service quota exceeded. The free tier has limited requests per minute/day.',
        suggestion: 'Please wait a few minutes and try again, or upgrade your Gemini API plan.',
        helpUrl: 'https://ai.google.dev/gemini-api/docs/rate-limits'
      })
    }

    if (err.message?.includes('API_KEY')) {
      return res.status(503).json({
        message: 'Invalid Gemini API key. Please check your GEMINI_API_KEY in .env file.',
        setup: 'Get your API key from https://aistudio.google.com/app/apikey'
      })
    }
    next(err)
  }
})

// Estimate inventory usage for meals
router.post('/estimate-inventory', auth(['manager', 'student_rep']), async (req, res) => {
  try {
    const geminiModel = getModel()
    if (!geminiModel) {
      return res.status(503).json({
        message: 'AI service not configured. Please add GEMINI_API_KEY to your .env file.',
      })
    }

    const { meals, servings, selectedIngredients } = req.body

    if (!meals || !Array.isArray(meals) || meals.length === 0) {
      return res.status(400).json({ message: 'Please provide meals array' })
    }

    // Get current inventory
    const inventory = await Inventory.find().sort({ itemName: 1 })
    const inventoryMap = {}
    inventory.forEach(item => {
      inventoryMap[item.itemName.toLowerCase()] = {
        id: item._id,
        name: item.itemName,
        quantity: item.qty,
        unit: item.unit,
      }
    })

    // Filter to only selected ingredients if provided
    const relevantIngredients = selectedIngredients && selectedIngredients.length > 0
      ? selectedIngredients.map(name => name.toLowerCase())
      : Object.keys(inventoryMap)

    const ingredientsList = relevantIngredients
      .filter(name => inventoryMap[name])
      .map(name => `${inventoryMap[name].name}: ${inventoryMap[name].quantity} ${inventoryMap[name].unit}`)
      .join('\n')

    const prompt = `You are a professional mess/hostel kitchen inventory manager. Estimate the ingredient usage for the following meals.

MEALS TO PREPARE:
${meals.map((m, i) => `${i + 1}. ${m}`).join('\n')}

NUMBER OF SERVINGS: ${servings || '50-100 students'}

AVAILABLE INVENTORY:
${ingredientsList}

Please provide a JSON response (and ONLY JSON, no markdown) with this exact structure:
{
  "estimatedUsage": [
    { "ingredient": "ingredient name", "amountUsed": number, "unit": "unit", "remainingAfter": number }
  ],
  "totalMealsCost": "estimated cost range",
  "warnings": ["any warnings about low stock or missing ingredients"],
  "notes": "any additional notes about the estimation"
}

Be realistic with quantities for large-scale mess cooking. Only include ingredients from the available inventory list.`

    const result = await geminiModel.generateContent(prompt)
    const response = result.response
    const text = response.text()

    // Try to parse JSON from response
    let parsedEstimate
    try {
      // Extract JSON from response (handle markdown code blocks)
      const jsonMatch = text.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        parsedEstimate = JSON.parse(jsonMatch[0])
      } else {
        throw new Error('No JSON found in response')
      }
    } catch (parseErr) {
      console.error('Failed to parse AI response as JSON:', parseErr)
      // Return raw text if parsing fails
      return res.json({
        success: true,
        rawEstimate: text,
        parsed: false,
      })
    }

    res.json({
      success: true,
      estimate: parsedEstimate,
      parsed: true,
      currentInventory: inventory.map(i => ({
        id: i._id,
        name: i.itemName,
        quantity: i.qty,
        unit: i.unit,
      })),
    })
  } catch (err) {
    console.error('Inventory estimation error:', err)

    // Handle rate limit errors
    if (err.status === 429 || err.message?.includes('429') || err.message?.includes('quota')) {
      return res.status(429).json({
        message: 'AI service quota exceeded. Please wait a few minutes and try again.',
        suggestion: 'The free tier has limited requests. Wait 1-2 minutes or upgrade your plan.',
      })
    }

    return res.status(500).json({
      message: 'Failed to estimate inventory usage',
      error: err.message,
    })
  }
})

// Update inventory after meal preparation (deduct used amounts)
router.post('/deduct-inventory', auth(['manager', 'student_rep']), async (req, res) => {
  try {
    const { deductions } = req.body

    if (!deductions || !Array.isArray(deductions)) {
      return res.status(400).json({ message: 'Please provide deductions array' })
    }

    const results = []
    for (const item of deductions) {
      const { ingredientName, amountToDeduct } = item

      // Find inventory item (case-insensitive)
      const inventoryItem = await Inventory.findOne({
        itemName: { $regex: new RegExp(`^${ingredientName}$`, 'i') }
      })

      if (inventoryItem) {
        const newQty = Math.max(0, inventoryItem.qty - amountToDeduct)
        await Inventory.findByIdAndUpdate(inventoryItem._id, {
          qty: newQty,
          lastUpdated: new Date(),
        })
        results.push({
          ingredient: inventoryItem.itemName,
          previousQty: inventoryItem.qty,
          deducted: amountToDeduct,
          newQty,
        })
      } else {
        results.push({
          ingredient: ingredientName,
          error: 'Not found in inventory',
        })
      }
    }

    res.json({
      success: true,
      message: 'Inventory updated successfully',
      updates: results,
    })
  } catch (err) {
    console.error('Deduct inventory error:', err)
    return res.status(500).json({
      message: 'Failed to update inventory',
      error: err.message,
    })
  }
})

module.exports = router
