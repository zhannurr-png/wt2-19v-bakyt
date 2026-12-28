const allowedSortFields = ["title", "salaryFrom", "salaryTo", "deadline"]
const allowedEmploymentTypes = ["full-time", "part-time", "internship"]

function isIntegerInRange(value, min, max) {
  return /^\d+$/.test(value) && Number(value) >= min && Number(value) <= max;
}

function validateQuery(req, res, next) {
   const { q, employment, sort, order, page, limit } = req.query

  if (q !== undefined && typeof q !== "string") {
    const error = new Error("Search query must be a single string.")
    error.status = 400
    return next(error)
  }

  if (page !== undefined && !isIntegerInRange(page, 1, 100000)) {
    const error = new Error("Page must be a positive integer.")
    error.status = 400
    return next(error)
  }

  if (limit !== undefined && !isIntegerInRange(limit, 1, 50)) {
    const error = new Error("Limit must be an integer from 1 to 50.")
    error.status = 400
    return next(error)
  }

  if (employment && !allowedEmploymentTypes.includes(employment)) {
    const error = new Error("Invalid employment type.")
    error.status = 400
    return next(error)
  }

  if (sort && !allowedSortFields.includes(sort)) {
    const error = new Error("Invalid sort field.")
    error.status = 400
    return next(error)
  }

  if (order && !["asc", "desc"].includes(order)) {
    const error = new Error("Invalid sort order.")
    error.status = 400
    return next(error)
  }

  if (order && !sort) {
    const error = new Error("Sort field is required when order is specified.");
    error.status = 400;
    return next(error);
  }
  next();
}


function validate(schema) {
  return function (req, res, next) {
    const errors = []
    req.body = req.body ?? {}
    const data = req.body

    for (const [field, rules] of Object.entries(schema)) {
      const value = data[field]

      if (rules.required && (
        value === undefined ||
        value === null ||
        String(value).trim() === ""
      )) {
        errors.push(`${field} is required.`)
        continue;
      }
      if (value === undefined || value === null || value === "") {
        continue;
      }
      let convertedValue = value;
      if (rules.type === "string") {
        convertedValue = String(value).trim();
        if (rules.min !== undefined && convertedValue.length < rules.min) {
          errors.push(`${field} is too short.`);
        }
        if (rules.max !== undefined && convertedValue.length > rules.max) {
          errors.push(`${field} is too long`)
        }
        if (rules.pattern && !rules.pattern.test(convertedValue)) {
          errors.push(`${field} has an invalid format`)
        }
      }

      if (rules.type === "number" || rules.type === "integer") {
        convertedValue = Number(value);
        if (!Number.isFinite(convertedValue)) {
          errors.push(`${field} must be a valid number.`)
          continue;
        }
        if (rules.type === "integer" && !Number.isInteger(convertedValue)) {
          errors.push(`${field} must be an integer.`)
        }
        if (rules.min !== undefined && convertedValue < rules.min) {
          errors.push(`${field} is below the minimum.`)
        }
        if (rules.max !== undefined && convertedValue > rules.max) {
          errors.push(`${field} exceeds the maximum.`)
        }
      }

      if (rules.type === "date") {
    const datePattern = /^\d{4}-\d{2}-\d{2}$/;
    const dateValue = String(value);

    const [year, month, day] = dateValue.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));

    const isValidDate =
        datePattern.test(dateValue) &&
        date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day;

    if (!isValidDate) {
        errors.push(`${field} must be a valid date.`);
    } else {
        const now = new Date();
        const today = [
            now.getFullYear(),
            String(now.getMonth() + 1).padStart(2, "0"),
            String(now.getDate()).padStart(2, "0")
        ].join("-");
        if (dateValue <= today) {
            errors.push(`${field} must be a future date.`);
        }
    }
}
      if (rules.enum && !rules.enum.includes(convertedValue)) {
        errors.push(`${field} has an invalid value.`)
      }
      data[field] = convertedValue;
    }
    
    if (errors.length > 0) {
        req.validationErrors = errors
        return next()
    }
    next()
  }
}

function rejectInvalid(req, res, next) {
  if (req.validationErrors) {
    return res.status(400).json({
      error: "ValidationError", message: "Invalid data", errors: req.validationErrors
    })
  }
  next()
}

module.exports = {validateQuery, validate, rejectInvalid}