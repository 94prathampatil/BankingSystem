const userModel = require('../models/user.model')
const tokenBlacklistModel = require('../models/blacklist.model')
const jwt = require('jsonwebtoken')


async function authMiddleware(req, res, next) {
    const token = req.cookies.token || req.headers.authorization?.split(" ")[1]

    if (!token) {
        return res.status(401).json({
            message: "Unauthorized Access"
        })
    }

    const blacklistedToken = await tokenBlacklistModel.findOne({ token })

    if (blacklistedToken) {
        return res.status(401).json({
            message: "Token is blacklisted, please login again"
        })
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        
        const user = await userModel.findById(decoded.userId)

        req.user = user

        return next()
    } catch (error) {
        return res.status(401).json({
            message: "Invalid Token"
        })
    }
}

async function authSystemUserMiddleware(req, res, next) {
    const token = req.cookies.token || req.headers.authorization?.split(' ')[1]

    if (!token) {
        return res.status(401).json({
            message:'Unauthorized Access, Token missing..'
        })
    }

    const blacklistedToken = await tokenBlacklistModel.findOne({ token })

    if (blacklistedToken) {
        return res.status(401).json({
            message: "Token is blacklisted, please login again"
        })
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        const user = await userModel.findById(decoded.userId).select('+systemUser')
        
        if (!user.systemUser) {
            return res.status(403).json({
                message: 'Forbidden Access, User is not a system user'
            })
        }

        req.user = user

        return next()
    }
    catch (error) {
        return res.status(401).json({
            message: 'Invalid Token'
        })
    }
}

module.exports = {
    authMiddleware,
    authSystemUserMiddleware
}
