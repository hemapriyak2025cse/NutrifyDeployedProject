const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const userModel = require('../models/userSchema')

const Register = async (req, res) => {
    try {
        const { name, email, password, age, height, weight, external_medicine } = req.body

        if (!name || !email || !password) {
            return res.status(400).send({ message: 'Name, email, and password are required' })
        }

        if (typeof password !== 'string' || password.length < 8) {
            return res.status(400).send({ message: 'Password must be at least 8 characters' })
        }

        const userDetails = {
            name: String(name).trim(),
            email: String(email).trim().toLowerCase(),
            password: await bcrypt.hash(password, 10),
            role: 'user'
        }

        if (age !== undefined && age !== '' && age !== null) {
            userDetails.age = Number(age)
        }
        if (height !== undefined && height !== '' && height !== null) {
            userDetails.height = Number(height)
        }
        if (weight !== undefined && weight !== '' && weight !== null) {
            userDetails.weight = Number(weight)
        }
        if (external_medicine === 'Yes' || external_medicine === 'No') {
            userDetails.external_medicine = external_medicine
        }

        await userModel.create(userDetails)
        return res.status(201).send({ message: 'User Registered Successfully' })
    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).send({ message: 'Email already exists' })
        }
        if (err.name === 'ValidationError') {
            const firstErr = Object.values(err.errors)[0]?.message || 'Validation failed'
            return res.status(400).send({ message: firstErr })
        }
        console.error(err)
        return res.status(500).send({ message: 'User Registration Failed' })
    }
}

const Login = async (req, res) => {
    try {
        const { email, password } = req.body
        if (!email || !password) {
            return res.status(400).send({ message: 'Email and password are required' })
        }

        const normalizedEmail = String(email).trim().toLowerCase()
        const data = await userModel.findOne({ email: normalizedEmail })
        if (!data) {
            return res.status(401).send({ message: 'User Not Found' })
        }

        const success = await bcrypt.compare(password, data.password)
        if (!success) {
            return res.status(401).send({ message: 'Invalid Password' })
        }

        const token = jwt.sign(
            { id: data._id, role: data.role, email: data.email, name: data.name },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        )

        return res.status(200).send({ message: 'Login Successfully', Token: token })
    } catch (err) {
        console.error(err)
        return res.status(500).send({ message: 'Login Failed' })
    }
}

const getProfile = async (req, res) => {
    try {
        const user = await userModel.findById(req.user.id).select('-password')
        if (!user) {
            return res.status(404).send({ message: 'User Not Found' })
        }
        return res.status(200).send(user)
    } catch (err) {
        console.error(err)
        return res.status(500).send({ message: 'Failed to load profile' })
    }
}

module.exports = { Login, Register, getProfile }
