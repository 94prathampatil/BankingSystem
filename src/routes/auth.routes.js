const express = require('express')
const {userRegisterController, userLoginController} = require('../controller/auth.controller')


const router = express.Router()


router.post('/register', userRegisterController)
router.get('/login',userLoginController)


module.exports = router