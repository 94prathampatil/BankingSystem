# Banking System API

A backend banking system built with **Node.js**, **Express**, **MongoDB**, and **Mongoose**. It provides user authentication, bank-account management, ledger-based balances, idempotent money transfers, system-funded accounts, logout token blacklisting, and email notifications.

## Features

- User registration and login with JWT authentication.
- JWT delivery through an HTTP cookie and bearer-token response.
- Password hashing with `bcryptjs`.
- Logout token blacklisting with automatic three-day expiry.
- Bank-account creation and account listing for authenticated users.
- Balance calculation from immutable credit/debit ledger entries.
- Money transfers between active accounts.
- Idempotency keys to prevent duplicate transaction processing.
- MongoDB transactions for transaction and ledger consistency.
- System-user initial-funds endpoint.
- Registration and transaction email notifications through Gmail OAuth2.

## Technology Stack

- **Runtime:** Node.js
- **Web framework:** Express 5
- **Database:** MongoDB with Mongoose
- **Authentication:** JSON Web Tokens (`jsonwebtoken`)
- **Password hashing:** `bcryptjs`
- **Cookies:** `cookie-parser`
- **Email:** Nodemailer with Gmail OAuth2
- **Development server:** Nodemon

## Project Structure

```text
.
├── server.js                    # Application entry point
├── package.json                 # Scripts and dependencies
├── package-lock.json
├── .gitignore
└── src
    ├── app.js                   # Express application and route registration
    ├── .env                     # Local secrets; ignored by Git
    ├── config/db.js             # MongoDB connection
    ├── controller
    │   ├── account.controller.js
    │   ├── auth.controller.js
    │   └── transaction.controller.js
    ├── middleware/auth.middleware.js
    ├── models
    │   ├── account.model.js
    │   ├── blacklist.model.js
    │   ├── ledger.model.js
    │   ├── transaction.model.js
    │   └── user.model.js
    ├── routes
    │   ├── account.routes.js
    │   ├── auth.routes.js
    │   └── transaction.route.js
    └── services/email.service.js
```

## Prerequisites

- Node.js 18 or newer
- npm
- A MongoDB deployment
- A Gmail account configured for OAuth2 email sending

MongoDB transactions require a replica set or a MongoDB cluster accessed through `mongos`. A standalone MongoDB server does not support the transfer transaction flow.

## Installation

```bash
git clone https://github.com/94prathampatil/BankingSystem.git
cd BankingSystem
npm install
```

## Environment Configuration

Create `src/.env` locally. Never commit this file or place real credentials in the README.

```env
MONGO_URI=mongodb://127.0.0.1:27017/banking-system
JWT_SECRET=replace-with-a-long-random-secret
CLIENT_ID=your-google-oauth-client-id
CLIENT_SECRET=your-google-oauth-client-secret
REFRESH_TOKEN=your-google-oauth-refresh-token
EMAIL_USER=your-gmail-address@example.com
```

The application loads environment variables from `src/.env` in `server.js`. The file is ignored by `.gitignore`.

### Gmail OAuth2

The email service uses Nodemailer with `EMAIL_USER`, `CLIENT_ID`, `CLIENT_SECRET`, and `REFRESH_TOKEN`.

If credentials are exposed, revoke them in Google Cloud immediately and create new credentials. GitHub secret scanning can block pushes containing OAuth credentials even when the file is later added to `.gitignore`.

## Running the Application

```bash
npm run dev
```

```bash
npm start
```

The server listens on `http://localhost:3000`.

## Authentication

Protected endpoints accept either:

```http
Authorization: Bearer <jwt-token>
```

or the `token` cookie set during registration or login. The middleware verifies the token, loads the user, and rejects blacklisted tokens.

## API Reference

All examples use `http://localhost:3000`.

### Register

```http
POST /api/auth/register
Content-Type: application/json
```

```json
{
  "name": "Asha Patil",
  "email": "asha@example.com",
  "password": "strong-password"
}
```

### Login

```http
GET /api/auth/login
Content-Type: application/json
```

```json
{
  "email": "asha@example.com",
  "password": "strong-password"
}
```

> Login is currently implemented as `GET`. Change it to `POST` before production because credentials should be sent in a request body rather than a GET request.

### Logout

```http
GET /api/auth/logout
Authorization: Bearer <jwt-token>
```

Logout blacklists the token, clears the cookie, and relies on a three-day TTL index for cleanup.

### Create an Account

```http
POST /api/accounts/
Authorization: Bearer <jwt-token>
```

New accounts default to `active` status and `INR` currency.

### List the Current User's Accounts

```http
GET /api/accounts/
Authorization: Bearer <jwt-token>
```

### Get an Account Balance

```http
GET /api/accounts/balance/<accountId>
Authorization: Bearer <jwt-token>
```

The balance is calculated as `total credits - total debits`. There is no mutable balance field stored directly on the account document.

### Transfer Funds

```http
POST /api/transaction/
Authorization: Bearer <jwt-token>
Content-Type: application/json
```

```json
{
  "fromAccount": "SOURCE_ACCOUNT_ID",
  "toAccount": "DESTINATION_ACCOUNT_ID",
  "amount": 2000,
  "idempotencyKey": "a-unique-request-id"
}
```

The transfer validates both accounts, checks that they are active, calculates the sender balance, creates a pending transaction, writes debit and credit ledger entries, marks the transaction completed, commits the MongoDB session, and sends an email notification.

Always generate a unique `idempotencyKey` for each new payment. Reusing a key identifies the same logical request and prevents duplicate processing.

### Add Initial Funds

```http
POST /api/transaction/system/initial-funds
Authorization: Bearer <system-user-jwt-token>
Content-Type: application/json
```

```json
{
  "toAccount": "DESTINATION_ACCOUNT_ID",
  "amount": 10000,
  "idempotencyKey": "initial-funds-request-id"
}
```

This route requires a user whose `systemUser` flag is enabled. The system account is debited and the requested account receives the credit.

## Data Model

### User

Stores the user's name, unique email, hashed password, and immutable system-user flag.

### Account

Belongs to a user and has an `active`, `frozen`, or `closed` status. Currency defaults to INR.

### Transaction

Stores source account, destination account, amount, status, timestamps, and a unique idempotency key. Supported statuses are `pending`, `completed`, `failed`, and `reversed`.

### Ledger

Stores immutable `credit` and `debit` entries associated with an account and transaction. Account balances are derived from these entries.

### Token blacklist

Stores logged-out tokens. A TTL index removes blacklist records after three days.

## Transaction Safety Notes

- Ledger entries are immutable through Mongoose update/delete middleware.
- Transaction requests use a unique idempotency key to avoid duplicate transfers.
- Transaction and ledger writes are intended to run in one MongoDB session.
- The application should use a replica set or MongoDB cluster for transaction support.
- Email delivery happens after the database transaction is committed.

## Development Notes

- There are currently no automated tests configured; `npm test` is a placeholder.
- The server port is currently hardcoded to `3000`.
- The login endpoint currently uses `GET` and should be changed to `POST` before production use.
- Error handling and request validation should be expanded before production deployment.
- `sendTransactionFailureEmail` is available but is not currently wired into a transaction failure workflow.

## Security Checklist

- Keep `src/.env` local and untracked.
- Use a long, random `JWT_SECRET`.
- Rotate OAuth credentials if they are ever committed or shared.
- Use HTTPS in deployed environments.
- Change login from `GET` to `POST`.
- Add rate limiting and stronger production error handling.
- Configure secure cookie options such as `httpOnly`, `secure`, and an appropriate `sameSite` policy.
- Add automated tests for authentication, balances, idempotency, and transaction rollback behavior.

## License

This project currently uses the license value declared in `package.json` (`ISC`).
