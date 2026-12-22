const test = require("node:test")
const assert = require("node:assert")
const request = require("supertest")
const app = require("../app")

test("GET /api/vacancies returns all vacancies", async () => {
    const response = await request(app).get("/api/vacancies")

    assert.strictEqual(response.status, 200)
    assert.ok(Array.isArray(response.body))
    assert.ok(response.body.length >= 8)
})

test("GET /api/vacancies/:id returns one vacancy", async () => {
    const listResponse = await request(app).get("/api/vacancies")
    const id = listResponse.body[0].id
    const response = await request(app).get(`/api/vacancies/${id}`)

    assert.strictEqual(response.status, 200)
    assert.strictEqual(response.body.id, id)
    assert.ok(response.body.title)
})

test("GET /api/vacancies/:id returns 404 for unknown ID", async () => {
    const response = await request(app).get("/api/vacancies/invalid-id")

    assert.strictEqual(response.status, 404)
    assert.strictEqual(response.body.error, "NotFound")
})

test("GET /api/vacancies filters by employment", async () => {
    const response = await request(app).get("/api/vacancies?employment=internship")

    assert.strictEqual(response.status, 200)
    assert.ok(response.body.length > 0)
    assert.ok(response.body.every(vacancy => vacancy.employment === "internship"))
})

test("GET /api/vacancies rejects invalid employment", async () => {
    const response = await request(app).get("/api/vacancies?employment=invalid")

    assert.strictEqual(response.status, 400)
    assert.strictEqual(response.body.message, "Invalid employment type.")
})

test("GET /api/calculate returns correct salary calculation", async () => {
    const response = await request(app)
        .get("/api/calculate?grossSalary=50000")

    assert.strictEqual(response.status, 200)
    assert.strictEqual(response.body.grossSalary, 50000)
    assert.strictEqual(response.body.netSalary, 39600)
})

test("GET /api/calculate rejects negative salary", async () => {
    const response = await request(app).get("/api/calculate?grossSalary=-1000")

    assert.strictEqual(response.status, 400)
    assert.strictEqual(response.body.error, "ValidationError")
})