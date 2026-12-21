const mongoose = require('mongoose')


const transactionSchema = new mongoose.Schema({
    // Two Account are involved in a transaction.
    fromAccount: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'account',
        required: [true, "Transaction must have a associated with from account"],
        index: true
    },
    toAccount: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'account',
        required: [true, "Transaction must have a associated with to account"],
        index: true
    },
    status: {
        type: String,
        enum: {
            values: ['pending', 'completed', 'failed', 'reversed'],
            message: 'Status must be either pending, completed, failed or reversed',
        },
        default: 'pending'
    },
    amount: {
        type: Number,
        required: [true, "Transaction must have an amount"],
        min: [0, "Transaction amount must be greater than 0"]
    },
    idempotencyKey: {   // Prevent duplicate transactions.
        type: String,
        required: [true, "Transaction must have an idempotency key"],
        unique: true,
        index:true
    }
}, {
    timestamps: true
})


const transactionModel = mongoose.model('transaction', transactionSchema)

module.exports = transactionModel