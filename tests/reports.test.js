const test = require("node:test")
const assert = require("node:assert")
const request = require("supertest")
const app = require("../app")
const pool = require("../db/pool")
const url = "/api/reports/applications-by-company"

test.after(() => pool.end())

test("Report returns counters for every company", async () => {
    const response = await request(app).get(url)
    const company = response.body.find(row => row.company === "Astana Tech Solutions")
    assert.strictEqual(response.status, 200)
    assert.deepStrictEqual(company, { company: "Astana Tech Solutions", vacancies: 2, applications: 1, accepted: 0 })
})

test("Report keeps companies without applications in the date range", async () => {
    const response = await request(app).get(`${url}?from=2099-01-01&to=2099-12-31`)
    assert.strictEqual(response.status, 200)
    assert.ok(response.body.length >= 5)
    assert.ok(response.body.every(row => row.applications === 0))
})

test("Report rejects invalid dates", async () => {
    const wrongDate = await request(app).get(`${url}?from=2027-02-30`)
    const wrongRange = await request(app).get(`${url}?from=2027-12-31&to=2027-01-01`)
    assert.strictEqual(wrongDate.status, 400)
    assert.strictEqual(wrongRange.status, 400)
})