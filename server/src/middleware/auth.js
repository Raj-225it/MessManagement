const jwt = require('jsonwebtoken')

const auth = (allowedRoles = []) => {
  return (req, res, next) => {
    try {
      const header = req.headers.authorization
      const token = header?.startsWith('Bearer ')
        ? header.split(' ')[1]
        : req.cookies?.token

      if (!token) {
        return res.status(401).json({ message: 'Unauthorized' })
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET)
      req.user = decoded

      if (allowedRoles.length && !allowedRoles.includes(decoded.role)) {
        return res.status(403).json({ message: 'Forbidden' })
      }

      return next()
    } catch (err) {
      return res.status(401).json({ message: 'Unauthorized' })
    }
  }
}

module.exports = { auth }