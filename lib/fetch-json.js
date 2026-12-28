function createError(status, message) {
    const error = new Error(message)
    error.status = status
    return error
}

async function fetchJson(url, apiName) {
    const timeout = Number(process.env.EXTERNAL_TIMEOUT_MS) || 5000
    const start = Date.now()

    try {
        const response = await fetch(url, { signal: AbortSignal.timeout(timeout) })
        if (!response.ok && response.status !== 404) {
        throw new Error(`status ${response.status}`)
        }
        const data = response.status === 404 ? null : await response.json()
        console.log(`${apiName} answered in ${Date.now() - start}ms`)
        return data
    } catch (error) {
        console.error(`${apiName} failed:`, error.message)
        if (error.name === "TimeoutError") {
        throw createError(504, `${apiName} didn't answer in time.`)
      }
      throw createError(502, `${apiName} is unavailable.`)
    }
}

module.exports = { fetchJson, createError }