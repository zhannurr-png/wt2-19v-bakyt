const app = require("./app")
const pool = require("./db/pool")
const PORT = process.env.PORT || 3000

const server = app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`)
})
function shutdown(){
    console.log("Closing the server and the database pool...")
    server.close(async () => {
        await pool.end()
        process.exit(0)
    })
}

process.on("SIGINT", shutdown)
process.on("SIGTERM", shutdown)