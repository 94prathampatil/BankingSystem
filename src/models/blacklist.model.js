const mongoose = require('mongoose')

const tokenBlackListSchema = new mongoose.Schema({
    token: {
        type: String, 
        required: [true, "Token is Required to blacklist"],
        unique: [true, "Token is already blacklisted"]
    },
    blacklistedAt: {
        type: Date,
        default: Date.now,
        immutable: true
    }
}, {
    timestamps: true
})

tokenBlackListSchema.index({createdAt: 1}, {expireAfterSeconds: 60 * 60 * 24 * 3}) // 3 days

const TokenBlackList = mongoose.model('tokenBlackList', tokenBlackListSchema)

module.exports = TokenBlackList