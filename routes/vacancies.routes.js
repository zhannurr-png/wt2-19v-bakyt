const express = require("express");
const router = express.Router();
const vacanciesController = require("../controllers/vacancies.controller");
const {validateQuery, validate} = require("../middlewares/validate");
const vacancySchema = {
  title: {type: "string",required: true,min: 3,max: 100 },
  company: {type: "string",required: true,min: 2,max: 100 },
  city: {type: "string",required: true,min: 2,max: 100 },
  employment: {
    type: "string",
    required: true,
    enum: ["full-time", "part-time", "internship"]
  },
  salaryFrom:{type: "number",required: true,min: 0},
  salaryTo:{type: "number",required: true,min: 0},
  remote:{type: "string",required: true,enum: ["true", "false"]},
  deadline:{type: "date",required: true}
};
const validateVacancy = validate(vacancySchema);
const loadVacancy = require("../middlewares/load-vacancy");

router.get("/", validateQuery, vacanciesController.getAllVacancies);
router.post("/", validateVacancy, vacanciesController.createVacancy);
router.get("/new", (req, res) => {
  res.render("items/form", {
    vacancy: {},
    errors: []
  });
});

router.get("/:id/edit",loadVacancy, vacanciesController.getEditVacancyForm);
router.get("/:id",loadVacancy, vacanciesController.getVacancyById);
router.post("/:id",loadVacancy, validateVacancy,vacanciesController.updateVacancy);
router.post("/:id/delete",loadVacancy, vacanciesController.deleteVacancy);

module.exports = router;