const host = import.meta.env.VITE_API_URL || 'http://localhost:5003';

export const fetchProducts = async (category = '') => {
  try {
    const url = category && category !== 'All Products'
      ? `${host}/api/products?category=${encodeURIComponent(category)}`
      : `${host}/api/products`;
    
    const response = await fetch(url);
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to fetch products: ${response.status} - ${errorText}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching products:', error);
    throw error;
  }
};

export const seedProducts = async () => {
  try {
    const response = await fetch(`${host}/api/products/seed`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to seed products: ${response.status} - ${errorText}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error seeding products:', error);
    throw error;
  }
};
