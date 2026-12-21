function errorHandler(err, req, res, next) {
    if (res.headersSent) {
        return next(err)
    }
    const status = err.status || 500
    
    if (status === 500) {
    console.error(err.stack)
    }
  
    if (req.originalUrl.startsWith("/api/")) {
    return res.status(status).json({
      error: status === 404 ? "NotFound" : "Error",
      message: status === 500
        ? "Internal server error"
        : err.message
    })
  }

    res.status(status).render("error", {
        message: status === 500
        ? "Something went wrong. Please try again later." : err.message, errors: err.errors || []
  })
}

module.exports = errorHandler