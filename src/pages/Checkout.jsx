import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useToast } from "../context/ToastContext";
import "./Checkout.css";

function Checkout() {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(false);
  const [shippingInfo, setShippingInfo] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    country: "India"
  });
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [cardInfo, setCardInfo] = useState({
    cardNumber: "",
    cardName: "",
    expiryDate: "",
    cvv: ""
  });
  const [discountCode, setDiscountCode] = useState("");
  const [discountApplied, setDiscountApplied] = useState(false);

  const userId = localStorage.getItem("userId");
  const navigate = useNavigate();
  const { showToast } = useToast();

  useEffect(() => {
    if (!userId) {
      navigate("/login");
      return;
    }

    axios.get(`http://localhost:5000/api/cart/${userId}`)
      .then(res => setCart(res.data))
      .catch(err => console.log(err));
  }, [userId, navigate]);

  const calculateTotal = () => {
    if (!cart || !cart.items) return 0;
    return cart.items.reduce((total, item) => {
      return total + (item.productId.price * item.quantity);
    }, 0);
  };

  const calculateSubtotal = () => {
    return calculateTotal();
  };

  const calculateShipping = () => {
    return 50; // Fixed shipping cost
  };

  const calculateDiscount = () => {
    if (discountApplied) {
      return Math.round(calculateSubtotal() * 0.1);
    }
    return 0;
  };

  const calculateFinalTotal = () => {
    return calculateSubtotal() + calculateShipping() - calculateDiscount();
  };

  const handleShippingChange = (e) => {
    setShippingInfo({
      ...shippingInfo,
      [e.target.name]: e.target.value
    });
  };

  const handleCardChange = (e) => {
    let value = e.target.value;
    
    // Format card number with spaces
    if (e.target.name === "cardNumber") {
      value = value.replace(/\s/g, "").replace(/(.{4})/g, "$1 ").trim();
      if (value.length > 19) value = value.slice(0, 19);
    }
    
    // Format expiry date
    if (e.target.name === "expiryDate") {
      value = value.replace(/\D/g, "");
      if (value.length >= 2) {
        value = value.slice(0, 2) + "/" + value.slice(2, 4);
      }
      if (value.length > 5) value = value.slice(0, 5);
    }
    
    // Limit CVV to 3 digits
    if (e.target.name === "cvv") {
      value = value.replace(/\D/g, "").slice(0, 3);
    }
    
    setCardInfo({
      ...cardInfo,
      [e.target.name]: value
    });
  };

  const applyDiscount = () => {
    if (!discountCode.trim()) {
      showToast("Please enter a discount code", "warning");
      return;
    }

    if (discountCode.toLowerCase() === "save10" || discountCode.toLowerCase() === "welcome10") {
      setDiscountApplied(true);
      showToast("Discount code applied! 10% off your order.", "success");
    } else {
      showToast("Invalid discount code. Try 'save10' or 'welcome10'", "error");
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Validate shipping info
    if (!shippingInfo.fullName || !shippingInfo.email || !shippingInfo.phone || 
        !shippingInfo.address || !shippingInfo.city || !shippingInfo.zipCode) {
      showToast("Please fill in all shipping details", "warning");
      setLoading(false);
      return;
    }

    // Validate payment if card is selected
    if (paymentMethod === "card") {
      if (!cardInfo.cardNumber || !cardInfo.cardName || !cardInfo.expiryDate || !cardInfo.cvv) {
        showToast("Please fill in all payment details", "warning");
        setLoading(false);
        return;
      }
    }

    try {
      const response = await axios.post("http://localhost:5000/api/order/place", {
        userId,
        shippingAddress: shippingInfo,
        paymentMethod,
        cardInfo: paymentMethod === "card" ? cardInfo : null
      });

      showToast("Order placed successfully! Redirecting to orders...", "success");
      setTimeout(() => navigate("/orders"), 1500);
    } catch (err) {
      console.error(err);
      showToast(err.response?.data?.error || "Error placing order. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  if (!cart || cart.items.length === 0) {
    return (
      <div className="checkout-container">
        <h1>Checkout</h1>
        <p>Your cart is empty. Add items to proceed with checkout.</p>
        <button onClick={() => navigate("/")} className="back-btn">
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="checkout-container">
      <h1>Checkout</h1>

      <div className="checkout-content">
        <div className="checkout-left">
          {/* Shipping Information */}
          <div className="checkout-section">
            <h2>Shipping Information</h2>
            <form className="shipping-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Full Name *</label>
                  <input
                    type="text"
                    name="fullName"
                    value={shippingInfo.fullName}
                    onChange={handleShippingChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Email *</label>
                  <input
                    type="email"
                    name="email"
                    value={shippingInfo.email}
                    onChange={handleShippingChange}
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Phone Number *</label>
                  <input
                    type="tel"
                    name="phone"
                    value={shippingInfo.phone}
                    onChange={handleShippingChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Country</label>
                  <input
                    type="text"
                    name="country"
                    value={shippingInfo.country}
                    onChange={handleShippingChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Address *</label>
                <input
                  type="text"
                  name="address"
                  value={shippingInfo.address}
                  onChange={handleShippingChange}
                  placeholder="Street address"
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>City *</label>
                  <input
                    type="text"
                    name="city"
                    value={shippingInfo.city}
                    onChange={handleShippingChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>State</label>
                  <input
                    type="text"
                    name="state"
                    value={shippingInfo.state}
                    onChange={handleShippingChange}
                  />
                </div>
                <div className="form-group">
                  <label>ZIP Code *</label>
                  <input
                    type="text"
                    name="zipCode"
                    value={shippingInfo.zipCode}
                    onChange={handleShippingChange}
                    required
                  />
                </div>
              </div>
            </form>
          </div>

          {/* Payment Information */}
          <div className="checkout-section">
            <h2>Payment Method</h2>
            <div className="payment-methods">
              <label className="payment-option">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="card"
                  checked={paymentMethod === "card"}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                Credit/Debit Card
              </label>
              <label className="payment-option">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cod"
                  checked={paymentMethod === "cod"}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                Cash on Delivery
              </label>
            </div>

            {paymentMethod === "card" && (
              <div className="card-form">
                <div className="form-group">
                  <label>Card Number *</label>
                  <input
                    type="text"
                    name="cardNumber"
                    value={cardInfo.cardNumber}
                    onChange={handleCardChange}
                    placeholder="1234 5678 9012 3456"
                    maxLength="19"
                  />
                </div>
                <div className="form-group">
                  <label>Cardholder Name *</label>
                  <input
                    type="text"
                    name="cardName"
                    value={cardInfo.cardName}
                    onChange={handleCardChange}
                    placeholder="John Doe"
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Expiry Date *</label>
                    <input
                      type="text"
                      name="expiryDate"
                      value={cardInfo.expiryDate}
                      onChange={handleCardChange}
                      placeholder="MM/YY"
                      maxLength="5"
                    />
                  </div>
                  <div className="form-group">
                    <label>CVV *</label>
                    <input
                      type="text"
                      name="cvv"
                      value={cardInfo.cvv}
                      onChange={handleCardChange}
                      placeholder="123"
                      maxLength="3"
                    />
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === "cod" && (
              <div className="cod-info">
                <p>You will pay cash when your order is delivered.</p>
              </div>
            )}
          </div>
        </div>

        {/* Order Summary */}
        <div className="checkout-right">
          <div className="order-summary">
            <h2>Order Summary</h2>
            
            <div className="order-items">
              {cart.items.map((item) => (
                <div className="order-item" key={item.productId._id}>
                  <img
                    src={item.productId.thumbnail}
                    alt={item.productId.name}
                    className="order-item-img"
                  />
                  <div className="order-item-details">
                    <h4>{item.productId.name}</h4>
                    <p>Qty: {item.quantity}</p>
                    <p className="order-item-price">
                      ₹{item.productId.price * item.quantity}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="order-totals">
              <div className="total-row">
                <span>Subtotal</span>
                <span>₹{calculateSubtotal()}</span>
              </div>
              <div className="total-row">
                <span>Shipping</span>
                <span>₹{calculateShipping()}</span>
              </div>
              {discountApplied && (
                <div className="total-row discount-row">
                  <span>Discount (10%)</span>
                  <span>-₹{calculateDiscount()}</span>
                </div>
              )}
              <div className="total-row total-final">
                <span>Total</span>
                <span>₹{calculateFinalTotal()}</span>
              </div>
            </div>

            <div className="discount-section">
              <input
                type="text"
                placeholder="Enter discount code"
                value={discountCode}
                onChange={(e) => setDiscountCode(e.target.value)}
                className="discount-input"
                disabled={discountApplied}
              />
              <button
                className="apply-discount-btn"
                onClick={applyDiscount}
                disabled={discountApplied || !discountCode}
              >
                {discountApplied ? "Applied" : "Apply"}
              </button>
            </div>

            <button
              className="place-order-btn"
              onClick={handlePlaceOrder}
              disabled={loading}
            >
              {loading ? "Placing Order..." : "Place Order"}
            </button>

            <button
              className="back-to-cart-btn"
              onClick={() => navigate("/cart")}
            >
              Back to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;

