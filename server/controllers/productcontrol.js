const Product = require('../models/Product');

// Get all products, optionally filtered by category
const getProducts = async (req, res) => {
  try {
    const { category } = req.query;
    const filter = {};
    
    if (category && category !== 'All Products') {
      filter.category = category;
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.status(200).json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
};

// Seed initial products database
const seedProducts = async (req, res) => {
  try {
    const count = await Product.countDocuments();
    if (count > 0) {
      return res.status(200).json({ message: 'Database already has products.', count });
    }

    const mockProducts = [
      {
        name: 'Cold-Pressed Olive Oil',
        vendor: 'Organicwill Farms',
        price: 24.00,
        tag: 'Bestseller',
        category: 'Oils & Vinegars',
        image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?q=80&w=800',
        description: 'Premium organic cold-pressed extra virgin olive oil, hand-harvested from our ancient groves.',
        stock: 15
      },
      {
        name: 'Heirloom Tomato Seeds',
        vendor: 'Organicwill Farms',
        price: 5.50,
        tag: 'New',
        category: 'Seeds & Spices',
        image: 'https://images.unsplash.com/photo-1592417817098-8f3d6eb19675?q=80&w=800',
        description: 'Organic heirloom seeds of historic tomato varieties. High germination rate and excellent yield.',
        stock: 50
      },
      {
        name: 'Aged Balsamic Vinegar',
        vendor: 'The Tuscan Grove',
        price: 18.00,
        tag: '',
        category: 'Oils & Vinegars',
        image: 'https://images.unsplash.com/photo-1620608552195-2dfb94541783?q=80&w=800',
        description: 'Traditional balsamic vinegar of Modena, aged in oak casks for a rich, syrupy consistency.',
        stock: 20
      },
      {
        name: 'Hand-harvested Sea Salt',
        vendor: 'Himalayan Naturals',
        price: 12.00,
        tag: '',
        category: 'Seeds & Spices',
        image: 'https://images.unsplash.com/photo-1518110168407-f823297a7608?q=80&w=800',
        description: 'Coarse sea salt crystals rich in natural minerals, harvested manually using traditional methods.',
        stock: 30
      },
      {
        name: 'Wildflower Honey',
        vendor: 'Organicwill Farms',
        price: 16.50,
        tag: 'Organic',
        category: 'Pantry Essentials',
        image: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?q=80&w=800',
        description: 'Raw, unpasteurized honey gathered from high-altitude wildflower meadows.',
        stock: 12
      },
      {
        name: 'Artisan Sourdough Starter',
        vendor: 'Organicwill Farms',
        price: 9.00,
        tag: '',
        category: 'Pantry Essentials',
        image: 'https://images.unsplash.com/photo-1589415490084-a02121c2548e?q=80&w=800',
        description: 'Mature wild yeast starter culture with exceptional rising power and complex sourdough flavor.',
        stock: 25
      }
    ];

    const products = await Product.insertMany(mockProducts);
    res.status(201).json({ message: 'Products seeded successfully!', count: products.length, products });
  } catch (error) {
    console.error('Error seeding products:', error);
    res.status(500).json({ error: 'Failed to seed products database' });
  }
};

module.exports = {
  getProducts,
  seedProducts
};
