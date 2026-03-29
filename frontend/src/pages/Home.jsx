import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronDown, ChevronUp, SlidersHorizontal, Grid, List, Star } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { getProducts, getCategories, getWishlist } from '../api';
import './Home.css';

const SORT_OPTIONS = [
  { value: '', label: 'Relevance' },
  { value: 'price_asc', label: 'Price -- Low to High' },
  { value: 'price_desc', label: 'Price -- High to Low' },
  { value: 'rating', label: 'Popularity' },
  { value: 'discount', label: 'Discount' },
];

function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [wishlist, setWishlist] = useState({});
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid'); // grid | list

  // Filter state from URL
  const activeCategory = searchParams.get('category') || '';
  const searchQuery = searchParams.get('search') || '';
  const activeSort = searchParams.get('sort') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';

  // Local price inputs
  const [localMin, setLocalMin] = useState(minPrice);
  const [localMax, setLocalMax] = useState(maxPrice);

  // Sidebar section collapse
  const [openSections, setOpenSections] = useState({
    categories: true,
    price: true,
    rating: false,
  });

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await getCategories();
        setCategories(res.data);
      } catch (err) { /* silent */ }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = {};
        if (searchQuery) params.search = searchQuery;
        if (activeCategory) params.category = activeCategory;
        if (activeSort) params.sort = activeSort;
        if (minPrice) params.minPrice = minPrice;
        if (maxPrice) params.maxPrice = maxPrice;

        const [prodRes, wishRes] = await Promise.all([
          getProducts(params),
          getWishlist().catch(() => ({ data: [] }))
        ]);

        setProducts(prodRes.data);

        // Map wishlist: productId -> wishlistId
        const wMap = {};
        if (Array.isArray(wishRes.data)) {
          wishRes.data.forEach(w => { wMap[w.productId] = w.id; });
        }
        setWishlist(wMap);
      } catch (err) {
        console.error('Failed to fetch products:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [searchQuery, activeCategory, activeSort, minPrice, maxPrice]);

  const updateParam = (key, value) => {
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    setSearchParams(params);
  };

  const handleCategoryClick = (slug) => {
    const params = new URLSearchParams(searchParams);
    if (activeCategory === slug) {
      params.delete('category');
    } else {
      params.set('category', slug);
    }
    setSearchParams(params);
  };

  const applyPriceFilter = () => {
    const params = new URLSearchParams(searchParams);
    if (localMin) params.set('minPrice', localMin);
    else params.delete('minPrice');
    if (localMax) params.set('maxPrice', localMax);
    else params.delete('maxPrice');
    setSearchParams(params);
  };

  const clearAllFilters = () => {
    setSearchParams({});
    setLocalMin('');
    setLocalMax('');
  };

  const toggleSection = (key) => {
    setOpenSections(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const hasFilters = activeCategory || searchQuery || minPrice || maxPrice;

  // Page title
  const getPageTitle = () => {
    if (searchQuery) return `Search results for "${searchQuery}"`;
    if (activeCategory) {
      const cat = categories.find(c => c.slug === activeCategory);
      return cat ? cat.name : activeCategory;
    }
    return 'All Products';
  };

  return (
    <div className="fk-listing-page">
      {/* ===== SIDEBAR ===== */}
      <aside className="fk-sidebar">
        <div className="fk-sidebar-header">
          <h3 className="fk-sidebar-title">Filters</h3>
          {hasFilters && (
            <button className="fk-clear-btn" onClick={clearAllFilters}>
              CLEAR ALL
            </button>
          )}
        </div>

        {/* Categories */}
        <div className="fk-filter-section">
          <button className="fk-filter-heading" onClick={() => toggleSection('categories')}>
            <span>CATEGORIES</span>
            {openSections.categories ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
          {openSections.categories && (
            <div className="fk-filter-body">
              {categories.map(cat => (
                <label key={cat.id} className="fk-filter-option">
                  <input
                    type="radio"
                    name="category"
                    checked={activeCategory === cat.slug}
                    onChange={() => handleCategoryClick(cat.slug)}
                  />
                  <span className="fk-option-label">
                    {cat.name}
                    <span className="fk-option-count">({cat._count?.products || 0})</span>
                  </span>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Price Range */}
        <div className="fk-filter-section">
          <button className="fk-filter-heading" onClick={() => toggleSection('price')}>
            <span>PRICE</span>
            {openSections.price ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
          {openSections.price && (
            <div className="fk-filter-body">
              <div className="fk-price-inputs">
                <input
                  type="number"
                  placeholder="Min"
                  className="fk-price-input"
                  value={localMin}
                  onChange={(e) => setLocalMin(e.target.value)}
                />
                <span className="fk-price-to">to</span>
                <input
                  type="number"
                  placeholder="Max"
                  className="fk-price-input"
                  value={localMax}
                  onChange={(e) => setLocalMax(e.target.value)}
                />
                <button className="fk-price-go" onClick={applyPriceFilter}>GO</button>
              </div>
              {/* Quick price links */}
              <div className="fk-quick-prices">
                {[
                  { label: 'Under ₹500', min: '', max: '500' },
                  { label: '₹500 - ₹5,000', min: '500', max: '5000' },
                  { label: '₹5,000 - ₹20,000', min: '5000', max: '20000' },
                  { label: '₹20,000 - ₹50,000', min: '20000', max: '50000' },
                  { label: 'Over ₹50,000', min: '50000', max: '' },
                ].map((range, i) => (
                  <button
                    key={i}
                    className="fk-quick-price-btn"
                    onClick={() => {
                      setLocalMin(range.min);
                      setLocalMax(range.max);
                      const params = new URLSearchParams(searchParams);
                      if (range.min) params.set('minPrice', range.min);
                      else params.delete('minPrice');
                      if (range.max) params.set('maxPrice', range.max);
                      else params.delete('maxPrice');
                      setSearchParams(params);
                    }}
                  >
                    {range.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Customer Rating */}
        <div className="fk-filter-section">
          <button className="fk-filter-heading" onClick={() => toggleSection('rating')}>
            <span>CUSTOMER RATINGS</span>
            {openSections.rating ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
          {openSections.rating && (
            <div className="fk-filter-body">
              {[4, 3, 2, 1].map(r => (
                <label key={r} className="fk-filter-option">
                  <input type="checkbox" />
                  <span className="fk-option-label">
                    {r} <Star size={12} fill="#878787" stroke="#878787" /> & above
                  </span>
                </label>
              ))}
            </div>
          )}
        </div>
      </aside>

      {/* ===== MAIN CONTENT ===== */}
      <main className="fk-listing-main">
        {/* Sort / Title Bar */}
        <div className="fk-sort-bar">
          <div className="fk-sort-left">
            <h1 className="fk-page-title">{getPageTitle()}</h1>
            <span className="fk-result-count">
              (Showing {products.length} product{products.length !== 1 ? 's' : ''})
            </span>
          </div>
          <div className="fk-sort-right">
            <span className="fk-sort-label">Sort By</span>
            {SORT_OPTIONS.map(opt => (
              <button
                key={opt.value}
                className={`fk-sort-btn ${activeSort === opt.value ? 'active' : ''}`}
                onClick={() => updateParam('sort', opt.value)}
              >
                {opt.label}
              </button>
            ))}
            <div className="fk-view-toggle">
              <button
                className={`fk-view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
                title="Grid view"
              >
                <Grid size={16} />
              </button>
              <button
                className={`fk-view-btn ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => setViewMode('list')}
                title="List view"
              >
                <List size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Product Grid / List */}
        {loading ? (
          <div className="fk-skeleton-grid">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="fk-skeleton-card">
                <div className="fk-skeleton-img shimmer" />
                <div className="fk-skeleton-line shimmer" style={{ width: '80%' }} />
                <div className="fk-skeleton-line shimmer" style={{ width: '60%' }} />
                <div className="fk-skeleton-line shimmer" style={{ width: '40%' }} />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="fk-no-results">
            <div className="fk-no-results-icon">🔍</div>
            <h2>Sorry, no results found!</h2>
            <p>Please check the spelling or try searching for something else</p>
            <button className="fk-clear-search-btn" onClick={clearAllFilters}>Clear Filters</button>
          </div>
        ) : (
          <div className={viewMode === 'grid' ? 'fk-product-grid' : 'fk-product-list'}>
            {products.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                wishlistId={wishlist[product.id] || null}
                onWishlistChange={() => {}}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default Home;
