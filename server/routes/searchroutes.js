const express = require('express');
const { globalSearch } = require('../controllers/searchcontrol');

const router = express.Router();

router.get('/', globalSearch);

module.exports = router;
