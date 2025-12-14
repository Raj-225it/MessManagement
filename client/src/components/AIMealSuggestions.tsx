import {
  Calendar,
  ChefHat,
  Lightbulb,
  Loader2,
  Package,
  Sparkles,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../lib/api";

interface Ingredient {
  id: string;
  name: string;
  quantity: number;
  unit: string;
}

interface InventoryEstimate {
  ingredient: string;
  amountUsed: number;
  unit: string;
  remainingAfter: number;
}

interface EstimationResult {
  estimatedUsage: InventoryEstimate[];
  totalMealsCost?: string;
  warnings?: string[];
  notes?: string;
}

interface ManualDeduction {
  ingredientName: string;
  amountToDeduct: number;
}

interface AIMealSuggestionsProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AIMealSuggestions({
  isOpen,
  onClose,
}: AIMealSuggestionsProps) {
  const [loading, setLoading] = useState(false);
  const [quickLoading, setQuickLoading] = useState(false);
  const [addingToMenu, setAddingToMenu] = useState(false);
  const [availableIngredients, setAvailableIngredients] = useState<
    Ingredient[]
  >([]);
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [mealType, setMealType] = useState("lunch");
  const [servings, setServings] = useState("50-100");
  const [dietaryRestrictions, setDietaryRestrictions] = useState("");
  const [suggestions, setSuggestions] = useState("");

  // New state for adding to menu
  const [showAddToMenuForm, setShowAddToMenuForm] = useState(false);
  const [menuWeek, setMenuWeek] = useState("");
  const [selectedDay, setSelectedDay] = useState("monday");
  const [extractedMeals, setExtractedMeals] = useState<string[]>([]);
  const [selectedMeals, setSelectedMeals] = useState<string[]>([]);

  // Inventory estimation state
  const [estimating, setEstimating] = useState(false);
  const [estimation, setEstimation] = useState<EstimationResult | null>(null);
  const [showManualDeduction, setShowManualDeduction] = useState(false);
  const [manualDeductions, setManualDeductions] = useState<ManualDeduction[]>(
    []
  );
  const [deducting, setDeducting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadAvailableIngredients();
      // Set default week to current Monday (YYYY-MM-DD format)
      const now = new Date();
      const dayOfWeek = now.getDay();
      const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // Get Monday
      const monday = new Date(now);
      monday.setDate(now.getDate() + diff);
      setMenuWeek(monday.toISOString().split("T")[0]);
    }
  }, [isOpen]);

  // Extract meal names from AI suggestions
  const extractMealNames = (text: string): string[] => {
    const meals: string[] = [];
    const lines = text.split("\n");

    for (const line of lines) {
      // Match patterns like "1. Dish Name", "**Dish Name**", "### Dish Name"
      const patterns = [
        /^\d+\.\s*\*?\*?([^*\n:]+)/, // "1. Dish Name" or "1. **Dish Name"
        /^\*\*([^*]+)\*\*/, // "**Dish Name**"
        /^###?\s*(.+)/, // "## Dish Name" or "### Dish Name"
        /^[-•]\s*\*?\*?([^*\n:]+)/, // "- Dish Name" or "• Dish Name"
      ];

      for (const pattern of patterns) {
        const match = line.trim().match(pattern);
        if (match && match[1]) {
          const mealName = match[1].trim().replace(/\*+/g, "").trim();
          if (
            mealName.length > 2 &&
            mealName.length < 100 &&
            !mealName.toLowerCase().includes("description")
          ) {
            meals.push(mealName);
            break;
          }
        }
      }
    }

    return [...new Set(meals)].slice(0, 10); // Remove duplicates, max 10 meals
  };

  // Handle adding meals to menu
  const handleAddToMenu = async () => {
    if (!menuWeek.trim()) {
      toast.error("Please select a week start date");
      return;
    }

    if (selectedMeals.length === 0) {
      toast.error("Please select at least one meal to add");
      return;
    }

    setAddingToMenu(true);

    try {
      // Create the menu with selected meals for the chosen day
      const itemsByDay = {
        monday: [] as string[],
        tuesday: [] as string[],
        wednesday: [] as string[],
        thursday: [] as string[],
        friday: [] as string[],
        saturday: [] as string[],
        sunday: [] as string[],
      };

      itemsByDay[selectedDay as keyof typeof itemsByDay] = selectedMeals;

      await api.post("/menus", {
        week: menuWeek,
        itemsByDay,
      });

      toast.success("Menu created successfully!");
      setShowAddToMenuForm(false);
      setSuggestions("");
      setSelectedMeals([]);
      onClose();
    } catch (err: any) {
      console.error("Failed to create menu", err);
      toast.error(err.response?.data?.message || "Failed to create menu");
    } finally {
      setAddingToMenu(false);
    }
  };

  // When suggestions are generated, extract meal names
  useEffect(() => {
    if (suggestions) {
      const meals = extractMealNames(suggestions);
      setExtractedMeals(meals);
      setSelectedMeals(meals); // Select all by default
    } else {
      setExtractedMeals([]);
      setSelectedMeals([]);
    }
  }, [suggestions]);

  const toggleMealSelection = (meal: string) => {
    if (selectedMeals.includes(meal)) {
      setSelectedMeals(selectedMeals.filter((m) => m !== meal));
    } else {
      setSelectedMeals([...selectedMeals, meal]);
    }
  };

  // Estimate inventory usage for selected meals
  const handleEstimateInventory = async () => {
    if (selectedMeals.length === 0) {
      toast.error("Please select at least one meal to estimate");
      return;
    }

    setEstimating(true);
    setEstimation(null);

    try {
      const res = await api.post(
        "/ai/estimate-inventory",
        {
          meals: selectedMeals,
          servings,
          selectedIngredients,
        },
        { timeout: 60000 }
      );

      if (res.data.parsed && res.data.estimate) {
        setEstimation(res.data.estimate);
        // Initialize manual deductions from AI estimation
        const initialDeductions =
          res.data.estimate.estimatedUsage?.map((item: InventoryEstimate) => ({
            ingredientName: item.ingredient,
            amountToDeduct: item.amountUsed,
          })) || [];
        setManualDeductions(initialDeductions);
        toast.success("Inventory estimation complete!");
      } else {
        toast.error("Could not parse AI estimation. Please try again.");
      }
    } catch (err: any) {
      console.error("Failed to estimate inventory", err);
      toast.error(
        err.response?.data?.message || "Failed to estimate inventory usage"
      );
    } finally {
      setEstimating(false);
    }
  };

  // Update manual deduction amount
  const updateManualDeduction = (ingredientName: string, amount: number) => {
    setManualDeductions((prev) =>
      prev.map((d) =>
        d.ingredientName === ingredientName
          ? { ...d, amountToDeduct: amount }
          : d
      )
    );
  };

  // Add new ingredient to manual deductions
  const addManualDeduction = (ingredientName: string) => {
    if (manualDeductions.find((d) => d.ingredientName === ingredientName)) {
      toast.error("Ingredient already in the list");
      return;
    }
    setManualDeductions((prev) => [
      ...prev,
      { ingredientName, amountToDeduct: 0 },
    ]);
  };

  // Remove ingredient from manual deductions
  const removeManualDeduction = (ingredientName: string) => {
    setManualDeductions((prev) =>
      prev.filter((d) => d.ingredientName !== ingredientName)
    );
  };

  // Apply inventory deductions
  const handleApplyDeductions = async () => {
    const validDeductions = manualDeductions.filter(
      (d) => d.amountToDeduct > 0
    );

    if (validDeductions.length === 0) {
      toast.error("No deductions to apply");
      return;
    }

    setDeducting(true);

    try {
      const res = await api.post("/ai/deduct-inventory", {
        deductions: validDeductions,
      });

      if (res.data.success) {
        toast.success("Inventory updated successfully!");
        // Refresh available ingredients
        loadAvailableIngredients();
        setEstimation(null);
        setManualDeductions([]);
        setShowManualDeduction(false);
      }
    } catch (err: any) {
      console.error("Failed to update inventory", err);
      toast.error(err.response?.data?.message || "Failed to update inventory");
    } finally {
      setDeducting(false);
    }
  };

  const loadAvailableIngredients = async () => {
    try {
      const res = await api.get("/ai/available-ingredients");
      setAvailableIngredients(res.data);
    } catch (err) {
      console.error("Failed to load ingredients", err);
      toast.error("Failed to load available ingredients");
    }
  };

  const handleToggleIngredient = (ingredientName: string) => {
    if (selectedIngredients.includes(ingredientName)) {
      setSelectedIngredients(
        selectedIngredients.filter((i) => i !== ingredientName)
      );
    } else {
      setSelectedIngredients([...selectedIngredients, ingredientName]);
    }
  };

  const handleSelectAll = () => {
    setSelectedIngredients(availableIngredients.map((i) => i.name));
  };

  const handleClearAll = () => {
    setSelectedIngredients([]);
  };

  const handleGetSuggestions = async () => {
    if (selectedIngredients.length === 0) {
      toast.error("Please select at least one ingredient");
      return;
    }

    setLoading(true);
    setSuggestions("");

    try {
      const res = await api.post(
        "/ai/meal-suggestions",
        {
          ingredients: selectedIngredients,
          mealType,
          servings,
          dietaryRestrictions,
        },
        {
          timeout: 60000, // 60 seconds timeout for AI requests
        }
      );

      setSuggestions(res.data.suggestions);
      toast.success("AI suggestions generated!");
    } catch (err: any) {
      console.error("Failed to get suggestions", err);
      if (err.code === "ECONNABORTED") {
        toast.error(
          "Request timed out. The AI is taking too long. Please try again."
        );
      } else {
        toast.error(
          err.response?.data?.message || "Failed to generate suggestions"
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleQuickSuggestion = async () => {
    setQuickLoading(true);
    setSuggestions("");

    try {
      const res = await api.post(
        "/ai/quick-meal-suggestion",
        {
          mealType,
        },
        {
          timeout: 60000, // 60 seconds timeout for AI requests
        }
      );

      setSuggestions(res.data.mealPlan);
      toast.success("Quick meal plan generated!");
    } catch (err: any) {
      console.error("Failed to get quick suggestion", err);
      if (err.code === "ECONNABORTED") {
        toast.error(
          "Request timed out. The AI is taking too long. Please try again."
        );
      } else {
        toast.error(
          err.response?.data?.message || "Failed to generate meal plan"
        );
      }
    } finally {
      setQuickLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="relative max-h-[90vh] w-full max-w-5xl overflow-hidden rounded-xl border border-slate-700/50 bg-gradient-to-br from-slate-900 via-slate-900 to-purple-900/20 shadow-2xl">
        {/* Header */}
        <div className="border-b border-slate-700/50 bg-gradient-to-r from-purple-600/20 to-pink-600/20 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-purple-500/20 p-3">
                <Sparkles className="h-6 w-6 text-purple-400" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">
                  AI Meal Suggestions
                </h2>
                <p className="text-sm text-slate-400">
                  Powered by Google Gemini 2.5 Flash
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        <div className="grid max-h-[calc(90vh-120px)] gap-6 overflow-y-auto p-6 lg:grid-cols-2">
          {/* Left Panel - Ingredient Selection */}
          <div className="space-y-4">
            <div className="rounded-lg border border-slate-700/50 bg-slate-800/40 p-4">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-200">
                  <ChefHat className="h-5 w-5 text-emerald-400" />
                  Available Ingredients
                </h3>
                <div className="flex gap-2">
                  <button
                    onClick={handleSelectAll}
                    className="rounded-lg bg-emerald-600/20 px-3 py-1 text-xs font-medium text-emerald-400 hover:bg-emerald-600/30"
                  >
                    Select All
                  </button>
                  <button
                    onClick={handleClearAll}
                    className="rounded-lg bg-slate-700/50 px-3 py-1 text-xs font-medium text-slate-300 hover:bg-slate-700"
                  >
                    Clear
                  </button>
                </div>
              </div>

              <div className="max-h-60 space-y-2 overflow-y-auto">
                {availableIngredients.length === 0 ? (
                  <p className="text-center text-sm text-slate-500">
                    No ingredients available in inventory
                  </p>
                ) : (
                  availableIngredients.map((ingredient) => (
                    <label
                      key={ingredient.id}
                      className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-700/50 bg-slate-800/50 p-3 hover:bg-slate-700/50"
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={selectedIngredients.includes(
                            ingredient.name
                          )}
                          onChange={() =>
                            handleToggleIngredient(ingredient.name)
                          }
                          className="h-4 w-4 rounded border-slate-600 bg-slate-700 text-emerald-600 focus:ring-2 focus:ring-emerald-500"
                        />
                        <span className="text-sm font-medium text-slate-200">
                          {ingredient.name}
                        </span>
                      </div>
                      <span className="text-xs text-slate-400">
                        {ingredient.quantity} {ingredient.unit}
                      </span>
                    </label>
                  ))
                )}
              </div>

              <div className="mt-4 rounded-lg bg-purple-500/10 p-3">
                <p className="text-xs text-purple-300">
                  Selected: {selectedIngredients.length} ingredient(s)
                </p>
              </div>
            </div>

            {/* Meal Configuration */}
            <div className="space-y-3 rounded-lg border border-slate-700/50 bg-slate-800/40 p-4">
              <h3 className="text-sm font-semibold text-slate-200">
                Meal Configuration
              </h3>

              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  Meal Type
                </label>
                <select
                  value={mealType}
                  onChange={(e) => setMealType(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800/50 px-3 py-2 text-sm text-slate-100"
                >
                  <option value="breakfast">Breakfast</option>
                  <option value="lunch">Lunch</option>
                  <option value="dinner">Dinner</option>
                  <option value="snacks">Snacks</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  Servings
                </label>
                <input
                  type="text"
                  value={servings}
                  onChange={(e) => setServings(e.target.value)}
                  placeholder="e.g., 50-100 students"
                  className="w-full rounded-lg border border-slate-700 bg-slate-800/50 px-3 py-2 text-sm text-slate-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  Dietary Restrictions (Optional)
                </label>
                <input
                  type="text"
                  value={dietaryRestrictions}
                  onChange={(e) => setDietaryRestrictions(e.target.value)}
                  placeholder="e.g., Vegetarian, No onion-garlic"
                  className="w-full rounded-lg border border-slate-700 bg-slate-800/50 px-3 py-2 text-sm text-slate-100"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2">
              <button
                onClick={handleGetSuggestions}
                disabled={loading || selectedIngredients.length === 0}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 px-4 py-3 font-semibold text-white shadow-lg hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5" />
                    Generate AI Suggestions
                  </>
                )}
              </button>

              <button
                onClick={handleQuickSuggestion}
                disabled={quickLoading || availableIngredients.length === 0}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-emerald-600/50 bg-emerald-600/20 px-4 py-2 text-sm font-medium text-emerald-400 hover:bg-emerald-600/30 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {quickLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Lightbulb className="h-4 w-4" />
                    Quick Meal Plan (Use All Available)
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right Panel - AI Suggestions */}
          <div className="rounded-lg border border-slate-700/50 bg-slate-800/40 p-4">
            <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-200">
              <Sparkles className="h-5 w-5 text-purple-400" />
              AI Suggestions
            </h3>

            <div className="min-h-[400px] max-h-[600px] overflow-y-auto rounded-lg border border-slate-700/50 bg-slate-900/50 p-4">
              {suggestions ? (
                <div className="prose prose-invert max-w-none">
                  <pre className="whitespace-pre-wrap text-sm leading-relaxed text-slate-300">
                    {suggestions}
                  </pre>
                </div>
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
                  <div className="rounded-full bg-purple-500/10 p-6">
                    <Sparkles className="h-12 w-12 text-purple-400/50" />
                  </div>
                  <div>
                    <p className="font-medium text-slate-400">
                      Select ingredients and click "Generate AI Suggestions"
                    </p>
                    <p className="mt-2 text-sm text-slate-500">
                      Or use "Quick Meal Plan" for instant suggestions with all
                      available ingredients
                    </p>
                  </div>
                </div>
              )}
            </div>

            {suggestions && (
              <div className="mt-4 space-y-3">
                <div className="rounded-lg bg-purple-500/10 p-3">
                  <p className="text-xs text-purple-300">
                    💡 These are AI-generated suggestions. Please review and
                    adjust based on your kitchen capacity and student
                    preferences.
                  </p>
                </div>

                {/* Add to Menu Button */}
                <button
                  onClick={() => setShowAddToMenuForm(true)}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-600 to-cyan-600 px-4 py-3 font-semibold text-white shadow-lg hover:shadow-xl active:scale-[0.98]"
                >
                  <Calendar className="h-5 w-5" />
                  Add to Weekly Menu
                </button>
              </div>
            )}

            {/* Add to Menu Form Modal */}
            {showAddToMenuForm && (
              <div className="mt-4 rounded-lg border border-emerald-600/50 bg-slate-800/80 p-4">
                <h4 className="mb-4 flex items-center gap-2 text-lg font-semibold text-emerald-400">
                  <Calendar className="h-5 w-5" />
                  Add to Menu
                </h4>

                <div className="space-y-4">
                  {/* Week Start Date */}
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-300">
                      Week Starting (Monday) *
                    </label>
                    <input
                      type="date"
                      value={menuWeek}
                      onChange={(e) => setMenuWeek(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-slate-800/50 px-3 py-2 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                      required
                    />
                  </div>

                  {/* Day Selection */}
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-300">
                      Day for this Meal
                    </label>
                    <select
                      value={selectedDay}
                      onChange={(e) => setSelectedDay(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-slate-800/50 px-3 py-2 text-sm text-slate-100"
                    >
                      <option value="monday">Monday</option>
                      <option value="tuesday">Tuesday</option>
                      <option value="wednesday">Wednesday</option>
                      <option value="thursday">Thursday</option>
                      <option value="friday">Friday</option>
                      <option value="saturday">Saturday</option>
                      <option value="sunday">Sunday</option>
                    </select>
                  </div>

                  {/* Extracted Meals */}
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-300">
                      Select Meals to Add ({selectedMeals.length} selected)
                    </label>
                    {extractedMeals.length > 0 ? (
                      <div className="max-h-40 space-y-2 overflow-y-auto">
                        {extractedMeals.map((meal, index) => (
                          <label
                            key={index}
                            className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-700/50 bg-slate-800/50 p-2 hover:bg-slate-700/50"
                          >
                            <input
                              type="checkbox"
                              checked={selectedMeals.includes(meal)}
                              onChange={() => toggleMealSelection(meal)}
                              className="h-4 w-4 rounded border-slate-600 bg-slate-700 text-emerald-600 focus:ring-2 focus:ring-emerald-500"
                            />
                            <span className="text-sm text-slate-200">
                              {meal}
                            </span>
                          </label>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-slate-500">
                        No meal names could be extracted. You can add meals
                        manually in the Menu page.
                      </p>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <button
                      onClick={handleAddToMenu}
                      disabled={
                        addingToMenu ||
                        selectedMeals.length === 0 ||
                        !menuWeek.trim()
                      }
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-600 to-cyan-600 px-4 py-2.5 font-semibold text-white shadow-lg hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {addingToMenu ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Creating...
                        </>
                      ) : (
                        <>
                          <Calendar className="h-4 w-4" />
                          Create Menu
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => setShowAddToMenuForm(false)}
                      className="rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-700"
                    >
                      Cancel
                    </button>
                  </div>

                  {/* Inventory Estimation Section */}
                  <div className="border-t border-slate-700 pt-4">
                    <h5 className="mb-3 flex items-center gap-2 text-sm font-semibold text-orange-400">
                      <Package className="h-4 w-4" />
                      Inventory Usage Estimation
                    </h5>

                    <button
                      onClick={handleEstimateInventory}
                      disabled={estimating || selectedMeals.length === 0}
                      className="flex w-full items-center justify-center gap-2 rounded-lg border border-orange-600/50 bg-orange-600/20 px-4 py-2 text-sm font-medium text-orange-300 hover:bg-orange-600/30 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {estimating ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Estimating...
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4" />
                          Estimate Inventory Usage (AI)
                        </>
                      )}
                    </button>

                    {/* AI Estimation Results */}
                    {estimation && (
                      <div className="mt-3 space-y-3">
                        <div className="rounded-lg border border-orange-600/30 bg-slate-800/50 p-3">
                          <h6 className="mb-2 text-xs font-semibold uppercase text-orange-400">
                            Estimated Usage
                          </h6>
                          <div className="max-h-32 space-y-1 overflow-y-auto">
                            {estimation.estimatedUsage?.map((item, idx) => (
                              <div
                                key={idx}
                                className="flex items-center justify-between text-xs"
                              >
                                <span className="text-slate-300">
                                  {item.ingredient}
                                </span>
                                <span className="text-orange-300">
                                  -{item.amountUsed} {item.unit} →{" "}
                                  {item.remainingAfter} left
                                </span>
                              </div>
                            ))}
                          </div>
                          {estimation.totalMealsCost && (
                            <p className="mt-2 text-xs text-slate-400">
                              💰 Estimated cost: {estimation.totalMealsCost}
                            </p>
                          )}
                          {estimation.warnings &&
                            estimation.warnings.length > 0 && (
                              <div className="mt-2 rounded bg-red-500/10 p-2">
                                <p className="text-xs font-semibold text-red-400">
                                  ⚠️ Warnings:
                                </p>
                                {estimation.warnings.map((w, i) => (
                                  <p key={i} className="text-xs text-red-300">
                                    • {w}
                                  </p>
                                ))}
                              </div>
                            )}
                        </div>

                        {/* Toggle Manual Deduction */}
                        <button
                          onClick={() =>
                            setShowManualDeduction(!showManualDeduction)
                          }
                          className="text-xs text-cyan-400 underline hover:text-cyan-300"
                        >
                          {showManualDeduction
                            ? "Hide Manual Adjustment"
                            : "Adjust Deductions Manually"}
                        </button>
                      </div>
                    )}

                    {/* Manual Deduction Form */}
                    {showManualDeduction && (
                      <div className="mt-3 rounded-lg border border-cyan-600/30 bg-slate-800/50 p-3">
                        <h6 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase text-cyan-400">
                          Manual Inventory Deduction
                        </h6>

                        <div className="mb-3 max-h-40 space-y-2 overflow-y-auto">
                          {manualDeductions.map((d, idx) => (
                            <div
                              key={idx}
                              className="flex items-center gap-2 text-xs"
                            >
                              <span className="flex-1 text-slate-300">
                                {d.ingredientName}
                              </span>
                              <input
                                type="number"
                                min="0"
                                value={d.amountToDeduct}
                                onChange={(e) =>
                                  updateManualDeduction(
                                    d.ingredientName,
                                    parseFloat(e.target.value) || 0
                                  )
                                }
                                className="w-20 rounded border border-slate-600 bg-slate-700 px-2 py-1 text-center text-xs text-slate-100"
                              />
                              <button
                                onClick={() =>
                                  removeManualDeduction(d.ingredientName)
                                }
                                className="text-red-400 hover:text-red-300"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          ))}
                        </div>

                        {/* Add more ingredients from inventory */}
                        <div className="mb-3">
                          <select
                            onChange={(e) => {
                              if (e.target.value) {
                                addManualDeduction(e.target.value);
                                e.target.value = "";
                              }
                            }}
                            className="w-full rounded border border-slate-600 bg-slate-700 px-2 py-1.5 text-xs text-slate-100"
                          >
                            <option value="">+ Add ingredient...</option>
                            {availableIngredients
                              .filter(
                                (i) =>
                                  !manualDeductions.find(
                                    (d) => d.ingredientName === i.name
                                  )
                              )
                              .map((i) => (
                                <option key={i.id} value={i.name}>
                                  {i.name} ({i.quantity} {i.unit})
                                </option>
                              ))}
                          </select>
                        </div>

                        {/* Apply Deductions */}
                        <button
                          onClick={handleApplyDeductions}
                          disabled={deducting || manualDeductions.length === 0}
                          className="flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-600 px-3 py-2 text-xs font-semibold text-white hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {deducting ? (
                            <>
                              <Loader2 className="h-3 w-3 animate-spin" />
                              Updating Inventory...
                            </>
                          ) : (
                            <>
                              <Package className="h-3 w-3" />
                              Apply Deductions to Inventory
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
