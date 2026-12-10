const foodModel = require('../models/foodSchema')
const userModel = require('../models/userSchema')
const trackModel = require('../models/trackSchema')
const activityLogModel = require('../models/activityLogSchema')

const getAdminStats = async (req, res) => {
    try {
        const [
            totalFoods,
            foodsAdded,
            foodsUpdated,
            foodsDeleted,
            totalUsers,
            recentActivities
        ] = await Promise.all([
            foodModel.countDocuments(),
            activityLogModel.countDocuments({ action: 'ADD' }),
            activityLogModel.countDocuments({ action: 'UPDATE' }),
            activityLogModel.countDocuments({ action: 'DELETE' }),
            userModel.countDocuments({ role: 'user' }),
            activityLogModel.find().sort({ createdAt: -1 }).limit(10)
        ])

        return res.status(200).send({
            totalFoods,
            foodsAdded,
            foodsUpdated,
            foodsDeleted,
            totalUsers,
            recentActivities
        })
    } catch (err) {
        console.error(err)
        return res.status(500).send({ message: 'Failed to load admin overview' })
    }
}

const getActivityLogs = async (req, res) => {
    try {
        const { action, search } = req.query
        const filter = {}

        if (action && ['ADD', 'UPDATE', 'DELETE'].includes(action.toUpperCase())) {
            filter.action = action.toUpperCase()
        }

        if (search && String(search).trim()) {
            const escaped = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
            filter.foodName = { $regex: escaped, $options: 'i' }
        }

        const [logs, added, updated, deleted] = await Promise.all([
            activityLogModel.find(filter).sort({ createdAt: -1 }),
            activityLogModel.countDocuments({ action: 'ADD' }),
            activityLogModel.countDocuments({ action: 'UPDATE' }),
            activityLogModel.countDocuments({ action: 'DELETE' })
        ])

        return res.status(200).send({
            logs,
            summary: {
                total: added + updated + deleted,
                added,
                updated,
                deleted
            }
        })
    } catch (err) {
        console.error(err)
        return res.status(500).send({ message: 'Failed to load activity logs' })
    }
}

const getAllUsers = async (req, res) => {
    try {
        const data = await userModel.find().select('-password').sort({ createdAt: -1 })
        return res.status(200).send(data)
    } catch (err) {
        console.error(err)
        return res.status(500).send({ message: 'Server Failed to Load' })
    }
}

const getAllTracks = async (req, res) => {
    try {
        const data = await trackModel
            .find()
            .populate('userId', '-password')
            .populate('foodId')
            .sort({ createdAt: -1 })
        return res.status(200).send(data)
    } catch (err) {
        console.error(err)
        return res.status(500).send({ message: 'Server Failed to Load' })
    }
}

module.exports = { getAdminStats, getActivityLogs, getAllUsers, getAllTracks }
