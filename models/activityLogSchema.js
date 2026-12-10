const mongoose = require('mongoose')

const changeItemSchema = new mongoose.Schema(
    {
        field: { type: String, required: true },
        previousValue: { type: mongoose.Schema.Types.Mixed },
        newValue: { type: mongoose.Schema.Types.Mixed }
    },
    { _id: false }
)

const activityLogSchema = new mongoose.Schema(
    {
        action: {
            type: String,
            required: true,
            enum: ['ADD', 'UPDATE', 'DELETE']
        },
        foodId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'foods',
            required: true
        },
        foodName: {
            type: String,
            required: true
        },
        adminId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'users',
            required: true
        },
        adminEmail: {
            type: String,
            required: true
        },
        changes: {
            type: [changeItemSchema],
            default: []
        },
        details: {
            type: String,
            default: ''
        }
    },
    { timestamps: true }
)

const activityLogModel = mongoose.model('activitylogs', activityLogSchema)
module.exports = activityLogModel
