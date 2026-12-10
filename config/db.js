const mongoose = require('mongoose')

const connectDb = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI)
        console.log('MongoDB Connected Successfully')
    } catch (err) {
        console.error(err, 'Failed to Connect With MongoDb')
        throw err
    }
}

module.exports = connectDb
