const MAX_BODY_SIZE = 10 * 1024;

function sendHtml(res, statusCode, html){
    res.writeHead(statusCode, {"Content-Type": "text/html; charset=utf-8"})
    res.end(html)
}

function sendJson(res, statusCode, data){
    res.writeHead(statusCode, {"Content-Type": "application/json; charset=utf-8"})
    res.end(JSON.stringify(data))
}

function sendText(res, statusCode, message){
    res.writeHead(statusCode, {"Content-Type": "text/plain; charset=utf-8"})
    res.end(message)
}

function readBody(req){
    return new Promise((resolve, reject) => {
        let size = 0
        const chunks = []
        let settled = false
        req.on("data", chunk => {
            if (settled) return
            size += chunk.length
            if (size > MAX_BODY_SIZE){
                settled = true
                const error = new Error("Request body too large")
                error.statusCode = 413;
                chunks.length = 0
                reject(error)
                return
            }
            chunks.push(chunk)
        })
        req.on("end", () => {
            if (settled) return
            settled = true
            resolve(Buffer.concat(chunks).toString("utf-8"))
        })
        req.on("error", error => {
            if (settled) return
            settled = true
            reject(error)
        })
        req.on("aborted", () => {
            if (settled) return
            settled = true
            const error = new Error("Request was aborted")
            error.statusCode = 400
            reject(error)
        })
    })
}

async function parseBody(req) {
    const body = await readBody(req)
    if (!body){return {}}
    const contentType = req.headers["content-type"] || ""
    if (contentType.includes("application/json")){
        try {return JSON.parse(body)}
        catch {
            const error = new Error("Invalid JSON")
            error.statusCode = 400
            throw error
        }
    }
    if (contentType.includes("application/x-www-form-urlencoded")) {
        return Object.fromEntries(new URLSearchParams(body));
    }
    const error = new Error("Unsupported content type");
    error.statusCode = 415;
    throw error;
}

function parseQuery(requestUrl){
    const url = new URL(requestUrl, "http://localhost")
    return Object.fromEntries(url.searchParams)
}
function escapeHtml(value){
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

module.exports = {sendHtml, sendJson, sendText, readBody, parseBody, parseQuery, escapeHtml};