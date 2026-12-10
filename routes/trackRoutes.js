const express = require('express')
const router = express.Router()

const {
    trackByIdDate,
    trackById,
    addFoodTrack,
    deleteTrackById
} = require('../controllers/trackControllers')
const { Middleware } = require('../Middleware/adminAuthMiddleware')

router.post('/addfoodTrack', Middleware, addFoodTrack)
router.get('/mytrack/:id', Middleware, trackById)
router.get('/mytrack/:id/:date', Middleware, trackByIdDate)
router.delete('/mytrack/:trackId', Middleware, deleteTrackById)

module.exports = router
