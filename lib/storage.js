const fs = require("fs/promises")
const path = require("path")
const {randomUUID} = require("crypto")

const HISTORY_FILE = path.join(__dirname, "..", "data", "history.json")
async function readHistory(){
    await fs.mkdir(path.dirname(HISTORY_FILE), {recursive: true})
    try {
        const data = await fs.readFile(HISTORY_FILE, "utf-8")
        if (data.trim() === ""){
            return []
        }
        const history = JSON.parse(data)
        if (!Array.isArray(history)){
            throw new Error("Invalid history format")
        }
        return history
    } catch (error){
        if (error.code === "ENOENT") {
            await fs.writeFile(HISTORY_FILE, "[]", "utf-8")
            return []
        }
        throw error
    }
}

let writeQueue= Promise.resolve()
function enqueueWrite(operation){
    const result = writeQueue.then(operation)
    writeQueue = result.catch(() => {})
    return result
}

async function saveCalculation(input, result){
    return enqueueWrite(async () => {
        const history = await readHistory()
        const record = {id: randomUUID(), input, result, createdAt: new Date().toISOString()}
        history.push(record)
        await fs.writeFile(HISTORY_FILE, JSON.stringify(history, null, 2), "utf-8")
        return record
    })
}

async function getHistory(limit = 20) {
    await writeQueue
    const history = await readHistory()
    return history
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, limit)
}

async function clearHistory() {
    return enqueueWrite(async () => {
        await fs.mkdir(path.dirname(HISTORY_FILE), { recursive: true });
        await fs.writeFile(HISTORY_FILE, "[]", "utf-8");
    });
}

module.exports = {saveCalculation, getHistory, clearHistory}