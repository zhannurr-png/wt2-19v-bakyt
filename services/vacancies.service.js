const repository = require("../models/vacancies.repository")
const exchangeRateClient = require("./exchange-rate.client")
const arbeitnowClient = require("./arbeitnow.client")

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

async function getSalaryInKzt(vacancy) {
  if (vacancy.salaryCurrency === "KZT") {
    return null
  }
  try {
    const { rateToKzt, updatedAt } = await exchangeRateClient.getRateToKzt(vacancy.salaryCurrency)
    return {
      salaryFromKzt: Math.round(vacancy.salaryFrom * rateToKzt),
      salaryToKzt: Math.round(vacancy.salaryTo * rateToKzt),
      rateToKzt,
      updatedAt
    }
  } catch (error) {
    return { error: error.message }
  }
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

async function importVacancy({ slug, salaryFrom, salaryTo, salaryCurrency, deadline }) {
  const job = await arbeitnowClient.getJobBySlug(slug)

  return createVacancy({
    title: job.title.slice(0, 100),
    company: job.company.slice(0, 100),
    city: job.city.slice(0, 100),
    employment: job.employment,
    remote: job.remote,
    salaryFrom,
    salaryTo,
    salaryCurrency: salaryCurrency || "EUR",
    deadline
  })
}

async function updateVacancy(id, vacancyData) {
  return repository.update(id, prepareVacancy(vacancyData))
}

async function deleteVacancy(id) {
  return repository.remove(id)
}

module.exports = {getAllVacancies, getVacanciesPage, getVacancyById, getSalaryInKzt, createVacancy, importVacancy, updateVacancy, deleteVacancy};