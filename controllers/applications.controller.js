const applicationsService = require("../services/applications.service")

async function getApplicationsAPI(req, res, next) {
    try {
        res.json(await applicationsService.getApplications(req.params.id))
    } catch (error) {next(error)}
}

async function createApplicationAPI(req, res, next) {
    try {
        const application = await applicationsService.applyToVacancy(req.params.id, req.body.candidateEmail)
        res.status(201).json(application)
    } catch (error) {next(error)}
}

module.exports = {getApplicationsAPI, createApplicationAPI}