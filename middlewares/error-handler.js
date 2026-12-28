function getDatabaseError(err, req) {
  const isDelete = req.method === "DELETE" || req.path.endsWith("/delete")

  switch (err.code) {
    case "23505":
      return { status: 409, message: "This record already exists." }
    case "23001":
      return { status: 409, message: "The record has related records and can't be deleted." }
    case "23503":
      return isDelete
        ? { status: 409, message: "The record has related records and can't be deleted." }
        : { status: 400, message: "The related record doesn't exist." }
    case "23514":
      return { status: 400, message: "The data breaks a database rule." }
    case "22P02": 
      return { status: 400, message: "Invalid id or value format." }
    default:
      return null
  }
}

const errorNames = {400: "BadRequest", 404: "NotFound", 409: "Conflict", 502: "BadGateway", 504: "GatewayTimeout"}

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const databaseError = getDatabaseError(err, req)
  const status = databaseError?.status || err.status || 500
  let message = databaseError?.message || err.message

  if (databaseError || status === 500) {
    console.error(err.stack)
  }

  if (req.originalUrl.startsWith("/api/")) {
    if (status === 500) {
      message = "Internal server error"
    }
    return res.status(status).json({ error: errorNames[status] || "Error", message })
  }

  if (status === 500) {
    message = "Something went wrong. Please try again later."
  }
  res.status(status).render("error", { message, errors: err.errors || [] })
}

module.exports = errorHandler