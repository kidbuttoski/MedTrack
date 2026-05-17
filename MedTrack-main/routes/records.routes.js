const express    = require('express');
const router     = express.Router();
const recordsDao = require('../dao/records.dao');

// Registros
router.get(   '/beneficiaries/:beneficiaryId/records', recordsDao.getAll);
router.post(  '/beneficiaries/:beneficiaryId/records', recordsDao.create);
router.get(   '/records/:id',                          recordsDao.getById);
router.put(   '/records/:id',                          recordsDao.update);
router.delete('/records/:id',                          recordsDao.remove);
 
module.exports = router;
