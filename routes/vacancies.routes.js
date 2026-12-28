const express = require("express")
const router = express.Router()
const vacanciesController = require("../controllers/vacancies.controller")
const {validateQuery, validate} = require("../middlewares/validate")
const vacancySchema = require("../schemas/vacancy.schema")
const validateVacancy = validate(vacancySchema)
const loadVacancy = require("../middlewares/load-vacancy")

router.get("/", validateQuery, vacanciesController.getAllVacancies)
router.post("/", validateVacancy, vacanciesController.createVacancy)
router.get("/new", (req, res) => {
  res.render("items/form", {
    vacancy: {},
    errors: []
  })
})

router.get("/:id/edit",loadVacancy, vacanciesController.getEditVacancyForm)
router.get("/:id",loadVacancy, vacanciesController.getVacancyById)
router.post("/:id",loadVacancy, validateVacancy,vacanciesController.updateVacancy)
router.post("/:id/delete",loadVacancy, vacanciesController.deleteVacancy)

module.exports = router