const vacanciesService = require("../services/vacancies.service");

async function getAllVacancies(req, res, next) {
  try {
    const { q, employment, sort, order } = req.query;
    const vacancies = await vacanciesService.getAllVacancies({q,employment,sort,order});

    res.render("items/list", {vacancies,filters: { q, employment, sort, order }});
  } catch (error) {next(error);}
}

async function getVacancyById(req, res, next) {
  try {
    const vacancy = req.vacancy;
    if (!vacancy) {
      return res.status(404).render("error", {
        message: "Vacancy not found"
      });
    }

    const external = await vacanciesService.getSalaryInKzt(vacancy)
    res.render("items/show", {vacancy, external})
  } catch (error) {next(error);}
}

async function getEditVacancyForm(req, res, next) {
  try {
    const vacancy = req.vacancy;

    if (!vacancy) {
      return res.status(404).render("error", {
        message: "Vacancy not found"
      });
    }
    res.render("items/form", {
      vacancy,
      errors: []
    });
  } catch (error) {next(error);}
}

async function createVacancy(req, res, next) {
  try {
    if (req.validationErrors) {
        return res.status(400).render("items/form", {
            vacancy: req.body,
            errors: req.validationErrors
        });
}
    const vacancy = await vacanciesService.createVacancy(req.body);
    res.redirect(303, `/vacancies/${vacancy.id}?msg=created`);
  } catch (error) {
    if (error.status === 400){
        return res.status(400).render("items/form",{
            vacancy: req.body, errors: error.errors || [error.message]
        })
    }
    next(error)
  }
}
async function updateVacancy(req, res, next) {
  try {
    if (req.validationErrors) {
      return res.status(400).render("items/form", {
        vacancy: { ...req.vacancy, ...req.body },
        errors: req.validationErrors
      });
    }

    const vacancy = await vacanciesService.updateVacancy(
      req.params.id,
      req.body
    );

    if (!vacancy) {
      return res.status(404).render("error", {
        message: "Vacancy not found"
      });
    }

    res.redirect(303, `/vacancies/${vacancy.id}?msg=updated`)
  } catch (error) {
    if (error.status === 400){
        return res.status(400).render("items/form", {
            vacancy: { ...req.vacancy, ...req.body }, errors: error.errors || [error.message]
        })
    }
    next(error);}
}

async function deleteVacancy(req, res, next) {
  try {
    const deleted = await vacanciesService.deleteVacancy(req.params.id);
    if (!deleted) {
      return res.status(404).render("error", {
        message: "Vacancy not found"
      });
    }

    res.redirect(303, "/vacancies?msg=deleted");
  } catch (error) {next(error);}
}

async function getAllVacanciesAPI(req, res, next) {
  try {
    const { q, employment, sort, order, page, limit } = req.query
    const result = await vacanciesService.getVacanciesPage({ q, employment, sort, order, page, limit })
    res.json(result)
  } catch (error) {next(error)}
}

async function getVacancyByIdAPI(req, res, next) {
  try {
    if (req.query.include !== "external") {
      return res.json(req.vacancy)
    }
    const external = await vacanciesService.getSalaryInKzt(req.vacancy)
    res.json({...req.vacancy, external})
  } catch (error) {next(error)}
}

async function createVacancyAPI(req, res, next) {
  try {
    const vacancy = await vacanciesService.createVacancy(req.body)
    res.status(201).location(`/api/vacancies/${vacancy.id}`).json(vacancy)
  } catch (error) {next(error)}
}

async function importVacancyAPI(req, res, next) {
  try {
    const vacancy = await vacanciesService.importVacancy(req.body)
    res.status(201).location(`/api/vacancies/${vacancy.id}`).json(vacancy)
  } catch (error) {next(error)}
}

async function updateVacancyAPI(req, res, next) {
  try {
    const vacancy = await vacanciesService.updateVacancy(req.params.id, req.body)
    res.json(vacancy)
  } catch (error) {next(error)}
}

async function deleteVacancyAPI(req, res, next) {
  try {
    await vacanciesService.deleteVacancy(req.params.id)
    res.status(204).end()
  } catch (error) {next(error)}
}

module.exports = {getAllVacancies,getVacancyById,getEditVacancyForm,createVacancy,importVacancyAPI, updateVacancy,deleteVacancy,
  getAllVacanciesAPI,getVacancyByIdAPI,createVacancyAPI,updateVacancyAPI,deleteVacancyAPI}