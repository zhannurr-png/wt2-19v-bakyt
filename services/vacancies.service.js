const repository = require("../models/vacancies.repository");
const crypto = require("crypto");

async function getAllVacancies(options = {}) {
  let vacancies = await repository.findAll();
  const { q, employment, sort, order } = options;

  if (q) {
    const search = q.trim().toLowerCase();
    vacancies = vacancies.filter((vacancy) => [vacancy.title, vacancy.company, vacancy.city].some(
        (value) => String(value || "").toLowerCase().includes(search)));
  }

  if (employment) {
    vacancies = vacancies.filter((vacancy) => vacancy.employment === employment);
  }

  const allowedSortFields = ["title", "salaryFrom", "salaryTo", "deadline"];

  if (sort && allowedSortFields.includes(sort)) {
    vacancies.sort((a, b) => {
      const first = a[sort];
      const second = b[sort];
      let result;

      if (typeof first === "string") {
        result = first.localeCompare(second);
      } else {
        result = first - second;
      }
      return order === "desc" ? -result : result;
    });
  }
  return vacancies;
}
async function getVacancyById(id) {
  const vacancies = await repository.findAll();
  return vacancies.find((vacancy) => vacancy.id === id);
}

async function createVacancy(vacancyData) {
  const vacancies = await repository.findAll();

  if (Number(vacancyData.salaryTo) < Number(vacancyData.salaryFrom)) {
    const error = new Error("Maximum salary can't be less than minimum salary.");
    error.status = 400;
    throw error;
  }

  const now = new Date().toISOString();
  const vacancy = {
    id: crypto.randomUUID(),
    ...vacancyData,
    salaryFrom: Number(vacancyData.salaryFrom),
    salaryTo: Number(vacancyData.salaryTo),
    remote: vacancyData.remote === true || vacancyData.remote === "true",
    createdAt: now,
    updatedAt: now
  };

  vacancies.push(vacancy);
  await repository.saveAll(vacancies);
  return vacancy;
}

async function updateVacancy(id, vacancyData) {
  const vacancies = await repository.findAll();
  const index = vacancies.findIndex((vacancy) => vacancy.id === id);
  if (index === -1) {
    return null;
  }
  if (Number(vacancyData.salaryTo) < Number(vacancyData.salaryFrom)) {
    const error = new Error("Maximum salary cannot be less than minimum salary.");
    error.status = 400;
    throw error;
  }

  vacancies[index] = {
    ...vacancies[index],
    ...vacancyData,
    salaryFrom: Number(vacancyData.salaryFrom),
    salaryTo: Number(vacancyData.salaryTo),
    remote: vacancyData.remote === true || vacancyData.remote === "true",
    updatedAt: new Date().toISOString()
  };
  await repository.saveAll(vacancies);
  return vacancies[index];
}

async function deleteVacancy(id) {
  const vacancies = await repository.findAll();
  const filteredVacancies = vacancies.filter(
    (vacancy) => vacancy.id !== id
  );

  if (filteredVacancies.length === vacancies.length) {
    return false;
  }
  await repository.saveAll(filteredVacancies);
  return true;
}

module.exports = {getAllVacancies,getVacancyById,createVacancy,updateVacancy,deleteVacancy};