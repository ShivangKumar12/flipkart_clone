import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { MapPin, CreditCard, ChevronRight, Shield, Check, AlertCircle } from 'lucide-react';
import { getCart, placeOrder } from '../api';
import './Checkout.css';

const STEPS = ['LOGIN', 'DELIVERY ADDRESS', 'ORDER SUMMARY', 'PAYMENT'];

function Checkout() {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');
  const [activeStep, setActiveStep] = useState(1); // 0=login(skip), 1=address, 2=summary, 3=payment

  // Address form
  const [address, setAddress] = useState({
    name: '',
    phone: '',
    pincode: '',
    locality: '',
    address: '',
    city: '',
    state: '',
    landmark: '',
    addressType: 'home',
  });

  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const res = await getCart();
        if (res.data.length === 0) {
          navigate('/cart');
          return;
        }
        setCartItems(res.data);
      } catch (err) {
        console.error('Failed to fetch cart:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCart();
  }, [navigate]);

  const formatPrice = (price) => new Intl.NumberFormat('en-IN').format(Math.round(price));

  const totalOriginal = cartItems.reduce((s, ci) => s + ci.product.originalPrice * ci.quantity, 0);
  const totalPrice = cartItems.reduce((s, ci) => s + ci.product.price * ci.quantity, 0);
  const totalDiscount = totalOriginal - totalPrice;
  const totalItems = cartItems.reduce((s, ci) => s + ci.quantity, 0);
  const deliveryFee = totalPrice > 500 ? 0 : 40;
  const finalAmount = totalPrice + deliveryFee;

  const handleAddressChange = (e) => {
    const { name, value } = e.target;
    setAddress(prev => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateAddress = () => {
    const errors = {};
    if (!address.name.trim()) errors.name = 'Name is required';
    if (!address.phone.trim() || !/^\d{10}$/.test(address.phone.trim())) errors.phone = 'Valid 10-digit phone required';
    if (!address.pincode.trim() || !/^\d{6}$/.test(address.pincode.trim())) errors.pincode = 'Valid 6-digit pincode required';
    if (!address.address.trim()) errors.address = 'Address is required';
    if (!address.city.trim()) errors.city = 'City is required';
    if (!address.state.trim()) errors.state = 'State is required';
    if (!address.locality.trim()) errors.locality = 'Locality is required';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveAddress = () => {
    if (validateAddress()) {
      setActiveStep(2);
    }
  };

  const handlePlaceOrder = async () => {
    if (placing) return;
    setPlacing(true);
    setError('');
    try {
      const shippingAddress = {
        name: address.name,
        phone: address.phone,
        pincode: address.pincode,
        locality: address.locality,
        address: address.address,
        city: address.city,
        state: address.state,
        landmark: address.landmark,
        addressType: address.addressType,
      };
      const res = await placeOrder(shippingAddress);
      navigate(`/order-success/${res.data.id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to place order. Please try again.');
      console.error('Place order error:', err);
    } finally {
      setPlacing(false);
    }
  };

  if (loading) {
    return (
      <div className="co-page">
        <div className="co-container">
          <div className="co-loading">Loading checkout...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="co-page">
      <div className="co-container">
        {/* Left — Steps */}
        <div className="co-main">

          {/* Step Indicator */}
          <div className="co-steps-bar">
            {STEPS.map((step, i) => (
              <div key={i} className={`co-step ${activeStep === i ? 'active' : ''} ${activeStep > i ? 'done' : ''}`}>
                <div className="co-step-num">{activeStep > i ? <Check size={14} /> : i + 1}</div>
                <span className="co-step-label">{step}</span>
                {i < STEPS.length - 1 && <div className="co-step-line" />}
              </div>
            ))}
          </div>

          {/* Step 0: Login (auto-completed) */}
          <div className={`co-section ${activeStep === 0 ? 'open' : ''} ${activeStep > 0 ? 'completed' : ''}`}>
            <div className="co-section-header" onClick={() => activeStep > 0 && setActiveStep(0)}>
              <div className="co-section-num">{activeStep > 0 ? <Check size={14} /> : '1'}</div>
              <h3>LOGIN</h3>
              {activeStep > 0 && <span className="co-section-done">Default User ✓</span>}
            </div>
          </div>

          {/* Step 1: Delivery Address */}
          <div className={`co-section ${activeStep === 1 ? 'open' : ''} ${activeStep > 1 ? 'completed' : ''}`}>
            <div className="co-section-header" onClick={() => activeStep > 1 && setActiveStep(1)}>
              <div className="co-section-num">{activeStep > 1 ? <Check size={14} /> : '2'}</div>
              <h3>DELIVERY ADDRESS</h3>
              {activeStep > 1 && (
                <span className="co-section-done">{address.name}, {address.city} - {address.pincode}</span>
              )}
            </div>

            {activeStep === 1 && (
              <div className="co-section-body">
                <div className="co-address-form">
                  <div className="co-form-row">
                    <div className="co-form-group">
                      <input
                        type="text"
                        name="name"
                        value={address.name}
                        onChange={handleAddressChange}
                        placeholder="Name"
                        className={`co-input ${formErrors.name ? 'error' : ''}`}
                      />
                      {formErrors.name && <span className="co-error">{formErrors.name}</span>}
                    </div>
                    <div className="co-form-group">
                      <input
                        type="tel"
                        name="phone"
                        value={address.phone}
                        onChange={handleAddressChange}
                        placeholder="10-digit mobile number"
                        maxLength={10}
                        className={`co-input ${formErrors.phone ? 'error' : ''}`}
                      />
                      {formErrors.phone && <span className="co-error">{formErrors.phone}</span>}
                    </div>
                  </div>

                  <div className="co-form-row">
                    <div className="co-form-group">
                      <input
                        type="text"
                        name="pincode"
                        value={address.pincode}
                        onChange={handleAddressChange}
                        placeholder="Pincode"
                        maxLength={6}
                        className={`co-input ${formErrors.pincode ? 'error' : ''}`}
                      />
                      {formErrors.pincode && <span className="co-error">{formErrors.pincode}</span>}
                    </div>
                    <div className="co-form-group">
                      <input
                        type="text"
                        name="locality"
                        value={address.locality}
                        onChange={handleAddressChange}
                        placeholder="Locality"
                        className={`co-input ${formErrors.locality ? 'error' : ''}`}
                      />
                      {formErrors.locality && <span className="co-error">{formErrors.locality}</span>}
                    </div>
                  </div>

                  <div className="co-form-group full-width">
                    <textarea
                      name="address"
                      value={address.address}
                      onChange={handleAddressChange}
                      placeholder="Address (Area and Street)"
                      rows={3}
                      className={`co-input co-textarea ${formErrors.address ? 'error' : ''}`}
                    />
                    {formErrors.address && <span className="co-error">{formErrors.address}</span>}
                  </div>

                  <div className="co-form-row">
                    <div className="co-form-group">
                      <input
                        type="text"
                        name="city"
                        value={address.city}
                        onChange={handleAddressChange}
                        placeholder="City/District/Town"
                        className={`co-input ${formErrors.city ? 'error' : ''}`}
                      />
                      {formErrors.city && <span className="co-error">{formErrors.city}</span>}
                    </div>
                    <div className="co-form-group">
                      <select
                        name="state"
                        value={address.state}
                        onChange={handleAddressChange}
                        className={`co-input co-select ${formErrors.state ? 'error' : ''} ${!address.state ? 'placeholder' : ''}`}
                      >
                        <option value="">--Select State--</option>
                        {['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Delhi'].map(s => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                      {formErrors.state && <span className="co-error">{formErrors.state}</span>}
                    </div>
                  </div>

                  <div className="co-form-group">
                    <input
                      type="text"
                      name="landmark"
                      value={address.landmark}
                      onChange={handleAddressChange}
                      placeholder="Landmark (Optional)"
                      className="co-input"
                    />
                  </div>

                  {/* Address Type */}
                  <div className="co-address-type">
                    <span className="co-type-label">Address Type</span>
                    <label className="co-radio">
                      <input
                        type="radio"
                        name="addressType"
                        value="home"
                        checked={address.addressType === 'home'}
                        onChange={handleAddressChange}
                      />
                      Home
                    </label>
                    <label className="co-radio">
                      <input
                        type="radio"
                        name="addressType"
                        value="work"
                        checked={address.addressType === 'work'}
                        onChange={handleAddressChange}
                      />
                      Work
                    </label>
                  </div>

                  <button className="co-save-btn" onClick={handleSaveAddress}>
                    SAVE AND DELIVER HERE
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Step 2: Order Summary */}
          <div className={`co-section ${activeStep === 2 ? 'open' : ''} ${activeStep > 2 ? 'completed' : ''}`}>
            <div className="co-section-header" onClick={() => activeStep > 2 && setActiveStep(2)}>
              <div className="co-section-num">{activeStep > 2 ? <Check size={14} /> : '3'}</div>
              <h3>ORDER SUMMARY</h3>
              {activeStep > 2 && <span className="co-section-done">{totalItems} Item(s)</span>}
            </div>

            {activeStep === 2 && (
              <div className="co-section-body">
                <div className="co-order-items">
                  {cartItems.map(item => {
                    const p = item.product;
                    return (
                      <div key={item.id} className="co-order-item">
                        <img src={p.image} alt={p.title} className="co-item-img" referrerPolicy="no-referrer" />
                        <div className="co-item-details">
                          <div className="co-item-title">{p.title}</div>
                          {p.brand && <div className="co-item-seller">Seller: {p.brand}</div>}
                          <div className="co-item-price-row">
                            <span className="co-item-original">₹{formatPrice(p.originalPrice)}</span>
                            <span className="co-item-price">₹{formatPrice(p.price)}</span>
                            <span className="co-item-discount">{p.discount}% off</span>
                          </div>
                          <div className="co-item-qty">Qty: {item.quantity}</div>
                          <div className="co-item-delivery">
                            Delivery by Tomorrow | <span className="co-free">Free</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="co-summary-footer">
                  <div className="co-order-total-msg">
                    Order confirmation email will be sent to your registered email
                  </div>
                  <button className="co-continue-btn" onClick={() => setActiveStep(3)}>
                    CONTINUE
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Step 3: Payment */}
          <div className={`co-section ${activeStep === 3 ? 'open' : ''}`}>
            <div className="co-section-header">
              <div className="co-section-num">4</div>
              <h3>PAYMENT OPTIONS</h3>
            </div>

            {activeStep === 3 && (
              <div className="co-section-body">
                <div className="co-payment-options">
                  <label className="co-payment-option selected">
                    <input type="radio" name="payment" defaultChecked />
                    <CreditCard size={18} />
                    <span>Cash on Delivery (Cash/UPI)</span>
                  </label>
                  <label className="co-payment-option">
                    <input type="radio" name="payment" disabled />
                    <CreditCard size={18} />
                    <span>Credit / Debit / ATM Card <small>(Coming soon)</small></span>
                  </label>
                  <label className="co-payment-option">
                    <input type="radio" name="payment" disabled />
                    <CreditCard size={18} />
                    <span>Net Banking <small>(Coming soon)</small></span>
                  </label>
                  <label className="co-payment-option">
                    <input type="radio" name="payment" disabled />
                    <CreditCard size={18} />
                    <span>UPI <small>(Coming soon)</small></span>
                  </label>
                </div>

                {error && (
                  <div className="co-error-msg">
                    <AlertCircle size={16} /> {error}
                  </div>
                )}

                <button
                  className="co-place-order-btn"
                  onClick={handlePlaceOrder}
                  disabled={placing}
                >
                  {placing ? 'PLACING ORDER...' : `CONFIRM ORDER  •  ₹${formatPrice(finalAmount)}`}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right — Price Details */}
        <div className="co-sidebar">
          <div className="co-price-card">
            <h3 className="co-price-heading">PRICE DETAILS</h3>
            <div className="co-price-row">
              <span>Price ({totalItems} item{totalItems > 1 ? 's' : ''})</span>
              <span>₹{formatPrice(totalOriginal)}</span>
            </div>
            <div className="co-price-row">
              <span>Discount</span>
              <span className="co-green">− ₹{formatPrice(totalDiscount)}</span>
            </div>
            <div className="co-price-row">
              <span>Delivery Charges</span>
              <span className={deliveryFee === 0 ? 'co-green' : ''}>
                {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
              </span>
            </div>
            <div className="co-price-total">
              <span>Total Amount</span>
              <span>₹{formatPrice(finalAmount)}</span>
            </div>
            <div className="co-savings-msg">
              You will save ₹{formatPrice(totalDiscount)} on this order
            </div>
          </div>
          <div className="co-safe-bar">
            <Shield size={16} />
            <span>Safe and Secure Payments. Easy returns. 100% Authentic products.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;
