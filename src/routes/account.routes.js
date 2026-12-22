const express = require('express');
const { authMiddleware } = require('../middleware/auth.middleware');
const { createAccountController , getUserAccountsController, getUserBalanceController} = require('../controller/account.controller');


const router = express.Router();

/**
 * - POST /api/accounts/
 * - Create a new account 
 * - Protected Route
 */

router.post('/', authMiddleware, createAccountController);

/**
 * - GET /api/accounts/
 * - Get all accounts of the logged-in user
 * - Protected Routes
 */
router.get('/', authMiddleware, getUserAccountsController)

/**
 * - GET /api/accounts/balance/:accountId
 * - Get account balance
 */
router.get('/balance/:accountId', authMiddleware, getUserBalanceController)




module.exports = router;