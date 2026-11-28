const express = require('express');
const router = express.Router();
const {
  registerController,
  loginController,
  profilecontroller,
  updateProfileController
} = require('../controllers/authcontrollers');
const { authenticateUser } = require('../middlewares/authmiddleware');

router.post('/register', registerController);
router.post('/login', loginController);
router.get('/profile', profilecontroller);
router.put('/profile', authenticateUser, updateProfileController);

module.exports = router;