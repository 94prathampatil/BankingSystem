const express = require('express')
const cookieparser = require('cookie-parser')


const app = express()

app.use(express.json())
app.use(cookieparser())

/**
 * - Routes required
 */
const authRouter = require('./routes/auth.routes')
const accountRouter = require('./routes/acount.routes')

/**
 * - Use Routes
 */
app.use('/api/auth/', authRouter)
app.use('/api/accounts/', accountRouter)


module.exports = app