const repository = require("../models/applications.repository")
const withTransaction = require("../db/transaction")

function createError(status, message) {
    const error = new Error(message)
    error.status = status
    return error
}

async function getApplications(vacancyId) {
    return repository.findByVacancy(vacancyId)
}

async function applyToVacancy(vacancyId, candidateEmail) {
    const email = candidateEmail.toLowerCase()

    return withTransaction(async (client) => {
        const vacancy = await repository.lockVacancy(client, vacancyId)
        if (!vacancy) {
        throw createError(404, "Vacancy not found")
        }
        if (vacancy.isExpired) {
        throw createError(409, "The deadline of this vacancy has passed")
        }
    const application = await repository.create(client, vacancyId, email)
    const counted = await repository.increaseCounter(client, vacancyId)
    
    if (!counted) {
      throw createError(409, "This vacancy doesn't accept more applications")
    }
    return application
  })
}

module.exports = {getApplications, applyToVacancy}