const { fetchJson, createError } = require("../lib/fetch-json")
const createCache = require("../lib/cache")
const API_NAME = "Arbeitnow"
const MAX_RESULTS = 10
const DAY = 24 * 60 * 60 * 1000
const cache = createCache(10 * 60 * 1000)

function getEmployment(job) {
    const text = [...(job.job_types || []), job.title].join(" ").toLowerCase()
    if (/\bintern(ship)?\b|praktik/.test(text)) {
        return "internship"
    }
    if (/part[- ]?time|teilzeit|working student|werkstudent/.test(text)) {
        return "part-time"
    }
    return "full-time"
}

function toJob(job) {
    const postedAt = job.created_at * 1000
    return {
        slug: job.slug,
        title: job.title,
        company: job.company_name,
        city: job.location || "Not specified",
        employment: getEmployment(job),
        remote: Boolean(job.remote),
        url: job.url,
        daysAgo: Math.max(0, Math.floor((Date.now() - postedAt) / DAY))
    }
}

async function getLatestJobs() {
    const saved = cache.get("jobs")
    if (saved) {
        return { jobs: saved, cached: true }
    }

    const baseUrl = process.env.ARBEITNOW_BASE_URL || "https://www.arbeitnow.com/api"
    const response = await fetchJson(`${baseUrl}/job-board-api`, API_NAME)
    if (!Array.isArray(response?.data)) {
        throw createError(502, `${API_NAME} returned unexpected data.`)
    }

    const jobs = response.data.map(toJob)
    cache.set("jobs", jobs)
    return { jobs, cached: false }
}

async function searchJobs(q) {
    if (typeof q !== "string" || q.trim().length < 2) {
        throw createError(400, "Search query q must have at least 2 characters.")
    }

    const search = q.trim().toLowerCase()
    const { jobs, cached } = await getLatestJobs()
    const found = jobs.filter((job) => `${job.title} ${job.company} ${job.city}`.toLowerCase().includes(search))

    if (found.length === 0) {
        throw createError(404, "No jobs found.")
    }
    return { jobs: found.slice(0, MAX_RESULTS), cached }
}

async function getJobBySlug(slug) {
    const { jobs } = await getLatestJobs()
    const job = jobs.find((item) => item.slug === slug)
    if (!job) {
        throw createError(404, "This job is not in the latest Arbeitnow jobs.")
    }
    return job
}

module.exports = {searchJobs, getJobBySlug}