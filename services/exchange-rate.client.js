const {fetchJson, createError} = require("../lib/fetch-json")
const createCache = require("../lib/cache")

const API_NAME = "ExchangeRate-API"
const cache = createCache(60 * 60 * 1000)

async function getRateToKzt(currency) {
    if (typeof currency !== "string" || !/^[A-Z]{3}$/.test(currency)) {
        throw createError(400, "Currency must have 3 capital letters, for example EUR.")
    }

    const saved = cache.get(currency)
    if (saved) {
        return { ...saved, cached: true }
    }

    const baseUrl = process.env.EXCHANGE_RATE_BASE_URL || "https://open.er-api.com/v6"
    const data = await fetchJson(`${baseUrl}/latest/${currency}`, API_NAME)

    if (data === null || data["error-type"] === "unsupported-code") {
        throw createError(404, "Unknown currency.")
    }
    if (data.result !== "success" || typeof data.rates?.KZT !== "number") {
        throw createError(502, `${API_NAME} returned unexpected data.`)
    }

    const rate = {
        currency,
        rateToKzt: data.rates.KZT,
        updatedAt: new Date(data.time_last_update_unix * 1000).toISOString()
    }
    cache.set(currency, rate)
    return {...rate, cached: false}
}

module.exports = {getRateToKzt}