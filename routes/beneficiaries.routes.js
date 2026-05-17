const express           = require('express');
const router            = express.Router();
const beneficiariesDao  = require('../dao/beneficiaries.dao');

// Beneficiarios
router.get(   '/users/:userId/beneficiaries',     beneficiariesDao.getAll);
router.post(  '/users/:userId/beneficiaries',     beneficiariesDao.create);
router.get(   '/beneficiaries/:id',               beneficiariesDao.getById);
router.put(   '/beneficiaries/:id',               beneficiariesDao.update);
router.delete('/beneficiaries/:id',               beneficiariesDao.remove);


// Summary
router.get('/beneficiaries/:beneficiaryId/summary', beneficiariesDao.getSummary);

module.exports = router;
