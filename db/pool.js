require("dotenv").config({quiet: true});
const {Pool} = require("pg");

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL isn't set. Copy .env.example to .env first.");
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

pool.on("error", (error) => {
  console.error("Unexpected database error:", error.message);
});

module.exports = pool;