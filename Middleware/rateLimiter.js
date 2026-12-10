const limiter=require('express-rate-limit')

const rateLimit = limiter.rateLimit({
    windowMs: 5 * 60 * 1000,
    max: 5,
    message: 'Too many requests from this IP, please try again after 5 minutes'
})

module.exports=rateLimit;