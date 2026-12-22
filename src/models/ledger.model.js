const mongoose = require('mongoose');

const ledgerSchema = new mongoose.Schema({
    account: {
        type:mongoose.Schema.Types.ObjectId,
        ref:'Account',
        required: [true, 'Ledger must be associated with an account'],
        index: true,
        immutable: true         // Ledger entries should not change the associated account
    },
    amount: {
        type: Number,
        required: [true, 'Account is required for creating a ledger entry'],
        immutable: true         // Ledger entries should not change the amount once created
    },
    transaction: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Transaction',
        required: [true, 'Ledger must be associated with a transaction'],
        index: true,
        immutable: true        
    },
    type: {
        type: String,
        enum: {
            values: ['credit', 'debit'],
            message: 'Ledger type must be either "credit" or "debit"'
        },
        required: [true, 'Ledger type is required'],
        immutable: true         // Ledger entries should not change the type once created
    }
})

function preventLedgerModification() { 
    throw new Error('Ledger entries cannot be modified once created');
}

ledgerSchema.pre('findOneAndUpdate', preventLedgerModification);
ledgerSchema.pre('updateOne', preventLedgerModification);
ledgerSchema.pre('updateMany', preventLedgerModification);
ledgerSchema.pre('update', preventLedgerModification);
ledgerSchema.pre('deleteMany', preventLedgerModification);
ledgerSchema.pre('deleteOne', preventLedgerModification);
ledgerSchema.pre('remove', preventLedgerModification);
ledgerSchema.pre('findOneAndDelete', preventLedgerModification);
ledgerSchema.pre('findOneAndReplace', preventLedgerModification);

const ledgerModel = mongoose.model('Ledger', ledgerSchema);

module.exports = ledgerModel;