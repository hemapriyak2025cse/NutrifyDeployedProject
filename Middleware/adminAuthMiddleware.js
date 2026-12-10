const jwt = require('jsonwebtoken')

const Middleware = (req, res, next) => {
    const auth = req.headers.authorization
    if (!auth || !auth.startsWith('Bearer ')) {
        return res.status(401).send({ message: 'Unauthorized User' })
    }

    const token = auth.split(' ')[1]
    if (!token) {
        return res.status(401).send({ message: 'Token Not Found' })
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (err) {
            if (err.name === 'TokenExpiredError') {
                return res.status(401).send({ message: 'Token Expired', code: 'TOKEN_EXPIRED' })
            }
            return res.status(401).send({ message: 'Invalid Token' })
        }
        req.user = decoded
        next()
    })
}

const adminAuthMiddleware = (req, res, next) => {
    if (!req.user) {
        return res.status(401).send({ message: 'Unauthorized User' })
    }
    if (req.user.role !== 'admin') {
        return res.status(403).send({ message: 'Forbidden: Admin access required' })
    }
    next()
}

module.exports = { adminAuthMiddleware, Middleware }
