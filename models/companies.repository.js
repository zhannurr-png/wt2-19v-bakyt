const pool = require("../db/pool")

async function findOrCreate(name, city){
    const {rows} = await pool.query(`INSERT INTO companies (name, city)
     VALUES ($1, $2)
     ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
     RETURNING id`, [name, city])
     return rows[0].id
}

module.exports = {findOrCreate}