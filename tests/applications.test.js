const test = require("node:test")
const assert = require("node:assert")
const request = require("supertest")
const app = require("../app")
const pool = require("../db/pool")
let vacancyUrl
let vacancyId

test.before(async () => {
    const response = await request(app).post("/api/vacancies").send({
        title: "Vacancy for application tests",
        company: "Code Masters",
        city: "Astana",
        employment: "internship",
        salaryFrom: 100000,
        salaryTo: 200000,
        remote: true,
        deadline: "2099-12-31",
        maxApplications: 1
    })
    vacancyId = response.body.id
    vacancyUrl = `/api/vacancies/${vacancyId}`
})

test.after(async () => {
    await pool.query("DELETE FROM applications WHERE vacancy_id = $1", [vacancyId])
    await pool.query("DELETE FROM vacancies WHERE id = $1", [vacancyId])
    await pool.end()
})

test("POST applications rejects an invalid email", async () => {
    const response = await request(app).post(`${vacancyUrl}/applications`).send({ candidateEmail: "abc" })

    assert.strictEqual(response.status, 400)
})

test("Two candidates can't take one place at the same time", async () => {
    const responses = await Promise.all([
        request(app).post(`${vacancyUrl}/applications`).send({ candidateEmail: "First@example.com" }),
        request(app).post(`${vacancyUrl}/applications`).send({ candidateEmail: "second@example.com" })])
    const statuses = responses.map(response => response.status).sort()
    assert.deepStrictEqual(statuses, [201, 409])
})

test("The rejected application is rolled back", async () => {
    const list = await request(app).get(`${vacancyUrl}/applications`)
    const vacancy = await request(app).get(vacancyUrl)
    assert.strictEqual(list.status, 200)
    assert.strictEqual(list.body.length, 1)
    assert.strictEqual(vacancy.body.applicationsCount, 1)
})

test("The same candidate can't apply twice", async () => {
    const list = await request(app).get(`${vacancyUrl}/applications`)
    const candidateEmail = list.body[0].candidateEmail
    const response = await request(app).post(`${vacancyUrl}/applications`).send({ candidateEmail })
    assert.strictEqual(response.status, 409)
    assert.strictEqual(response.body.message, "This record already exists.")
})