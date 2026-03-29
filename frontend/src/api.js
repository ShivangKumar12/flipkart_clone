import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:3001/api',
  headers: {
    'X-User-Id': 'default-user-id-001',
  },
});

// Products
export const getProducts = (params = {}) => API.get('/products', { params });
export const getProduct = (id) => API.get(`/products/${id}`);
export const getCategories = () => API.get('/products/categories');

// Cart
export const getCart = () => API.get('/cart');
export const addToCart = (productId, quantity = 1) =>
  API.post('/cart', { productId, quantity });
export const updateCartItem = (id, quantity) =>
  API.put(`/cart/${id}`, { quantity });
export const removeCartItem = (id) => API.delete(`/cart/${id}`);

// Orders
export const placeOrder = (shippingAddress) =>
  API.post('/orders', { shippingAddress });
export const getOrder = (id) => API.get(`/orders/${id}`);
export const getOrders = () => API.get('/orders');

// Wishlist
export const getWishlist = () => API.get('/wishlist');
export const addToWishlist = (productId) =>
  API.post('/wishlist', { productId });
export const removeFromWishlist = (id) => API.delete(`/wishlist/${id}`);

export default API;
