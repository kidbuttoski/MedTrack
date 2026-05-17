const express  = require('express');
const router   = express.Router();
const authDao  = require('../dao/auth.dao');

router.post('/login',    authDao.login);
router.post('/register', authDao.register);
router.post('/logout',   authDao.logout);

module.exports = router;
