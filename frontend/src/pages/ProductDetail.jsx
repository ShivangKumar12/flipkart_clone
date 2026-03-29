import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Star, Heart, ShoppingCart, Zap, ChevronRight, ChevronLeft, Shield, RotateCcw, Truck, Tag } from 'lucide-react';
import { getProduct, addToCart, addToWishlist, removeFromWishlist, getWishlist } from '../api';
import './ProductDetail.css';

function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImg, setSelectedImg] = useState(0);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [wishlistItemId, setWishlistItemId] = useState(null);
  const [addingToCart, setAddingToCart] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [prodRes, wishRes] = await Promise.all([
          getProduct(id),
          getWishlist().catch(() => ({ data: [] }))
        ]);
        setProduct(prodRes.data);
        const wItem = wishRes.data?.find(w => w.productId === id);
        if (wItem) {
          setIsWishlisted(true);
          setWishlistItemId(wItem.id);
        }
      } catch (err) {
        console.error('Failed to load product:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleAddToCart = async () => {
    if (addingToCart) return;
    setAddingToCart(true);
    try {
      await addToCart(product.id);
      setAddedToCart(true);
      setTimeout(() => setAddedToCart(false), 2000);
    } catch (err) {
      console.error('Add to cart error:', err);
    } finally {
      setAddingToCart(false);
    }
  };

  const handleBuyNow = async () => {
    try {
      await addToCart(product.id);
      navigate('/cart');
    } catch (err) {
      console.error('Buy now error:', err);
    }
  };

  const handleWishlistToggle = async () => {
    try {
      if (isWishlisted && wishlistItemId) {
        await removeFromWishlist(wishlistItemId);
        setIsWishlisted(false);
        setWishlistItemId(null);
      } else {
        const res = await addToWishlist(product.id);
        setIsWishlisted(true);
        setWishlistItemId(res.data.id);
      }
    } catch (err) {
      console.error('Wishlist error:', err);
    }
  };

  const formatPrice = (price) => new Intl.NumberFormat('en-IN').format(Math.round(price));

  const parseSpecs = (specsStr) => {
    try { return JSON.parse(specsStr); } catch { return null; }
  };

  if (loading) {
    return (
      <div className="pd-page">
        <div className="pd-container">
          <div className="pd-skeleton">
            <div className="pd-skel-img shimmer" />
            <div className="pd-skel-info">
              <div className="shimmer" style={{ height: 24, width: '60%', marginBottom: 12 }} />
              <div className="shimmer" style={{ height: 32, width: '30%', marginBottom: 12 }} />
              <div className="shimmer" style={{ height: 16, width: '80%', marginBottom: 8 }} />
              <div className="shimmer" style={{ height: 16, width: '70%', marginBottom: 8 }} />
              <div className="shimmer" style={{ height: 48, width: '50%', marginTop: 24 }} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="pd-page">
        <div className="pd-not-found">
          <h2>Product not found</h2>
          <Link to="/">Go back to shopping</Link>
        </div>
      </div>
    );
  }

  const images = product.images?.length > 0 ? product.images : [product.image];
  const specs = parseSpecs(product.specifications);
  const discount = product.discount || Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
  const savings = product.originalPrice - product.price;

  return (
    <div className="pd-page">
      {/* Breadcrumb */}
      <div className="pd-breadcrumb">
        <Link to="/">Home</Link>
        <ChevronRight size={14} />
        {product.category && <Link to={`/?category=${product.category.slug}`}>{product.category.name}</Link>}
        <ChevronRight size={14} />
        <span>{product.title.substring(0, 40)}...</span>
      </div>

      <div className="pd-container">
        {/* LEFT — Image Gallery */}
        <div className="pd-left">
          <div className="pd-img-sticky">
            {/* Main Image */}
            <div className="pd-main-img-wrap">
              <button className="pd-wishlist-float" onClick={handleWishlistToggle}>
                <Heart size={20} fill={isWishlisted ? '#ff4343' : 'none'} color={isWishlisted ? '#ff4343' : '#878787'} />
              </button>
              <img src={images[selectedImg]} alt={product.title} className="pd-main-img" referrerPolicy="no-referrer" />
              {images.length > 1 && (
                <>
                  <button className="pd-nav-btn pd-nav-left" onClick={() => setSelectedImg(i => (i - 1 + images.length) % images.length)}>
                    <ChevronLeft size={20} />
                  </button>
                  <button className="pd-nav-btn pd-nav-right" onClick={() => setSelectedImg(i => (i + 1) % images.length)}>
                    <ChevronRight size={20} />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="pd-thumbnails">
                {images.map((img, i) => (
                  <button
                    key={i}
                    className={`pd-thumb ${selectedImg === i ? 'active' : ''}`}
                    onClick={() => setSelectedImg(i)}
                    onMouseEnter={() => setSelectedImg(i)}
                  >
                    <img src={img} alt={`View ${i + 1}`} referrerPolicy="no-referrer" />
                  </button>
                ))}
              </div>
            )}

            {/* Action Buttons */}
            <div className="pd-action-btns">
              <button
                className={`pd-btn pd-add-cart ${addedToCart ? 'added' : ''}`}
                onClick={handleAddToCart}
                disabled={addingToCart || product.stock === 0}
              >
                <ShoppingCart size={18} />
                {addedToCart ? 'ADDED TO CART ✓' : addingToCart ? 'ADDING...' : 'ADD TO CART'}
              </button>
              <button
                className="pd-btn pd-buy-now"
                onClick={handleBuyNow}
                disabled={product.stock === 0}
              >
                <Zap size={18} />
                BUY NOW
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT — Product Info */}
        <div className="pd-right">
          {/* Title + Brand */}
          {product.brand && <p className="pd-brand">{product.brand}</p>}
          <h1 className="pd-title">{product.title}</h1>

          {/* Rating */}
          <div className="pd-rating-row">
            <span className="pd-rating-badge">
              {(product.rating || 4.0).toFixed(1)}
              <Star size={12} fill="#fff" stroke="#fff" />
            </span>
            <span className="pd-rating-text">
              {formatPrice(product.ratingCount || 0)} Ratings & Reviews
            </span>
            <img
              src="https://static-assets-web.flixcart.com/fk-p-linchpin-web/fk-cp-zion/img/fa_62673a.png"
              alt="Assured"
              className="pd-assured-badge"
            />
          </div>

          {/* Price */}
          <div className="pd-price-section">
            <span className="pd-offer-tag">Extra ₹{formatPrice(savings)} off</span>
            <div className="pd-price-row">
              <span className="pd-price">₹{formatPrice(product.price)}</span>
              <span className="pd-original">₹{formatPrice(product.originalPrice)}</span>
              <span className="pd-discount">{discount}% off</span>
            </div>
          </div>

          {/* Stock */}
          <div className="pd-stock-row">
            {product.stock > 0 ? (
              <span className="pd-in-stock">In Stock ({product.stock} available)</span>
            ) : (
              <span className="pd-out-stock">Out of Stock</span>
            )}
          </div>

          {/* Offers */}
          <div className="pd-offers-section">
            <h3 className="pd-section-heading">Available Offers</h3>
            <div className="pd-offer-item">
              <Tag size={14} className="pd-offer-icon" />
              <span><b>Bank Offer</b> 10% off on Axis Bank Credit Card, up to ₹1,500 on orders of ₹5,000 and above</span>
            </div>
            <div className="pd-offer-item">
              <Tag size={14} className="pd-offer-icon" />
              <span><b>Bank Offer</b> 5% Unlimited Cashback on Flipkart Axis Bank Credit Card</span>
            </div>
            <div className="pd-offer-item">
              <Tag size={14} className="pd-offer-icon" />
              <span><b>Special Price</b> Get extra {discount}% off (price inclusive of cashback/coupon)</span>
            </div>
          </div>

          {/* Services */}
          <div className="pd-services">
            <div className="pd-service-item">
              <Truck size={18} className="pd-svc-icon" />
              <div>
                <div className="pd-svc-title">Free Delivery</div>
                <div className="pd-svc-sub">Delivery by Tomorrow</div>
              </div>
            </div>
            <div className="pd-service-item">
              <RotateCcw size={18} className="pd-svc-icon" />
              <div>
                <div className="pd-svc-title">7 Days Return</div>
                <div className="pd-svc-sub">Return if product is damaged</div>
              </div>
            </div>
            <div className="pd-service-item">
              <Shield size={18} className="pd-svc-icon" />
              <div>
                <div className="pd-svc-title">1 Year Warranty</div>
                <div className="pd-svc-sub">Brand warranty</div>
              </div>
            </div>
          </div>

          {/* Highlights */}
          {product.highlights?.length > 0 && (
            <div className="pd-highlights">
              <h3 className="pd-section-heading">Highlights</h3>
              <ul className="pd-hl-list">
                {product.highlights.map((hl, i) => (
                  <li key={i}>{hl}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Description */}
          <div className="pd-description">
            <h3 className="pd-section-heading">Description</h3>
            <p className="pd-desc-text">{product.description}</p>
          </div>

          {/* Specifications */}
          {specs && (
            <div className="pd-specs">
              <h3 className="pd-section-heading">Specifications</h3>
              {Object.entries(specs).map(([group, entries]) => (
                <div key={group} className="pd-spec-group">
                  <h4 className="pd-spec-group-title">{group}</h4>
                  <table className="pd-spec-table">
                    <tbody>
                      {Object.entries(entries).map(([key, val]) => (
                        <tr key={key}>
                          <td className="pd-spec-key">{key}</td>
                          <td className="pd-spec-val">{val}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;
