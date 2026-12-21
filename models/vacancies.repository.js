const fs = require("fs/promises");
const path = require("path");
const DATA_FILE = path.join(__dirname, "../data/vacancies.json");

async function findAll() {
    const data = await fs.readFile(DATA_FILE, "utf-8");
    return JSON.parse(data);
}

async function saveAll(vacancies) {
    await fs.writeFile(
        DATA_FILE,
        JSON.stringify(vacancies, null, 2)
    );
}

module.exports = {findAll,saveAll};