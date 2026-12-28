const pool = require("../db/pool")

async function getApplicationsByCompany(from, to) {
    const { rows } = await pool.query(
        `SELECT c.name AS company,
            COUNT(DISTINCT v.id)::int AS vacancies,
            COUNT(a.id)::int AS applications,
            COUNT(a.id) FILTER (WHERE a.status = 'accepted')::int AS accepted
        FROM companies c
        LEFT JOIN vacancies v ON v.company_id = c.id
        LEFT JOIN applications a ON a.vacancy_id = v.id
            AND ($1::date IS NULL OR a.created_at >= $1::date)
            AND ($2::date IS NULL OR a.created_at < $2::date + 1)
        GROUP BY c.id, c.name
        ORDER BY applications DESC, c.name`,[from, to])
  return rows
}

module.exports = {getApplicationsByCompany}