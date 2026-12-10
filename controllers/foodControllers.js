const mongoose = require('mongoose')
const foodModel = require('../models/foodSchema')
const activityLogModel = require('../models/activityLogSchema')

const FOOD_FIELDS = [
    'name',
    'category',
    'image',
    'servingSize',
    'servingUnit',
    'calories',
    'protein',
    'carbs',
    'fats',
    'fiber',
    'sugar',
    'saturatedFat',
    'cholesterol',
    'sodium',
    'potassium',
    'vitaminC',
    'calcium',
    'iron',
    'foodType'
]

const NUMERIC_FOOD_FIELDS = new Set([
    'servingSize',
    'calories',
    'protein',
    'carbs',
    'fats',
    'fiber',
    'sugar',
    'saturatedFat',
    'cholesterol',
    'sodium',
    'potassium',
    'vitaminC',
    'calcium',
    'iron'
])

const pickFoodPayload = (body) => {
    const payload = {}
    for (const field of FOOD_FIELDS) {
        if (body[field] !== undefined && body[field] !== '') {
            if (NUMERIC_FOOD_FIELDS.has(field)) {
                payload[field] = Number(body[field])
            } else if (typeof body[field] === 'string') {
                payload[field] = body[field].trim()
            } else {
                payload[field] = body[field]
            }
        }
    }
    return payload
}

const Foods = async (req, res) => {
    try {
        const data = await foodModel.find().sort({ createdAt: -1, name: 1 })
        return res.status(200).send(data)
    } catch (err) {
        console.error(err)
        return res.status(500).send({ message: 'Server Failed to Load' })
    }
}

const getFoodById = async (req, res) => {
    try {
        const { id } = req.params
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).send({ message: 'Invalid Food ID' })
        }
        const data = await foodModel.findById(id)
        if (!data) {
            return res.status(404).send({ message: 'Food Item Not Found' })
        }
        return res.status(200).send(data)
    } catch (err) {
        console.error(err)
        return res.status(500).send({ message: 'Server Failed to Load' })
    }
}

const Search = async (req, res) => {
    try {
        const userfood = req.params.name || ''
        const escaped = userfood.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        const data = await foodModel.find({ name: { $regex: escaped, $options: 'i' } })
        return res.status(200).send(data)
    } catch (err) {
        console.error(err)
        return res.status(500).send({ message: 'Server Failed to Load' })
    }
}

const addFood = async (req, res) => {
    try {
        const payload = pickFoodPayload(req.body)
        const data = await foodModel.create(payload)

        await activityLogModel.create({
            action: 'ADD',
            foodId: data._id,
            foodName: data.name,
            adminId: req.user.id,
            adminEmail: req.user.email,
            changes: [],
            details: `Added food "${data.name}" (${data.category}, ${data.calories} kcal)`
        })

        return res.status(201).send({ message: 'Food Item Added Successfully', data })
    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).send({ message: 'A food item with this name already exists' })
        }
        if (err.name === 'ValidationError') {
            const firstErr = Object.values(err.errors)[0]?.message || 'Validation failed'
            return res.status(400).send({ message: firstErr })
        }
        console.error(err)
        return res.status(500).send({ message: 'Failed to Add Food Item' })
    }
}

const updateFoodById = async (req, res) => {
    try {
        const { id } = req.params
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).send({ message: 'Invalid Food ID' })
        }

        const existing = await foodModel.findById(id)
        if (!existing) {
            return res.status(404).send({ message: 'Food Item Not Found' })
        }

        const updates = pickFoodPayload(req.body)
        const changes = []
        for (const field of Object.keys(updates)) {
            if (existing[field] !== updates[field]) {
                changes.push({
                    field,
                    previousValue: existing[field],
                    newValue: updates[field]
                })
            }
        }

        const updated = await foodModel.findByIdAndUpdate(id, updates, {
            returnDocument: 'after',
            runValidators: true
        })

        if (changes.length > 0) {
            await activityLogModel.create({
                action: 'UPDATE',
                foodId: updated._id,
                foodName: updated.name,
                adminId: req.user.id,
                adminEmail: req.user.email,
                changes,
                details: `Updated ${changes.map((c) => c.field).join(', ')} on "${updated.name}"`
            })
        }

        return res.status(200).send({
            message: 'Food Item Updated Successfully',
            data: updated,
            changes
        })
    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).send({ message: 'A food item with this name already exists' })
        }
        if (err.name === 'ValidationError') {
            const firstErr = Object.values(err.errors)[0]?.message || 'Validation failed'
            return res.status(400).send({ message: firstErr })
        }
        console.error(err)
        return res.status(500).send({ message: 'Failed to Update Food Item' })
    }
}

const deleteFoodById = async (req, res) => {
    try {
        const { id } = req.params
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).send({ message: 'Invalid Food ID' })
        }

        const deleted = await foodModel.findByIdAndDelete(id)
        if (!deleted) {
            return res.status(404).send({ message: 'Food Item Not Found' })
        }

        await activityLogModel.create({
            action: 'DELETE',
            foodId: deleted._id,
            foodName: deleted.name,
            adminId: req.user.id,
            adminEmail: req.user.email,
            changes: [],
            details: `Deleted food "${deleted.name}" (${deleted.category}, ${deleted.calories} kcal)`
        })

        return res.status(200).send({ message: 'Food Item Deleted Successfully', data: deleted })
    } catch (err) {
        console.error(err)
        return res.status(500).send({ message: 'Failed to Delete Food Item' })
    }
}

module.exports = { Foods, getFoodById, Search, addFood, updateFoodById, deleteFoodById }
