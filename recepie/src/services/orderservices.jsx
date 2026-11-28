const host = import.meta.env.VITE_API_URL || 'http://localhost:5003';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

export const createOrder = async (orderData) => {
  try {
    const response = await fetch(`${host}/api/orders`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(orderData)
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || `Failed to place order: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error placing order:', error);
    throw error;
  }
};

export const fetchMyOrders = async () => {
  try {
    const response = await fetch(`${host}/api/orders/myorders`, {
      headers: getAuthHeaders()
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to fetch orders: ${response.status} - ${errorText}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching order history:', error);
    throw error;
  }
};
