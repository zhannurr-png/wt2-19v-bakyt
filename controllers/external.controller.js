const exchangeRateClient = require("../services/exchange-rate.client")
const arbeitnowClient = require("../services/arbeitnow.client")
const {createError} = require("../lib/fetch-json")

async function getExchangeRateAPI(req, res, next) {
    try {
        const { currency, amount = "1" } = req.query
        const value = Number(amount)
    if (typeof amount !== "string" || amount.trim() === "" || !Number.isFinite(value) || value < 0) {
      throw createError(400, "Amount must be a non-negative number.")
    }

    const { cached, ...rate } = await exchangeRateClient.getRateToKzt(currency)
    res.set("X-Cache", cached ? "HIT" : "MISS")
    res.json({ ...rate, amount: value, amountKzt: Math.round(value * rate.rateToKzt) })
  } catch (error) {next(error)}
}

async function searchJobsAPI(req, res, next) {
    try {
        const { jobs, cached } = await arbeitnowClient.searchJobs(req.query.q)
        res.set("X-Cache", cached ? "HIT" : "MISS")
        res.json(jobs)
    } catch (error) {next(error)}
}

module.exports = {getExchangeRateAPI, searchJobsAPI}