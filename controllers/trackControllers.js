const mongoose = require('mongoose')
const trackModel = require('../models/trackSchema')
const foodModel = require('../models/foodSchema')

const normalizeDateString = (rawDate) => {
    if (!rawDate) {
        const now = new Date()
        return `${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()}`
    }
    const str = String(rawDate).trim()
    const isoMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(str)
    if (isoMatch) {
        const year = Number(isoMatch[1])
        const month = Number(isoMatch[2])
        const day = Number(isoMatch[3])
        return `${day}/${month}/${year}`
    }
    const dmyMatch = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(str)
    if (dmyMatch) {
        return `${Number(dmyMatch[1])}/${Number(dmyMatch[2])}/${Number(dmyMatch[3])}`
    }
    const parsed = new Date(str)
    if (Number.isNaN(parsed.getTime())) {
        return null
    }
    return `${parsed.getDate()}/${parsed.getMonth() + 1}/${parsed.getFullYear()}`
}

const addFoodTrack = async (req, res) => {
    try {
        const { foodId, date } = req.body
        if (!foodId || !mongoose.Types.ObjectId.isValid(foodId)) {
            return res.status(400).send({ message: 'Valid foodId is required' })
        }

        const foodExists = await foodModel.findById(foodId)
        if (!foodExists) {
            return res.status(404).send({ message: 'Food Item Not Found' })
        }

        const normalizedDate = normalizeDateString(date)
        if (!normalizedDate) {
            return res.status(400).send({ message: 'Invalid date format' })
        }

        const created = await trackModel.create({
            userId: req.user.id,
            foodId,
            date: normalizedDate
        })

        const populated = await trackModel
            .findById(created._id)
            .populate('foodId')

        return res.status(201).send({
            message: 'Food Item Added To Your Tracker',
            data: populated
        })
    } catch (err) {
        console.error(err)
        return res.status(500).send({ message: 'Server Failed To Load' })
    }
}

const trackById = async (req, res) => {
    try {
        const { id } = req.params
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).send({ message: 'Invalid User ID' })
        }
        if (String(id) !== String(req.user.id) && req.user.role !== 'admin') {
            return res.status(403).send({ message: 'Forbidden: You can only view your own tracker' })
        }

        const data = await trackModel
            .find({ userId: id })
            .populate('foodId')
            .sort({ createdAt: -1 })

        return res.status(200).send(data)
    } catch (err) {
        console.error(err)
        return res.status(500).send({ message: 'Server Failed To Load' })
    }
}

const trackByIdDate = async (req, res) => {
    try {
        const { id, date } = req.params
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).send({ message: 'Invalid User ID' })
        }
        if (String(id) !== String(req.user.id) && req.user.role !== 'admin') {
            return res.status(403).send({ message: 'Forbidden: You can only view your own tracker' })
        }

        const strDate = normalizeDateString(date)
        if (!strDate) {
            return res.status(400).send({ message: 'Invalid date format' })
        }

        const data = await trackModel
            .find({ userId: id, date: strDate })
            .populate('userId', '-password')
            .populate('foodId')
            .sort({ createdAt: -1 })

        return res.status(200).send(data)
    } catch (err) {
        console.error(err)
        return res.status(500).send({ message: 'Server Failed To Load' })
    }
}

const deleteTrackById = async (req, res) => {
    try {
        const { trackId } = req.params
        if (!mongoose.Types.ObjectId.isValid(trackId)) {
            return res.status(400).send({ message: 'Invalid Track ID' })
        }

        const existing = await trackModel.findById(trackId)
        if (!existing) {
            return res.status(404).send({ message: 'Tracked Entry Not Found' })
        }

        if (String(existing.userId) !== String(req.user.id) && req.user.role !== 'admin') {
            return res.status(403).send({ message: 'Forbidden: You can only delete your own entries' })
        }

        await trackModel.findByIdAndDelete(trackId)
        return res.status(200).send({ message: 'Tracked Entry Removed' })
    } catch (err) {
        console.error(err)
        return res.status(500).send({ message: 'Server Failed To Load' })
    }
}

module.exports = { addFoodTrack, trackById, trackByIdDate, deleteTrackById }
