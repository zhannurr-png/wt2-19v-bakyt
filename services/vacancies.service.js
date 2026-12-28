const repository = require("../models/vacancies.repository");

async function getAllVacancies(options = {}) {
  return repository.findAll(options)
}

async function getVacanciesPage({ q, employment, sort, order, page = 1, limit = 10 }) {
  const pageNumber = Number(page)
  const pageSize = Number(limit)
  const offset = (pageNumber - 1) * pageSize

  const data = await repository.findAll({q, employment, sort, order, limit: pageSize, offset})
  const total = await repository.count({q, employment })

  return { data, meta: { page: pageNumber, limit: pageSize, total } }
}

async function getVacancyById(id) {
  return repository.findById(id);
}

function prepareVacancy(vacancyData) {
  const vacancy = {...vacancyData,
    salaryFrom: Number(vacancyData.salaryFrom), salaryTo: Number(vacancyData.salaryTo),
    remote: vacancyData.remote === true || vacancyData.remote === "true"
  }

  if (vacancy.salaryTo < vacancy.salaryFrom) {
    const error = new Error("Maximum salary can't be less than minimum salary.")
    error.status = 400
    throw error
  }
  return vacancy
}

async function createVacancy(vacancyData) {
  return repository.create(prepareVacancy(vacancyData))
}

async function updateVacancy(id, vacancyData) {
  return repository.update(id, prepareVacancy(vacancyData))
}

async function deleteVacancy(id) {
  return repository.remove(id)
}

module.exports = {getAllVacancies, getVacanciesPage, getVacancyById, createVacancy, updateVacancy, deleteVacancy};