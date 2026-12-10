const mongoose = require('mongoose')

const formatTrackDate = (input = new Date()) => {
    const d = input instanceof Date ? input : new Date(input)
    return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`
}

const trackSchema = mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users',
        required: [true, 'UserId is Mandatory']
    },
    foodId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'foods',
        required: [true, 'FoodId is Mandatory']
    },
    date: {
        type: String,
        default: () => formatTrackDate(new Date())
    }
}, { timestamps: true })

const trackModel = mongoose.model('tracks', trackSchema)
module.exports = trackModel
