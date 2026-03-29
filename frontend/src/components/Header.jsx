import React, { useState, useCallback, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ShoppingCart, Search, ChevronDown, Heart, User, LogOut, Package } from 'lucide-react';
import { getCart } from '../api';
import './Header.css';

const CATEGORIES = [
  { slug: 'mobiles', name: 'Mobiles', icon: '📱' },
  { slug: 'electronics', name: 'Electronics', icon: '💻' },
  { slug: 'fashion', name: 'Fashion', icon: '👕' },
  { slug: 'home-furniture', name: 'Home', icon: '🏠' },
  { slug: 'appliances', name: 'Appliances', icon: '🔌' },
  { slug: 'books', name: 'Books', icon: '📚' },
];

function Header() {
  const [searchQuery, setSearchQuery] = useState('');
  const [cartCount, setCartCount] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const activeCategory = searchParams.get('category') || '';

  const fetchCartCount = useCallback(async () => {
    try {
      const res = await getCart();
      const total = res.data.reduce((sum, item) => sum + item.quantity, 0);
      setCartCount(total);
    } catch {
      /* silent */
    }
  }, []);

  useEffect(() => {
    fetchCartCount();
    const interval = setInterval(fetchCartCount, 5000);
    return () => clearInterval(interval);
  }, [fetchCartCount]);

  useEffect(() => {
    const s = searchParams.get('search') || '';
    setSearchQuery(s);
  }, [searchParams]);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/?search=${encodeURIComponent(q)}` : '/');
  };

  return (
    <header className="fk-header">
      {/* Top blue bar */}
      <div className="fk-header-top">
        <div className="fk-header-inner">
          {/* Logo */}
          <Link to="/" className="fk-logo-block">
            <div className="fk-logo-main">
              <span className="fk-logo-text">Flipkart</span>
            </div>
            <div className="fk-explore">
              <span>Explore <span className="fk-plus">Plus</span></span>
              <img
                src="https://static-assets-web.flixcart.com/batman-returns/batman-returns/p/images/header_plusicon-4f5f0d.svg"
                alt=""
                className="fk-plus-icon"
              />
            </div>
          </Link>

          {/* Search bar */}
          <form className="fk-search-bar" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Search for Products, Brands and More"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="fk-search-input"
            />
            <button type="submit" className="fk-search-btn">
              <Search size={18} />
            </button>
          </form>

          {/* Actions */}
          <div className="fk-actions">
            {/* User dropdown */}
            <div
              className="fk-user-menu"
              onMouseEnter={() => setShowDropdown(true)}
              onMouseLeave={() => setShowDropdown(false)}
            >
              <button className="fk-action-btn fk-user-btn">
                <User size={16} />
                <span>Account</span>
                <ChevronDown size={12} />
              </button>
              {showDropdown && (
                <div className="fk-user-dropdown">
                  <Link to="/orders" className="fk-dd-item" onClick={() => setShowDropdown(false)}>
                    <Package size={14} /> My Orders
                  </Link>
                  <Link to="/wishlist" className="fk-dd-item" onClick={() => setShowDropdown(false)}>
                    <Heart size={14} /> Wishlist
                  </Link>
                </div>
              )}
            </div>

            <Link to="/orders" className="fk-action-link">
              <Package size={16} />
              <span>Orders</span>
            </Link>

            <Link to="/cart" className="fk-action-link fk-cart-link">
              <div className="fk-cart-icon-wrap">
                <ShoppingCart size={18} />
                {cartCount > 0 && <span className="fk-cart-badge">{cartCount}</span>}
              </div>
              <span>Cart</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Categories bar */}
      <div className="fk-cat-bar">
        <div className="fk-header-inner fk-cat-inner">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              to={activeCategory === cat.slug ? '/' : `/?category=${cat.slug}`}
              className={`fk-cat-item ${activeCategory === cat.slug ? 'active' : ''}`}
            >
              <span className="fk-cat-icon">{cat.icon}</span>
              <span className="fk-cat-name">{cat.name}</span>
              <ChevronDown size={12} className="fk-cat-arrow" />
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
}

export default Header;
