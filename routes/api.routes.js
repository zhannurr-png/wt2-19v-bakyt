const express = require("express")
const router = express.Router()

const vacanciesController = require("../controllers/vacancies.controller")
const applicationsController = require("../controllers/applications.controller")
const reportsController = require("../controllers/reports.controller")
const calculatorController = require("../controllers/calculator.controller")
const loadVacancy = require("../middlewares/load-vacancy")
const { validateQuery, validate, rejectInvalid } = require("../middlewares/validate")
const vacancySchema = require("../schemas/vacancy.schema")
const applicationSchema = require("../schemas/application.schema")

router.get("/vacancies", validateQuery, vacanciesController.getAllVacanciesAPI)
router.post("/vacancies", validate(vacancySchema), rejectInvalid, vacanciesController.createVacancyAPI)
router.get("/vacancies/:id", loadVacancy, vacanciesController.getVacancyByIdAPI)
router.put("/vacancies/:id", loadVacancy, validate(vacancySchema), rejectInvalid, vacanciesController.updateVacancyAPI)
router.delete("/vacancies/:id", loadVacancy, vacanciesController.deleteVacancyAPI)
router.get("/vacancies/:id/applications", loadVacancy, applicationsController.getApplicationsAPI)
router.post("/vacancies/:id/applications", validate(applicationSchema), rejectInvalid, applicationsController.createApplicationAPI)
router.get("/reports/applications-by-company", reportsController.getApplicationsByCompanyAPI)
router.get("/calculate", calculatorController.calculateSalaryAPI)

module.exports = router