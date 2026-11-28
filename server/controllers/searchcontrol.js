const Recipe = require('../models/Recipe');
const Product = require('../models/Product');
const User = require('../models/User');

const globalSearch = async (req, res) => {
  try {
    const q = req.query.query || req.query.q || '';
    if (!q || !q.trim()) {
      return res.json({ recipes: [], products: [], users: [] });
    }

    const regex = { $regex: q.trim(), $options: 'i' };

    const [recipes, products, users] = await Promise.all([
      Recipe.find({
        $or: [
          { title: regex },
          { description: regex },
          { tags: regex },
          { 'ingredients.name': regex }
        ]
      })
        .populate('author', 'username')
        .limit(12),

      Product.find({
        $or: [
          { name: regex },
          { description: regex },
          { category: regex },
          { vendor: regex }
        ]
      }).limit(12),

      User.find({
        username: regex
      })
        .select('username email')
        .limit(12)
    ]);

    res.json({
      recipes,
      products,
      users
    });
  } catch (err) {
    console.error('Global search error:', err);
    res.status(500).json({ error: 'Search failed' });
  }
};

module.exports = { globalSearch };
