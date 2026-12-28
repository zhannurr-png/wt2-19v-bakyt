const pool = require("../db/pool")
const APPLICATION_FIELDS = `id, vacancy_id AS "vacancyId", candidate_email AS "candidateEmail", status, created_at AS "createdAt"`

async function findByVacancy(vacancyId) {
    const { rows } = await pool.query(
        `SELECT ${APPLICATION_FIELDS}
        FROM applications
        WHERE vacancy_id = $1
        ORDER BY created_at DESC`, [vacancyId])
  return rows
}

async function lockVacancy(client, vacancyId) {
    const { rows } = await client.query(
        `SELECT id, deadline < CURRENT_DATE AS "isExpired"
        FROM vacancies
        WHERE id = $1
        FOR UPDATE`,[vacancyId])
  return rows[0] || null
}

async function create(client, vacancyId, candidateEmail) {
    const { rows } = await client.query(
        `INSERT INTO applications (vacancy_id, candidate_email)
        VALUES ($1, $2)
        RETURNING ${APPLICATION_FIELDS}`,[vacancyId, candidateEmail])
  return rows[0]
}

async function increaseCounter(client, vacancyId) {
    const { rowCount } = await client.query(
        `UPDATE vacancies
        SET applications_count = applications_count + 1
        WHERE id = $1 AND applications_count < max_applications`,[vacancyId])
  return rowCount === 1
}

module.exports = {findByVacancy, lockVacancy, create, increaseCounter}