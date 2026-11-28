const express = require('express');
const { createOrder, getMyOrders } = require('../controllers/ordercontrol');
const { authenticateUser } = require('../middlewares/authmiddleware');

const router = express.Router();

router.use(authenticateUser);

router.post('/', createOrder);
router.get('/myorders', getMyOrders);

module.exports = router;
