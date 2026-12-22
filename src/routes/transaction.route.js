const { Router } = require('express');
const { authMiddleware, authSystemUserMiddleware } = require('../middleware/auth.middleware')
const {createTransaction, createInitialFundsTransaction} = require('../controller/transaction.controller')
const transactionRoutes = Router();


/**
 * - POST /api/transactions
 * - Create a new transaction
 * - Requires authentication
 */
transactionRoutes.post('/', authMiddleware, createTransaction)

/**
 * - POST /api/transactions/system/initial-funds
 * - Create initial funds transaction from system user
 */
transactionRoutes.post('/system/initial-funds',authSystemUserMiddleware, createInitialFundsTransaction)

module.exports = transactionRoutes