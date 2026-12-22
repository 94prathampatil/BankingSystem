const mongoose = require('mongoose')
const ledgerModel = require('./ledger.model')

const accountSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user',
        required: [true, "Account must be associated with a user"],
        index: true
    },
    status: {
        type: String,
        enum: {
            values: ['active', 'frozen', 'closed'],
            message: 'Status must be either active, frozen, or closed',
        },
        default: 'active'
    },
    currency: {
        type: String,
        required: [true, "Currency is required for creating an account"],
        default: 'INR'
    }
}, {
    timestamps: true
})

accountSchema.index({ user: 1, status: 1 })     // Compound index to ensure uniqueness of user and status combination
// When we create an index with two fields, that is called a compound index. It is used to optimize queries that filter on both fields. In this case, we are creating a compound index on the user and status fields. This means that the database will create an index that allows for efficient lookups of documents based on both the user and status fields.

accountSchema.methods.getBalance = async function () {
    const balanceData = await ledgerModel.aggregate([
        { $match: { account: this._id } },
        {
            $group: {
                _id: null,
                totalDebit: {
                    $sum: {
                        $cond: [
                            { $eq: ['$type', 'debit'] },
                            '$amount',
                            0
                        ]
                    }
                },      
                totalCredit: {
                    $sum: {
                        $cond: [
                            { $eq: ['$type', 'credit'] },
                            '$amount',
                            0
                        ]
                    }
                }

            }
        },
        {
            $project: {
                _id: 0,
                balance: { $subtract: ['$totalCredit','$totalDebit']}
            }
        }
        
    ])

    if (balanceData.length === 0) {
        return 0;
    }

    return balanceData[0].balance
}

const accountModel = mongoose.model('account', accountSchema)

module.exports = accountModel