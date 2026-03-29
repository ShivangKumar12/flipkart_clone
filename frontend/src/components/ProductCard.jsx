import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Star } from 'lucide-react';
import { addToWishlist, removeFromWishlist } from '../api';
import './ProductCard.css';

function ProductCard({ product, wishlistId, onWishlistChange }) {
  const [isWishlisted, setIsWishlisted] = useState(!!wishlistId);
  const [currentWishlistId, setCurrentWishlistId] = useState(wishlistId);

  const handleWishlistToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      if (isWishlisted && currentWishlistId) {
        await removeFromWishlist(currentWishlistId);
        setIsWishlisted(false);
        setCurrentWishlistId(null);
      } else {
        const res = await addToWishlist(product.id);
        setIsWishlisted(true);
        setCurrentWishlistId(res.data.id);
      }
      if (onWishlistChange) onWishlistChange();
    } catch (err) {
      console.error('Wishlist error:', err);
    }
  };

  const discount = product.discount || Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
  const stars = product.rating || 4.0;
  const ratingCount = product.ratingCount || 0;

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN').format(Math.round(price));
  };

  return (
    <Link to={`/product/${product.id}`} className="fk-product-card">
      {/* Wishlist Heart */}
      <button
        className={`fk-wishlist-btn ${isWishlisted ? 'active' : ''}`}
        onClick={handleWishlistToggle}
        aria-label="Toggle wishlist"
      >
        <Heart size={16} fill={isWishlisted ? '#ff4343' : 'none'} />
      </button>

      {/* Image */}
      <div className="fk-card-img-box">
        <img
          src={product.image}
          alt={product.title}
          className="fk-card-img"
          loading="lazy"
          referrerPolicy="no-referrer"
        />
      </div>

      {/* Info */}
      <div className="fk-card-info">
        {/* Brand */}
        {product.brand && (
          <div className="fk-card-brand">{product.brand}</div>
        )}

        {/* Title */}
        <div className="fk-card-title">{product.title}</div>

        {/* Rating */}
        <div className="fk-card-rating-row">
          <span className="fk-rating-badge">
            {stars.toFixed(1)} <Star size={10} fill="#fff" stroke="#fff" />
          </span>
          <span className="fk-rating-count">({formatPrice(ratingCount)})</span>
        </div>

        {/* Price */}
        <div className="fk-card-price-row">
          <span className="fk-card-price">₹{formatPrice(product.price)}</span>
          <span className="fk-card-original">₹{formatPrice(product.originalPrice)}</span>
          <span className="fk-card-discount">{discount}% off</span>
        </div>

        {/* Flipkart Assured */}
        {stars >= 4.0 && (
          <div className="fk-assured">
            <img
              src="https://static-assets-web.flixcart.com/fk-p-linchpin-web/fk-cp-zion/img/fa_62673a.png"
              alt="Flipkart Assured"
              className="fk-assured-img"
            />
            <span className="fk-free-delivery">Free delivery</span>
          </div>
        )}
      </div>
    </Link>
  );
}

export default ProductCard;
