import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./Orders.css";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const userId = localStorage.getItem("userId");

  useEffect(() => {
    if (!userId) {
      navigate("/login");
      return;
    }

    const fetchOrders = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/order/${userId}`);
        setOrders(res.data || []);
      } catch (err) {
        console.error("Error fetching orders:", err);
        setOrders([]);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [userId, navigate]);

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "success":
      case "completed":
        return "#28a745";
      case "pending":
        return "#ffc107";
      case "cancelled":
        return "#dc3545";
      default:
        return "#6c757d";
    }
  };

  if (loading) {
    return (
      <div className="orders-container">
        <h1>Your Orders</h1>
        <p>Loading orders...</p>
      </div>
    );
  }

  return (
    <div className="orders-container">
      <div className="orders-header">
        <h1>Your Orders</h1>
        <button 
          className="back-to-home-btn"
          onClick={() => navigate("/")}
        >
          Continue Shopping
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="no-orders">
          <p>You haven't placed any orders yet.</p>
          <button 
            className="shop-now-btn"
            onClick={() => navigate("/")}
          >
            Shop Now
          </button>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div className="order-card" key={order._id}>
              <div className="order-header">
                <div className="order-info">
                  <h3>Order #{order._id.slice(-8).toUpperCase()}</h3>
                  <p className="order-date">Placed on {formatDate(order.createdAt)}</p>
                </div>
                <div className="order-status">
                  <span 
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(order.status) }}
                  >
                    {order.status?.toUpperCase() || "PENDING"}
                  </span>
                </div>
              </div>

              <div className="order-items">
                <h4>Items ({order.items?.length || 0})</h4>
                {order.items && order.items.length > 0 ? (
                  order.items.map((item, index) => (
                    <div className="order-item" key={index}>
                      {item.productId && item.productId.thumbnail ? (
                        <img
                          src={item.productId.thumbnail}
                          alt={item.productId.name || "Product"}
                          className="order-item-img"
                        />
                      ) : (
                        <div className="order-item-placeholder">No Image</div>
                      )}
                      <div className="order-item-details">
                        <h5>{item.productId?.name || "Product Unavailable"}</h5>
                        <p>Quantity: {item.quantity}</p>
                        <p>Price: ₹{item.price || 0} each</p>
                      </div>
                      <div className="order-item-total">
                        ₹{(item.price || 0) * (item.quantity || 1)}
                      </div>
                    </div>
                  ))
                ) : (
                  <p>No items found</p>
                )}
              </div>

              {order.shippingAddress && (
                <div className="order-shipping">
                  <h4>Shipping Address</h4>
                  <p>
                    {order.shippingAddress.fullName}<br />
                    {order.shippingAddress.address}<br />
                    {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}<br />
                    {order.shippingAddress.country}
                  </p>
                </div>
              )}

              <div className="order-summary">
                <div className="summary-row">
                  <span>Subtotal:</span>
                  <span>₹{order.subtotal || 0}</span>
                </div>
                <div className="summary-row">
                  <span>Shipping:</span>
                  <span>₹{order.shippingCost || 50}</span>
                </div>
                <div className="summary-row total-row">
                  <span>Total Amount:</span>
                  <span>₹{order.totalAmount || 0}</span>
                </div>
                <div className="summary-row">
                  <span>Payment Method:</span>
                  <span>{order.paymentMethod === "card" ? "Credit/Debit Card" : "Cash on Delivery"}</span>
                </div>
                {order.paymentInfo?.cardLast4 && (
                  <div className="summary-row">
                    <span>Card:</span>
                    <span>**** **** **** {order.paymentInfo.cardLast4}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Orders;
