const { Router } = require('express');
const { authMiddleware } = require('../middleware/auth.middleware')
const {createTransaction} = require('../controller/transaction.controller')
const transactionRoutes = Router();


/**
 * - POST /api/transactions
 * - Create a new transaction
 * - Requires authentication
 */
transactionRoutes.post('/', authMiddleware, createTransaction)