const repository = require("../models/reports.repository")

function isValidDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false
    }
    const date = new Date(`${value}T00:00:00Z`)
    return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}

function createBadRequest(message) {
    const error = new Error(message)
    error.status = 400
    return error
}

async function getApplicationsByCompany({ from, to }) {
    if ((from !== undefined && !isValidDate(from)) || (to !== undefined && !isValidDate(to))) {
        throw createBadRequest("Dates must be valid and have the format YYYY-MM-DD.")
    }
    if (from && to && from > to) {
        throw createBadRequest("The start date can't be later than the end date.")
    }
    return repository.getApplicationsByCompany(from || null, to || null)
}

module.exports = {getApplicationsByCompany}