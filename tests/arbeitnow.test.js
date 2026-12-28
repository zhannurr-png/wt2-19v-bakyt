const test = require("node:test")
const assert = require("node:assert")
const http = require("node:http")
const request = require("supertest")
const app = require("../app")
const pool = require("../db/pool")

const job = {
    slug: "test-job-1",
    company_name: "Smart Systems",
    title: "Working Student Import Test",
    description: "<p>Long text</p>",
    remote: true,
    url: "https://example.com/test-job-1",
    tags: ["IT"],
    job_types: [],
    location: "Berlin",
    created_at: 1700000000
}
const importBody = { slug: "test-job-1", salaryFrom: 1000, salaryTo: 1500, deadline: "2099-12-31" }

let calls = 0
const fakeApi = http.createServer((req, res) => {
    calls++
    res.end(JSON.stringify({ data: [job] }))
})

test.before(async () => {
    await new Promise(resolve => fakeApi.listen(0, "127.0.0.1", resolve))
    process.env.ARBEITNOW_BASE_URL = `http://127.0.0.1:${fakeApi.address().port}`
})

test.after(async () => {
    fakeApi.closeAllConnections()
    fakeApi.close()
    await pool.end()
})

test("Jobs are returned without extra fields and then cached", async () => {
    const first = await request(app).get("/api/external/jobs?q=import")
    const second = await request(app).get("/api/external/jobs?q=import")

    assert.strictEqual(first.status, 200)
    assert.strictEqual(first.body[0].employment, "part-time")
    assert.strictEqual(first.body[0].description, undefined)
    assert.ok(first.body[0].daysAgo > 0)
    assert.strictEqual(second.headers["x-cache"], "HIT")
    assert.strictEqual(calls, 1)
})

test("Job search returns 400 for a short query and 404 for no results", async () => {
    const short = await request(app).get("/api/external/jobs?q=a")
    const nothing = await request(app).get("/api/external/jobs?q=nothing-like-this")
    assert.strictEqual(short.status, 400)
    assert.strictEqual(nothing.status, 404)
})

test("Import creates a vacancy and rejects the second import", async () => {
    const created = await request(app).post("/api/vacancies/import").send(importBody)
    const repeated = await request(app).post("/api/vacancies/import").send(importBody)
    const unknown = await request(app).post("/api/vacancies/import").send({ ...importBody, slug: "unknown" })
    const invalid = await request(app).post("/api/vacancies/import").send({ slug: "test-job-1" })
    await request(app).delete(`/api/vacancies/${created.body.id}`)

    assert.strictEqual(created.status, 201)
    assert.strictEqual(created.body.company, "Smart Systems")
    assert.strictEqual(created.body.salaryCurrency, "EUR")
    assert.strictEqual(repeated.status, 409)
    assert.strictEqual(unknown.status, 404)
    assert.strictEqual(invalid.status, 400)
})