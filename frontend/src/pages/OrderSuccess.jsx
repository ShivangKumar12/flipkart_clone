import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle, Package, Truck, MapPin } from 'lucide-react';
import { getOrder } from '../api';
import './OrderSuccess.css';

function OrderSuccess() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await getOrder(id);
        setOrder(res.data);
      } catch (err) {
        console.error('Failed to fetch order:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  const formatPrice = (p) => new Intl.NumberFormat('en-IN').format(Math.round(p));
  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  if (loading) {
    return (
      <div className="os-page">
        <div className="os-container">
          <div className="os-loading">Loading order details...</div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="os-page">
        <div className="os-container">
          <div className="os-not-found">
            <h2>Order not found</h2>
            <Link to="/">Continue Shopping</Link>
          </div>
        </div>
      </div>
    );
  }

  const addr = order.shippingAddress || {};

  return (
    <div className="os-page">
      <div className="os-container">
        {/* Success Banner */}
        <div className="os-success-banner">
          <CheckCircle size={56} className="os-check-icon" />
          <div className="os-success-text">
            <h1>Order Placed Successfully!</h1>
            <p>Your order has been placed and is being processed.</p>
          </div>
        </div>

        {/* Order Info Card */}
        <div className="os-info-card">
          <div className="os-info-grid">
            <div className="os-info-item">
              <span className="os-info-label">Order ID</span>
              <span className="os-info-value os-order-id">{order.id.substring(0, 8).toUpperCase()}</span>
            </div>
            <div className="os-info-item">
              <span className="os-info-label">Order Date</span>
              <span className="os-info-value">{formatDate(order.createdAt)}</span>
            </div>
            <div className="os-info-item">
              <span className="os-info-label">Total Amount</span>
              <span className="os-info-value os-total">₹{formatPrice(order.totalAmount)}</span>
            </div>
            <div className="os-info-item">
              <span className="os-info-label">Payment Method</span>
              <span className="os-info-value">Cash on Delivery</span>
            </div>
          </div>
        </div>

        {/* Status Tracker */}
        <div className="os-tracker-card">
          <h3 className="os-card-title">Order Status</h3>
          <div className="os-tracker">
            {[
              { icon: CheckCircle, label: 'Order Confirmed', active: true },
              { icon: Package, label: 'Packed', active: false },
              { icon: Truck, label: 'Shipped', active: false },
              { icon: MapPin, label: 'Delivered', active: false },
            ].map((step, i) => (
              <div key={i} className={`os-track-step ${step.active ? 'active' : ''}`}>
                <div className="os-track-icon">
                  <step.icon size={20} />
                </div>
                <span className="os-track-label">{step.label}</span>
                {i < 3 && <div className="os-track-line" />}
              </div>
            ))}
          </div>
        </div>

        {/* Delivery Address */}
        <div className="os-address-card">
          <h3 className="os-card-title">Delivery Address</h3>
          <div className="os-address-body">
            <p className="os-addr-name">{addr.name}</p>
            <p className="os-addr-text">
              {addr.address}{addr.locality ? `, ${addr.locality}` : ''}<br />
              {addr.city}{addr.state ? `, ${addr.state}` : ''} - {addr.pincode}
            </p>
            {addr.phone && <p className="os-addr-phone">Phone: {addr.phone}</p>}
          </div>
        </div>

        {/* Order Items */}
        <div className="os-items-card">
          <h3 className="os-card-title">Order Items ({order.orderItems?.length || 0})</h3>
          {order.orderItems?.map(item => (
            <div key={item.id} className="os-item">
              <img src={item.product.image} alt={item.product.title} className="os-item-img" referrerPolicy="no-referrer" />
              <div className="os-item-info">
                <Link to={`/product/${item.product.id}`} className="os-item-title">
                  {item.product.title}
                </Link>
                <div className="os-item-meta">
                  <span>Qty: {item.quantity}</span>
                  <span>₹{formatPrice(item.priceAtPurchase)} each</span>
                </div>
                <div className="os-item-subtotal">
                  ₹{formatPrice(item.priceAtPurchase * item.quantity)}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="os-actions">
          <Link to="/orders" className="os-action-btn os-view-orders">VIEW ALL ORDERS</Link>
          <Link to="/" className="os-action-btn os-continue-shop">CONTINUE SHOPPING</Link>
        </div>
      </div>
    </div>
  );
}

export default OrderSuccess;
