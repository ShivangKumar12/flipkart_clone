import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, Tag, Shield } from 'lucide-react';
import { getCart, updateCartItem, removeCartItem } from '../api';
import './Cart.css';

function Cart() {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null); // id of item being updated
  const navigate = useNavigate();

  const fetchCart = async () => {
    setLoading(true);
    try {
      const res = await getCart();
      setCartItems(res.data);
    } catch (err) {
      console.error('Failed to fetch cart:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCart(); }, []);

  const handleQuantityChange = async (item, newQty) => {
    if (newQty < 1 || newQty > 10 || updating) return;
    setUpdating(item.id);
    try {
      await updateCartItem(item.id, newQty);
      setCartItems(prev =>
        prev.map(ci => ci.id === item.id ? { ...ci, quantity: newQty } : ci)
      );
    } catch (err) {
      console.error('Update error:', err);
    } finally {
      setUpdating(null);
    }
  };

  const handleRemove = async (itemId) => {
    setUpdating(itemId);
    try {
      await removeCartItem(itemId);
      setCartItems(prev => prev.filter(ci => ci.id !== itemId));
    } catch (err) {
      console.error('Remove error:', err);
    } finally {
      setUpdating(null);
    }
  };

  const formatPrice = (price) => new Intl.NumberFormat('en-IN').format(Math.round(price));

  // Price calculations
  const totalOriginal = cartItems.reduce((sum, ci) => sum + (ci.product.originalPrice * ci.quantity), 0);
  const totalPrice = cartItems.reduce((sum, ci) => sum + (ci.product.price * ci.quantity), 0);
  const totalDiscount = totalOriginal - totalPrice;
  const totalItems = cartItems.reduce((sum, ci) => sum + ci.quantity, 0);
  const deliveryFee = totalPrice > 500 ? 0 : 40;
  const finalAmount = totalPrice + deliveryFee;

  if (loading) {
    return (
      <div className="cart-page">
        <div className="cart-container">
          <div className="cart-main">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="cart-skeleton-item">
                <div className="shimmer" style={{ width: 112, height: 112, borderRadius: 4 }} />
                <div style={{ flex: 1 }}>
                  <div className="shimmer" style={{ height: 16, width: '60%', marginBottom: 8 }} />
                  <div className="shimmer" style={{ height: 14, width: '30%', marginBottom: 8 }} />
                  <div className="shimmer" style={{ height: 20, width: '40%' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="cart-page">
        <div className="cart-empty">
          <ShoppingBag size={64} className="cart-empty-icon" />
          <h2>Your cart is empty!</h2>
          <p>Add items to it now.</p>
          <Link to="/" className="cart-shop-btn">Shop Now</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="cart-container">
        {/* Left — Cart Items */}
        <div className="cart-main">
          {/* Header */}
          <div className="cart-header">
            <h1>My Cart ({totalItems})</h1>
            <div className="cart-deliver-to">
              <span>Deliver to:</span>
              <button className="cart-pincode-btn">Enter Pincode</button>
            </div>
          </div>

          {/* Items */}
          {cartItems.map((item) => {
            const p = item.product;
            const discount = p.discount || Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100);

            return (
              <div key={item.id} className={`cart-item ${updating === item.id ? 'updating' : ''}`}>
                {/* Image */}
                <div className="cart-item-img-col">
                  <Link to={`/product/${p.id}`}>
                    <img src={p.image} alt={p.title} className="cart-item-img" referrerPolicy="no-referrer" />
                  </Link>
                  {/* Quantity controls */}
                  <div className="cart-qty-controls">
                    <button
                      className="cart-qty-btn"
                      onClick={() => handleQuantityChange(item, item.quantity - 1)}
                      disabled={item.quantity <= 1 || updating === item.id}
                    >
                      <Minus size={14} />
                    </button>
                    <span className="cart-qty-val">{item.quantity}</span>
                    <button
                      className="cart-qty-btn"
                      onClick={() => handleQuantityChange(item, item.quantity + 1)}
                      disabled={item.quantity >= 10 || updating === item.id}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>

                {/* Info */}
                <div className="cart-item-info">
                  <Link to={`/product/${p.id}`} className="cart-item-title">{p.title}</Link>
                  {p.brand && <div className="cart-item-brand">Seller: {p.brand}Official</div>}

                  <div className="cart-item-price-row">
                    <span className="cart-item-original">₹{formatPrice(p.originalPrice)}</span>
                    <span className="cart-item-price">₹{formatPrice(p.price)}</span>
                    <span className="cart-item-discount">{discount}% Off</span>
                  </div>

                  {/* Offers tag */}
                  <div className="cart-item-offers">
                    <Tag size={12} className="cart-offer-icon" />
                    <span>2 offers applied</span>
                  </div>

                  {/* Delivery */}
                  <div className="cart-item-delivery">
                    Delivery by Tomorrow | <span className="cart-free">
                      {totalPrice > 500 ? 'Free' : '₹40'}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="cart-item-actions">
                    <button className="cart-save-btn">SAVE FOR LATER</button>
                    <button
                      className="cart-remove-btn"
                      onClick={() => handleRemove(item.id)}
                      disabled={updating === item.id}
                    >
                      REMOVE
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Place Order Button (bottom of items) */}
          <div className="cart-place-order-bar">
            <button className="cart-place-order-btn" onClick={() => navigate('/checkout')}>
              PLACE ORDER
            </button>
          </div>
        </div>

        {/* Right — Price Details */}
        <div className="cart-sidebar">
          <div className="cart-price-card">
            <h3 className="cart-price-heading">PRICE DETAILS</h3>

            <div className="cart-price-row">
              <span>Price ({totalItems} item{totalItems > 1 ? 's' : ''})</span>
              <span>₹{formatPrice(totalOriginal)}</span>
            </div>

            <div className="cart-price-row">
              <span>Discount</span>
              <span className="cart-green">− ₹{formatPrice(totalDiscount)}</span>
            </div>

            <div className="cart-price-row">
              <span>Delivery Charges</span>
              <span className={deliveryFee === 0 ? 'cart-green' : ''}>
                {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
              </span>
            </div>

            <div className="cart-price-total">
              <span>Total Amount</span>
              <span>₹{formatPrice(finalAmount)}</span>
            </div>

            <div className="cart-savings-msg">
              You will save ₹{formatPrice(totalDiscount)} on this order
            </div>
          </div>

          {/* Safe & Secure */}
          <div className="cart-safe-bar">
            <Shield size={16} className="cart-shield" />
            <span>Safe and Secure Payments. Easy returns. 100% Authentic products.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Cart;
