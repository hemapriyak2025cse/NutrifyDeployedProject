const app = require('./app')
const connectDb = require('./config/db')
require('dotenv').config()

const PORT = process.env.PORT || 7878

const startServer = async () => {
    try {
        await connectDb()
        app.listen(PORT, () => {
            console.log(`Server is Running on port ${PORT}`)
        })
    } catch (err) {
        console.error('Failed to start server:', err.message)
        process.exit(1)
    }
}

startServer()
