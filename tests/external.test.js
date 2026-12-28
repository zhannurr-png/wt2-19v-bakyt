const test = require("node:test")
const assert = require("node:assert")
const http = require("node:http")
const request = require("supertest")
const app = require("../app")
const pool = require("../db/pool")
let calls = 0
const fakeApi = http.createServer((req, res) => {
    calls++
    if (req.url.endsWith("/EUR")) {
        return res.end(JSON.stringify({result: "success", time_last_update_unix: 1800000000, rates: {KZT: 600.5}}))
    }
    if (req.url.endsWith("/AAA")) {
        res.statusCode = 404
        return res.end(JSON.stringify({result: "error", "error-type": "unsupported-code"}))
    }
    if (req.url.endsWith("/BBB")) {
        res.statusCode = 500
        return res.end("error")
    }
    if (req.url.endsWith("/CCC")) {
        return res.end("this is not JSON")
    }
})

test.before(async () => {
    await new Promise(resolve => fakeApi.listen(0, "127.0.0.1", resolve))
    process.env.EXCHANGE_RATE_BASE_URL = `http://127.0.0.1:${fakeApi.address().port}`
    process.env.EXTERNAL_TIMEOUT_MS = "300"
})

test.after(async () => {
    fakeApi.closeAllConnections()
    fakeApi.close()
    await pool.end()
})

test("Exchange rate is converted and the second call uses the cache", async () => {
    const first = await request(app).get("/api/external/rates?currency=EUR&amount=1000")
    const second = await request(app).get("/api/external/rates?currency=EUR&amount=1000")

    assert.strictEqual(first.status, 200)
    assert.strictEqual(first.body.amountKzt, 600500)
    assert.strictEqual(first.headers["x-cache"], "MISS")
    assert.strictEqual(second.headers["x-cache"], "HIT")
    assert.strictEqual(calls, 1)
})

test("Exchange rate failures become 400, 404, 502 and 504", async () => {
    const expected = { eur: 400, AAA: 404, BBB: 502, CCC: 502, DDD: 504 }

    for (const [currency, status] of Object.entries(expected)) {
        const response = await request(app).get(`/api/external/rates?currency=${currency}`)
        assert.strictEqual(response.status, status, currency)
    }
})

test("include=external adds the salary in KZT", async () => {
    const list = await request(app).get("/api/vacancies?q=Go Developer")
    const response = await request(app).get(`/api/vacancies/${list.body.data[0].id}?include=external`)
    assert.strictEqual(response.status, 200)
    assert.strictEqual(response.body.external.salaryFromKzt, 540450)
})