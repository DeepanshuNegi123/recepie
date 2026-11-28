const Order = require('../models/Order');
const Product = require('../models/Product');

// Place a new order
const createOrder = async (req, res) => {
  try {
    const { items, deliveryDetails } = req.body;
    const userId = req.user.id;

    if (!items || items.length === 0) {
      return res.status(400).json({ error: 'No items in order' });
    }

    if (!deliveryDetails || !deliveryDetails.address || !deliveryDetails.phone) {
      return res.status(400).json({ error: 'Delivery details are incomplete' });
    }

    let totalPrice = 0;
    const orderItems = [];

    // Process each item and check stock
    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) {
        return res.status(404).json({ error: `Product not found: ${item.name || item.product}` });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({ 
          error: `Insufficient stock for ${product.name}. Available: ${product.stock}, Requested: ${item.quantity}` 
        });
      }

      // Deduct stock
      product.stock -= item.quantity;
      await product.save();

      const itemPrice = product.price;
      totalPrice += itemPrice * item.quantity;

      orderItems.push({
        product: product._id,
        name: product.name,
        quantity: item.quantity,
        price: itemPrice
      });
    }

    const order = new Order({
      user: userId,
      items: orderItems,
      totalPrice,
      deliveryDetails,
      status: 'Pending'
    });

    const savedOrder = await order.save();
    res.status(201).json(savedOrder);
  } catch (error) {
    console.error('Error placing order:', error);
    res.status(500).json({ error: 'Failed to place order' });
  }
};

// Retrieve order history for logged-in user
const getMyOrders = async (req, res) => {
  try {
    const userId = req.user.id;
    const orders = await Order.find({ user: userId })
      .populate('items.product')
      .sort({ createdAt: -1 });

    res.status(200).json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ error: 'Failed to fetch order history' });
  }
};

module.exports = {
  createOrder,
  getMyOrders
};
