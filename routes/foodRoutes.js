const express = require('express')
const router = express.Router()

const {
    Foods,
    getFoodById,
    Search,
    addFood,
    updateFoodById,
    deleteFoodById
} = require('../controllers/foodControllers')

const { adminAuthMiddleware, Middleware } = require('../Middleware/adminAuthMiddleware')

// Authenticated user + admin food browsing
router.get('/foods', Middleware, Foods)
router.get('/foods/id/:id', Middleware, getFoodById)
router.get('/foods/:name', Middleware, Search)

// Admin-only food management
router.post('/addNewDish', Middleware, adminAuthMiddleware, addFood)
router.put('/admin/foods/:id', Middleware, adminAuthMiddleware, updateFoodById)
router.delete('/admin/foods/:id', Middleware, adminAuthMiddleware, deleteFoodById)

module.exports = router
