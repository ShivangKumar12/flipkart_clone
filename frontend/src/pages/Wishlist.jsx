import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Trash2, ShoppingCart, Star } from 'lucide-react';
import { getWishlist, removeFromWishlist, addToCart } from '../api';
import './Wishlist.css';

function Wishlist() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);

  const fetchWishlist = async () => {
    try {
      const res = await getWishlist();
      setItems(res.data);
    } catch (err) {
      console.error('Wishlist fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchWishlist(); }, []);

  const handleRemove = async (id) => {
    setActionId(id);
    try {
      await removeFromWishlist(id);
      setItems(prev => prev.filter(i => i.id !== id));
    } catch (err) {
      console.error('Remove error:', err);
    } finally {
      setActionId(null);
    }
  };

  const handleMoveToCart = async (item) => {
    setActionId(item.id);
    try {
      await addToCart(item.productId);
      await removeFromWishlist(item.id);
      setItems(prev => prev.filter(i => i.id !== item.id));
    } catch (err) {
      console.error('Move to cart error:', err);
    } finally {
      setActionId(null);
    }
  };

  const formatPrice = (p) => new Intl.NumberFormat('en-IN').format(Math.round(p));

  if (loading) {
    return (
      <div className="wl-page">
        <div className="wl-container">
          <div className="wl-loading">Loading wishlist...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="wl-page">
      <div className="wl-container">
        <div className="wl-header">
          <h1>My Wishlist ({items.length})</h1>
        </div>

        {items.length === 0 ? (
          <div className="wl-empty">
            <Heart size={56} className="wl-empty-icon" />
            <h2>Your Wishlist is Empty</h2>
            <p>Save items you love to your wishlist. Review them anytime and easily move them to the cart.</p>
            <Link to="/" className="wl-shop-btn">CONTINUE SHOPPING</Link>
          </div>
        ) : (
          <div className="wl-grid">
            {items.map(item => {
              const p = item.product;
              if (!p) return null;
              const discount = p.discount || Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100);

              return (
                <div key={item.id} className={`wl-card ${actionId === item.id ? 'updating' : ''}`}>
                  {/* Remove button */}
                  <button
                    className="wl-remove-btn"
                    onClick={() => handleRemove(item.id)}
                    disabled={actionId === item.id}
                    title="Remove from wishlist"
                  >
                    <Trash2 size={16} />
                  </button>

                  {/* Image */}
                  <Link to={`/product/${p.id}`} className="wl-img-link">
                    <img src={p.image} alt={p.title} className="wl-img" referrerPolicy="no-referrer" />
                  </Link>

                  {/* Info */}
                  <div className="wl-info">
                    {p.brand && <div className="wl-brand">{p.brand}</div>}
                    <Link to={`/product/${p.id}`} className="wl-title">{p.title}</Link>

                    <div className="wl-rating-row">
                      <span className="wl-rating-badge">
                        {(p.rating || 4.0).toFixed(1)} <Star size={10} fill="#fff" stroke="#fff" />
                      </span>
                      <span className="wl-rating-count">({formatPrice(p.ratingCount || 0)})</span>
                    </div>

                    <div className="wl-price-row">
                      <span className="wl-price">₹{formatPrice(p.price)}</span>
                      <span className="wl-original">₹{formatPrice(p.originalPrice)}</span>
                      <span className="wl-discount">{discount}% off</span>
                    </div>
                  </div>

                  {/* Move to Cart */}
                  <button
                    className="wl-move-btn"
                    onClick={() => handleMoveToCart(item)}
                    disabled={actionId === item.id}
                  >
                    <ShoppingCart size={14} />
                    MOVE TO CART
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default Wishlist;
