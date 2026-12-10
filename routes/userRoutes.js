const express = require('express')
const router = express.Router()

const { Login, Register, getProfile } = require('../controllers/userControllers')
const rateLimit = require('../Middleware/rateLimiter')
const { Middleware } = require('../Middleware/adminAuthMiddleware')

router.post('/login', rateLimit, Login)
router.post('/register', rateLimit, Register)
router.get('/me', Middleware, getProfile)

module.exports = router
