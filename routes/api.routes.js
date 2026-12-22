const express = require("express")
const router = express.Router()

const vacanciesController = require("../controllers/vacancies.controller")
const calculatorController = require("../controllers/calculator.controller")
const { validateQuery } = require("../middlewares/validate")

router.get("/vacancies", validateQuery, vacanciesController.getAllVacanciesAPI)
router.get("/vacancies/:id", vacanciesController.getVacancyByIdAPI)
router.get("/calculate", calculatorController.calculateSalaryAPI)

module.exports = router