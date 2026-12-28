const reportsService = require("../services/reports.service")

async function getApplicationsByCompanyAPI(req, res, next) {
    try {
        const {from, to} = req.query
        res.json(await reportsService.getApplicationsByCompany({ from, to }))
    } catch (error) {next(error)}
}

module.exports = {getApplicationsByCompanyAPI}