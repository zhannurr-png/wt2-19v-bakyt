const test = require("node:test")
const assert = require("node:assert")
const request = require("supertest")
const app = require("../app")
const pool = require("../db/pool")
test.after(() => pool.end())

test("GET /api/vacancies returns all vacancies", async () => {
    const response = await request(app).get("/api/vacancies")
    assert.strictEqual(response.status, 200)
    assert.ok(Array.isArray(response.body.data))
    assert.strictEqual(response.body.meta.total, 10)
})

test("GET /api/vacancies/:id returns one vacancy", async () => {
    const listResponse = await request(app).get("/api/vacancies")
    const id = listResponse.body.data[0].id
    const response = await request(app).get(`/api/vacancies/${id}`)

    assert.strictEqual(response.status, 200)
    assert.strictEqual(response.body.id, id)
    assert.ok(response.body.title)
})

test("GET /api/vacancies/:id returns 404 for unknown ID", async () => {
    const response = await request(app).get("/api/vacancies/00000000-0000-4000-8000-000000000000")
    assert.strictEqual(response.status, 404)
    assert.strictEqual(response.body.error, "NotFound")
})

test("GET /api/vacancies/:id returns 400 for invalid ID", async () => {
    const response = await request(app).get("/api/vacancies/invalid-id")
    assert.strictEqual(response.status, 400)
    assert.strictEqual(response.body.error, "BadRequest")
})

test("GET /api/vacancies filters by employment", async () => {
    const response = await request(app).get("/api/vacancies?employment=internship")
    assert.strictEqual(response.status, 200)
    assert.ok(response.body.data.length > 0)
    assert.ok(response.body.data.every(vacancy => vacancy.employment === "internship"))
})

test("GET /api/vacancies rejects invalid employment", async () => {
    const response = await request(app).get("/api/vacancies?employment=invalid")
    assert.strictEqual(response.status, 400)
    assert.strictEqual(response.body.message, "Invalid employment type.")
})

test("GET /api/calculate returns correct salary calculation", async () => {
    const response = await request(app).get("/api/calculate?grossSalary=50000")
    assert.strictEqual(response.status, 200)
    assert.strictEqual(response.body.grossSalary, 50000)
    assert.strictEqual(response.body.netSalary, 39600)
})

test("GET /api/calculate rejects negative salary", async () => {
    const response = await request(app).get("/api/calculate?grossSalary=-1000")
    assert.strictEqual(response.status, 400)
    assert.strictEqual(response.body.error, "ValidationError")
})

const newVacancy = {
    title: "Test Developer",
    company: "Code Masters",
    city: "Astana",
    employment: "full-time",
    salaryFrom: 300000,
    salaryTo: 500000,
    remote: true,
    deadline: "2099-12-31"
}

test("GET /api/vacancies returns the requested page", async () => {
    const response = await request(app).get("/api/vacancies?page=2&limit=3&sort=title")
    assert.strictEqual(response.status, 200)
    assert.strictEqual(response.body.data.length, 3)
    assert.strictEqual(response.body.meta.page, 2)
    assert.strictEqual(response.body.meta.limit, 3)
})

test("GET /api/vacancies rejects limit above 50", async () => {
    const response = await request(app).get("/api/vacancies?limit=51")
    assert.strictEqual(response.status, 400)
})

test("API creates, updates and deletes a vacancy", async () => {
    const created = await request(app).post("/api/vacancies").send(newVacancy)
    assert.strictEqual(created.status, 201)
    assert.strictEqual(created.headers.location, `/api/vacancies/${created.body.id}`)

    const url = `/api/vacancies/${created.body.id}`
    const duplicate = await request(app).post("/api/vacancies").send(newVacancy)
    const updated = await request(app).put(url).send({ ...newVacancy, salaryTo: 600000 })
    const deleted = await request(app).delete(url)
    const missing = await request(app).get(url)
    assert.strictEqual(duplicate.status, 409)
    assert.strictEqual(updated.status, 200)
    assert.strictEqual(updated.body.salaryTo, 600000)
    assert.strictEqual(deleted.status, 204)
    assert.strictEqual(missing.status, 404)
})

test("POST /api/vacancies rejects invalid data", async () => {
    const empty = await request(app).post("/api/vacancies")
    const wrongSalary = await request(app).post("/api/vacancies").send({ ...newVacancy, salaryTo: 1 })
    assert.strictEqual(empty.status, 400)
    assert.strictEqual(empty.body.error, "ValidationError")
    assert.strictEqual(wrongSalary.status, 400)
})

test("DELETE /api/vacancies/:id returns 409 when it has applications", async () => {
    const list = await request(app).get("/api/vacancies?q=Java")
    const response = await request(app).delete(`/api/vacancies/${list.body.data[0].id}`)
    assert.strictEqual(response.status, 409)
})