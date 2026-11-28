const express = require('express');
const { addcomment, getcomment } = require('../controllers/commentcontrol');
const { authenticateUser } = require('../middlewares/authmiddleware');

const router = express.Router();

router.post('/add', authenticateUser, addcomment);
router.get('/get/:recipeId', getcomment);

module.exports = router;