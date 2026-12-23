const transactionModel = require('../models/transaction.model')
const ledgerModel = require('../models/ledger.model')
const accountModel = require('../models/account.model')
const {sendTransactionEmail, sendTransactionFailureEmail} = require('../services/email.service')
const mongoose = require('mongoose')
/**
 * - Create a new transaction
 * The 10 Step transer flow:
 *  * 1. Validate the request
 *  * 2. Validate Idempotency key
 *  * 3. Check account status
 *  * 4. Derive sender balance from ledger
 *  * 5. Create transaction (PENDING)
 *  * 6. Create DEBIT ledger entry 
 *  * 7. Create CREDIT ledger entry
 *  * 8. Mark transaction as COMPLETED
 *  * 9. Commit MongoDB Session
 *  * 10. Send email notification 
 */


async function createTransaction(req, res) {

    /**
     * 1. Validate the request
     */
    const { fromAccount, toAccount, amount, idempotencyKey } = req.body
    
    if(!fromAccount || !toAccount || !amount || !idempotencyKey) {
        return res.status(400).json({
            message: "From account, to account, amount and idempotency key are required"
        })
    }

    const fromUserAccount = await accountModel.findOne({
        _id: fromAccount
    })

    const toUserAccount = await accountModel.findOne({
        _id: toAccount
    })

    if(!fromUserAccount || !toUserAccount) {
        return res.status(404).json({
            message: "Invalid from or to account"
        })
    }

    /**
     * 2. Validate Idempotency key
     */

    const isTransactionAlreadyExists = await transactionModel.findOne({
        idempotencyKey: idempotencyKey
    })

    if(isTransactionAlreadyExists) {
        if(isTransactionAlreadyExists.status === 'COMPLETED') {
            return res.status(200).json({
                message: "Transaction already processed",
                transaction: isTransactionAlreadyExists
            })
        } else if(isTransactionAlreadyExists.status === 'PENDING') {
            return res.status(200).json({
                message: "Transaction is pending"
            })
        } else if(isTransactionAlreadyExists.status === 'FAILED') {
            return res.status(400).json({
                message: "Transaction failed previously, please try again"
            })
        } else if(isTransactionAlreadyExists.status === 'REVERSED') {
            return res.status(400).json({
                message: "Transaction was reversed previously, please try again"
            })
        }
    }

    /**
     * 3. Check account status
     */

    if(fromUserAccount.status !== 'active' || toUserAccount.status !== 'active') {
        return res.status(400).json({
            message: "Both accounts must be active to perform a transaction"
        })
    }

    /**
     * 4. Derive sender balance from ledger
     */

    // Aggregation Pipeline to calculate the balance of fromAccount
    const balance = await fromUserAccount.getBalance()

    if (balance < amount) {
        return res.status(400).json({
            message: `Insufficient Blannce..! Available Balance: ${balance}. Requested Balance: ${amount} `
        })
    }
    
    let session
    let transaction

    try
    {    /**
         * 5. Creating Transaction with PENDING status
         */

        session = await mongoose.startSession()
        session.startTransaction()

        transaction = (await transactionModel.create([{
            fromAccount,
            toAccount,
            amount,
            idempotencyKey,
            status:'pending'
        }], {session}))[0]

        const creditLedgerEntry = await ledgerModel.create([{
            account: toAccount,
            amount: amount,
            transaction: transaction._id,
            type: 'credit',
        }], { session })

        await (() => {
            return new Promise((resolve) => setTimeout(resolve, 15 * 100));
        })()
        
        const debitLedgerEntry = await ledgerModel.create([{
            account: fromAccount,
            amount: amount,
            transaction: transaction._id,
            type: 'debit',
        }], { session })
        
        transaction = await transactionModel.findOneAndUpdate(
            { _id: transaction._id },
            { status: "completed" },
            { session, new: true }
        )

        await session.commitTransaction()
        session.endSession()
    }
    catch (err) {
        return res.status(400).json({
            message:'Transaction is Pending due to some issue, please retry again..'
        })
    }
    
    /**
     * 10. Send Email Notification.
     */

    await sendTransactionEmail(req.user.email, req.user.name, amount, toAccount);
    
    return res.status(201).json({
        message: "Transaction completed Successfully..!",
        transaction:transaction
    })
}

async function createInitialFundsTransaction(req, res) { 
    const { toAccount, amount, idempotencyKey } = req.body

    if (!toAccount || !amount || !idempotencyKey) {
        return res.status(400).json({
            message: "toAccount, amount, idempotencyKey are required fields"
        })
    }

    const toUserAccount = await accountModel.findOne({
        _id: toAccount
    })

    if (!toUserAccount) {
        return res.status(400).json({
            message: "Invalid toAccount"
        })
    }

    const fromUserAccount = await accountModel.findOne({
        user: req.user._id
    })

    if (!fromUserAccount) {
        return res.status(400).json({
            message: "System user account not found"
        })
    }

    const session = await mongoose.startSession()
    session.startTransaction();


    const transaction = new transactionModel({
        fromAccount: fromUserAccount._id,
        toAccount,
        amount, 
        idempotencyKey,
        status: 'pending'
    })

    const debitLedgerEntry = await ledgerModel.create([{
        account: fromUserAccount._id,
        amount: amount,
        transaction: transaction._id,
        type: 'debit'
    }],{session})
    

    const creditLedgerEntry = await ledgerModel.create([{
        account: toUserAccount._id,
        amount: amount,
        transaction: transaction._id,
        type: 'credit'
    }], { session })
    
    transaction.status = 'completed'
    await transaction.save({session})

    await session.commitTransaction();
    session.endSession();

    return res.status(201).json({
        message: 'Initial funds transaction completed successful',
        transaction:transaction
    })

}

module.exports = {
    createTransaction,
    createInitialFundsTransaction
}
