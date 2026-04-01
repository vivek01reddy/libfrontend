import React, { useState, useEffect } from 'react';
import { Package, Clock, ShieldCheck, CheckCircle } from 'lucide-react';
import api from '../services/api';
import { toast } from 'react-toastify';
import './OrderHistory.css';

const STATUS_ICONS = {
  PENDING: <Clock size={16} />,
  PAID: <ShieldCheck size={16} />,
  SHIPPED: <Package size={16} />,
  DELIVERED: <CheckCircle size={16} />
};

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await api.get('/api/orders/my-orders');
        setOrders(res.data);
      } catch (err) {
        toast.error('Failed to load order history');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  if (loading) return <div className="loader"><div className="spinner" /></div>;

  return (
    <div className="order-history-page animate-fade-in">
      <div className="history-header">
        <h1>Order History</h1>
        <p>Your previous purchases and their current status.</p>
      </div>

      {orders.length === 0 ? (
        <div className="empty-state">
          <Package size={56} />
          <h3>No Orders Yet</h3>
          <p>You haven't purchased anything from the store yet.</p>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map(order => (
            <div key={order.id} className="order-card card animate-slide-up">
              <div className="order-card-header">
                <div>
                  <div className="order-id">Order #{order.id}</div>
                  <div className="order-date">Placed on {new Date(order.orderDate).toLocaleDateString()}</div>
                </div>
                <div className={`order-status status-${order.status.toLowerCase()}`}>
                  {STATUS_ICONS[order.status] || <Package size={16} />} {order.status}
                </div>
              </div>

              <div className="order-items-list">
                {order.items.map(item => (
                  <div key={item.id} className="order-item-row">
                    <span className="order-item-title">{item.quantity}x {item.book?.title || 'Unknown Book'}</span>
                    <span className="order-item-price">₹{(item.priceAtTimeOfPurchase * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="order-card-footer">
                <div className="order-address">
                  <strong>Shipping to:</strong> {order.shippingAddress}
                </div>
                <div className="order-total">
                  Total: <span className="text-gradient">₹{order.totalAmount.toFixed(2)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrderHistory;
