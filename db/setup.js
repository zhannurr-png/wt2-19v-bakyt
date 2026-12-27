const fs = require("fs/promises")
const path = require("path")
const pool = require("./pool")

async function setup() {
    for (const file of ["schema.sql", "seed.sql"]){
        const sql = await fs.readFile(path.join(__dirname, file), "utf-8")
        await pool.query(sql)
        console.log(`${file} is done`)
    }
}
setup().catch((error) => {
    console.error("Database setup failed:", error.message || error.code)
    process.exitCode = 1
}).finally(() => pool.end())