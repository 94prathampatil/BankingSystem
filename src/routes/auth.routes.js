const express = require('express')
const {userRegisterController, userLoginController, userLogoutController} = require('../controller/auth.controller')


const router = express.Router()


router.post('/register', userRegisterController)
router.get('/login',userLoginController)
router.get('/logout', userLogoutController)


module.exports = router