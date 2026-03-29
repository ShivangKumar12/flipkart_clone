import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, ChevronRight } from 'lucide-react';
import { getOrders } from '../api';
import './OrderHistory.css';

function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await getOrders();
        setOrders(res.data);
      } catch (err) {
        console.error('Failed to fetch orders:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const formatPrice = (p) => new Intl.NumberFormat('en-IN').format(Math.round(p));
  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', {
    year: 'numeric', month: 'short', day: 'numeric'
  });

  if (loading) {
    return (
      <div className="oh-page">
        <div className="oh-container">
          <div className="oh-loading">Loading orders...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="oh-page">
      <div className="oh-container">
        <h1 className="oh-title">My Orders</h1>

        {orders.length === 0 ? (
          <div className="oh-empty">
            <Package size={56} className="oh-empty-icon" />
            <h2>No orders yet</h2>
            <p>Looks like you haven't placed any orders.</p>
            <Link to="/" className="oh-shop-btn">START SHOPPING</Link>
          </div>
        ) : (
          <div className="oh-orders">
            {orders.map(order => (
              <div key={order.id} className="oh-order-card">
                {/* Order Header */}
                <div className="oh-order-header">
                  <div className="oh-order-meta">
                    <span className="oh-meta-label">Order ID</span>
                    <span className="oh-meta-val oh-oid">{order.id.substring(0, 8).toUpperCase()}</span>
                  </div>
                  <div className="oh-order-meta">
                    <span className="oh-meta-label">Placed on</span>
                    <span className="oh-meta-val">{formatDate(order.createdAt)}</span>
                  </div>
                  <div className="oh-order-meta">
                    <span className="oh-meta-label">Total</span>
                    <span className="oh-meta-val oh-total">₹{formatPrice(order.totalAmount)}</span>
                  </div>
                  <div className="oh-order-meta">
                    <span className="oh-meta-label">Status</span>
                    <span className="oh-status oh-status-confirmed">Order Confirmed</span>
                  </div>
                </div>

                {/* Order Items */}
                {order.orderItems?.map(item => (
                  <Link key={item.id} to={`/product/${item.product.id}`} className="oh-item-row">
                    <img src={item.product.image} alt={item.product.title} className="oh-item-img" referrerPolicy="no-referrer" />
                    <div className="oh-item-info">
                      <div className="oh-item-title">{item.product.title}</div>
                      <div className="oh-item-sub">
                        Qty: {item.quantity} • ₹{formatPrice(item.priceAtPurchase)} each
                      </div>
                    </div>
                    <div className="oh-item-right">
                      <span className="oh-item-subtotal">₹{formatPrice(item.priceAtPurchase * item.quantity)}</span>
                      <ChevronRight size={16} className="oh-chevron" />
                    </div>
                  </Link>
                ))}

                {/* View Order */}
                <div className="oh-order-footer">
                  <Link to={`/order-success/${order.id}`} className="oh-view-btn">
                    View Order Details <ChevronRight size={14} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default OrderHistory;
