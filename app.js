const express = require('express')
const helmet = require('helmet')
const cors = require('cors')

const userRoutes = require('./routes/userRoutes')
const foodRoutes = require('./routes/foodRoutes')
const trackRoutes = require('./routes/trackRoutes')
const adminRoutes = require('./routes/adminRoutes')

const app = express()

app.use(helmet())
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',')
  : ['http://localhost:5173']

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) return callback(null, true)
        callback(new Error('Not allowed by CORS'))
    },
    allowedHeaders: ['Content-Type', 'Authorization']
}))
app.use(express.json())

app.use('/', userRoutes)
app.use('/', foodRoutes)
app.use('/', trackRoutes)
app.use('/admin', adminRoutes)

module.exports = app
