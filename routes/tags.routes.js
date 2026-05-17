const express  = require('express');
const router   = express.Router();
const tagsDao  = require('../dao/tags.dao');

router.get(   '/',     tagsDao.getAll);
router.post(  '/',     tagsDao.create);
router.delete('/:id',  tagsDao.remove);

module.exports = router;
