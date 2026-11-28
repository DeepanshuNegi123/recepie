const host = import.meta.env.VITE_API_URL || "http://localhost:5003";

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

const commentservice = async ({ recipeId, text }) => {
  try {
    const headers = getAuthHeaders();
    const response = await fetch(`${host}/api/comment/add`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ recipeId, text }),
    });

    const data = await response.json();

    if (!response.ok) {
      return { success: false, error: data.error || data.message || 'Failed to add comment' };
    }

    return { success: true, data };
  } catch (error) {
    console.error('Error posting comment:', error);
    return { success: false, error: error.message };
  }
};

const fcomments = async ({ recipeId }) => {
  try {
    const response = await fetch(`${host}/api/comment/get/${recipeId}`, {
      method: 'GET'
    });

    if (!response.ok) {
      return { success: true, comments: [] };
    }

    const data = await response.json();
    return { success: true, comments: data.comments || [] };
  } catch (error) {
    console.error('Error fetching comments:', error);
    return { success: true, comments: [] };
  }
};

export { commentservice, fcomments };