const http = require("http")
const fs = require("fs/promises")
const path = require("path")
const calculateNetSalary = require("./lib/calculator")
const {validateInput} = require("./lib/validate")
const {saveCalculation, getHistory, clearHistory} = require("./lib/storage")
const {sendHtml, sendJson, sendText, parseBody, parseQuery, escapeHtml} = require("./lib/http-utils")

const PORT = process.env.PORT || 3000
const PUBLIC_DIR = path.join(__dirname, "public")

function formatMoney(value) {
    return Number(value).toFixed(2);
}

function renderFooter() {
    return `
        <footer>
            <p>Created by Zhannur Bakyt | Student ID: 253750</p>
            <p>SE-2524 | Variant 19</p>
            <p><a href="/about">About this project</a></p>
        </footer>
    `;
}

async function renderFormPage(grossSalary = "", errorMessage = "") {
    const html = await fs.readFile(path.join(PUBLIC_DIR, "index.html"),"utf-8");
    return html
        .replace("__GROSS_SALARY__", escapeHtml(grossSalary))
        .replace("__ERROR_MESSAGE__", escapeHtml(errorMessage));
}

function renderResultPage(result) {
    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Salary Calculation Result</title>
        <link rel="stylesheet" href="/style.css">
    </head>
    <body>
        <main class="container">
            <h1>Salary Calculation Result</h1>
            <p>Gross Salary: ${formatMoney(result.grossSalary)} KZT</p>
            <p>Pension: ${formatMoney(result.pension)} KZT</p>
            <p>Medical Insurance: ${formatMoney(result.medInsurance)} KZT</p>
            <p>Standard Deduction: ${formatMoney(result.standardDeduction)} KZT</p>
            <p>Taxable Income: ${formatMoney(result.taxable_income)} KZT</p>
            <p>Income Tax: ${formatMoney(result.incomeTax)} KZT</p>
            <h2>Net Salary: ${formatMoney(result.netSalary)} KZT</h2>
            <a href="/">Calculate again</a>
            <p><a href="/#history">View calculation history</a></p>
        </main>
        ${renderFooter()}
    </body>
    </html>
    `;
}

function renderAboutPage() {
    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>About</title>
        <link rel="stylesheet" href="/style.css">
    </head>
    <body>
        <main class="container">
            <h1>About This Project</h1>
            <p>Student: Zhannur Bakyt</p>
            <p>Student ID: 253750</p>
            <p>Group: SE-2524</p>
            <p>Variant: 19</p>
            <p>Domain: Job Board and Internships</p>
            <p>Project: Net Salary Calculator</p>
            <a href="/">Back to calculator</a>
        </main>
        ${renderFooter()}
    </body>
    </html>
    `;
}

function renderErrorPage(statusCode, message) {
    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Error ${statusCode}</title>
        <link rel="stylesheet" href="/style.css">
    </head>
    <body>
        <main class="container">
            <h1>Error ${statusCode}</h1>
            <p>${escapeHtml(message)}</p>
            <a href="/">Back to home</a>
        </main>
        ${renderFooter()}
    </body>
    </html>
    `;
}

async function sendValidationError(res, errors, isApi, input = {}) {
    if (isApi) {
        return sendJson(res, 400, {
            error: "ValidationError",
            details: errors
        });
    }
    const html = await renderFormPage(input.grossSalary ?? "",Object.values(errors).join(" "));
    return sendHtml(res, 400, html);
}

async function handleRequest(req, res) {
    const startTime = process.hrtime.bigint()
    
    res.on("finish", () => {
        const duration = Number(process.hrtime.bigint() - startTime) / 1e6
        console.log(`${new Date().toISOString()} ${req.method} ${req.url} ${res.statusCode} ${duration.toFixed(1)}ms`);
    });

    try {
        const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
        if (req.method === "GET" && url.pathname === "/") {
            const html = await renderFormPage();
            return sendHtml(res, 200, html);
        }
        if (req.method === "GET" && url.pathname === "/style.css") {
            const css = await fs.readFile(path.join(PUBLIC_DIR, "style.css"), "utf-8");
            res.writeHead(200, { "Content-Type": "text/css; charset=utf-8" });
            return res.end(css);
        }
        if (req.method === "GET" && url.pathname === "/about") {
            return sendHtml(res, 200, renderAboutPage());
        }
        if (req.method === "POST" && url.pathname === "/calculate") {
            const body = await parseBody(req);
            const validation = validateInput(body);

            if (!validation.ok) {
                return await sendValidationError(res, validation.errors, false, body);
            }

            const result = calculateNetSalary(validation.values);
            await saveCalculation(validation.values, result);
            return sendHtml(res, 200, renderResultPage(result));
        }
        if (req.method === "GET" && url.pathname === "/api/calculate") {
            const query = parseQuery(req.url);
            const validation = validateInput(query);
            if (!validation.ok) {
                return sendValidationError(res, validation.errors, true);
            }

            const result = calculateNetSalary(validation.values);
            await saveCalculation(validation.values, result);
            return sendJson(res, 200, result);
        }

        if (req.method === "GET" && url.pathname === "/api/history") {
            const query = parseQuery(req.url);
            const limit = query.limit === undefined ? 20 : Number(query.limit);
            if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
                return sendJson(res, 400, {
                    error: "Limit must be an integer between 1 and 100"
                });
            }
            const history = await getHistory(limit);
            return sendJson(res, 200, history);
        }

        if (req.method === "DELETE" && url.pathname === "/api/history") {
            await clearHistory();
            res.writeHead(204);
            return res.end();
        }
        const allowedMethods = {
            "/": ["GET"],
            "/style.css": ["GET"],
            "/about": ["GET"],
            "/calculate": ["POST"],
            "/api/calculate": ["GET"],
            "/api/history": ["GET", "DELETE"]
        };

        if (allowedMethods[url.pathname]) {
            res.writeHead(405, {"Allow": allowedMethods[url.pathname].join(", "),"Content-Type": "text/plain; charset=utf-8"});
            return res.end("Method not allowed");
        }
        if (url.pathname.startsWith("/api/")) {
            return sendJson(res, 404, { error: "API endpoint not found" });
        }
        return sendHtml(res, 404, renderErrorPage(404, "Page not found"));

    } catch (error) {
        console.error(error);
        if (!res.headersSent && !res.destroyed) {
            const statusCode = error.statusCode || 500;
            const message = statusCode === 500 ? "Internal server error" : error.message;
            if (req.url.startsWith("/api/")) {return sendJson(res, statusCode, { error: message });}
            return sendHtml(res, statusCode, renderErrorPage(statusCode, message));
        }
    }
}
const server = http.createServer(handleRequest);
server.listen(PORT, () => {console.log(`Server is running at http://localhost:${PORT}`)})