const pool = require("../db/pool")
const companiesRepository = require("./companies.repository")

const SORT_COLUMNS = {title: "v.title", salaryFrom: "v.salary_from", salaryTo: "v.salary_to", deadline: "v.deadline"}
const VACANCY_FIELDS = `v.id, v.title, c.name AS company, v.city, v.employment, v.salary_from::float AS "salaryFrom", v.salary_to::float AS "salaryTo",
v.salary_currency AS "salaryCurrency", v.remote, to_char(v.deadline, 'YYYY-MM-DD') AS deadline, v.max_applications AS "maxApplications",
v.applications_count AS "applicationsCount", v.created_at AS "createdAt"`

const FILTER = `
  WHERE ($1::text IS NULL OR v.title ILIKE $1 OR c.name ILIKE $1 OR v.city ILIKE $1)
    AND ($2::text IS NULL OR v.employment = $2)`

function getFilterValues({ q, employment }) {
  const search = q && q.trim() ? `%${q.trim()}%` : null
  return [search, employment || null]
}

async function findAll({ q, employment, sort, order, limit = null, offset = 0 } = {}) {
    const column = SORT_COLUMNS[sort] || "v.created_at"
    const direction = order === "desc" ? "DESC" : "ASC"

    const { rows } = await pool.query(
        `SELECT ${VACANCY_FIELDS}
        FROM vacancies v
        JOIN companies c ON c.id = v.company_id${FILTER}
        ORDER BY ${column} ${direction}, v.id
        LIMIT $3 OFFSET $4`,[...getFilterValues({ q, employment }), limit, offset]
  )
  return rows
}

async function count({ q, employment } = {}) {
    const { rows } = await pool.query(
        `SELECT COUNT(*)::int AS total
        FROM vacancies v
        JOIN companies c ON c.id = v.company_id ${FILTER}`,
    getFilterValues({ q, employment })
  )
  return rows[0].total
}

async function findById(id) {
    const { rows } = await pool.query(
        `SELECT ${VACANCY_FIELDS}, a.id AS "applicationId", a.candidate_email AS "candidateEmail", a.status AS "applicationStatus", a.created_at AS "appliedAt"
        FROM vacancies v
        JOIN companies c ON c.id = v.company_id
        LEFT JOIN applications a ON a.vacancy_id = v.id
        WHERE v.id = $1
        ORDER BY a.created_at DESC`,[id])
    if (rows.length === 0) {
        return null
    }

    const { applicationId, candidateEmail, applicationStatus, appliedAt, ...vacancy } = rows[0]
    vacancy.applications = rows.filter((row) => row.applicationId !== null)
        .map((row) => ({
        id: row.applicationId,
        candidateEmail: row.candidateEmail,
        status: row.applicationStatus,
        createdAt: row.appliedAt
        }))
    return vacancy
}

async function create(vacancy) {
    const companyId = await companiesRepository.findOrCreate(vacancy.company, vacancy.city)

    const {rows} = await pool.query(
        `INSERT INTO vacancies (company_id, title, city, employment, salary_from, salary_to, salary_currency, remote, deadline, max_applications)
        VALUES ($1, $2, $3, $4, $5, $6, COALESCE($7, 'KZT'), $8, $9, COALESCE($10, 50)) RETURNING id`,
        [companyId, vacancy.title, vacancy.city, vacancy.employment, vacancy.salaryFrom, vacancy.salaryTo,
        vacancy.salaryCurrency, vacancy.remote, vacancy.deadline, vacancy.maxApplications]
    )
    return findById(rows[0].id)
}

async function update(id, vacancy) {
    const companyId = await companiesRepository.findOrCreate(vacancy.company, vacancy.city);

    const {rowCount} = await pool.query(`UPDATE vacancies SET company_id = $1, title = $2, city = $3, employment = $4,
        salary_from = $5, salary_to = $6, salary_currency = COALESCE($7, salary_currency), remote = $8, deadline = $9,
        max_applications = COALESCE($10, max_applications) WHERE id = $11`,
        [companyId, vacancy.title, vacancy.city, vacancy.employment, vacancy.salaryFrom, vacancy.salaryTo,
            vacancy.salaryCurrency, vacancy.remote, vacancy.deadline, vacancy.maxApplications, id])
    return rowCount === 0 ? null : findById(id)
}

async function remove(id) {
  const { rowCount } = await pool.query("DELETE FROM vacancies WHERE id = $1", [id])
  return rowCount > 0
}

module.exports = { findAll, count, findById, create, update, remove }