// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, _next) => {
  console.error('Error handler:', err)
  const status = err.status || 500
  res.status(status).json({ message: err.message || 'Internal Server Error' })
}

const notFound = (req, res) => {
  res.status(404).json({ message: 'Route not found' })
}

module.exports = { errorHandler, notFound }