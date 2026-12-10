const express = require('express')
const router = express.Router()

const {
    getAdminStats,
    getActivityLogs,
    getAllUsers,
    getAllTracks
} = require('../controllers/adminControllers')
const { Middleware, adminAuthMiddleware } = require('../Middleware/adminAuthMiddleware')

router.use(Middleware, adminAuthMiddleware)

router.get('/stats', getAdminStats)
router.get('/activity-logs', getActivityLogs)
router.get('/users', getAllUsers)
router.get('/tracks', getAllTracks)

module.exports = router
