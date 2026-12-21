const vacanciesService = require("../services/vacancies.service");

async function loadVacancy(req, res, next) {
  try {
    const vacancy = await vacanciesService.getVacancyById(req.params.id);

    if (!vacancy) {
      const error = new Error("Vacancy not found");
      error.status = 404;
      return next(error);
    }
    req.vacancy = vacancy;
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = loadVacancy;