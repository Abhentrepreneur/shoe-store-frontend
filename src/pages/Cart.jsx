import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useToast } from "../context/ToastContext";
import "./Cart.css";


function Cart() {
  const [cart, setCart] = useState(null);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const userId = localStorage.getItem("userId");

  useEffect(() => {
    if (!userId) {
      navigate("/login");
      return;
    }

    const fetchCart = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/cart/${userId}`);
        console.log("Cart data:", res.data); // Debug log
        
        // Handle both null response and empty items array
        if (res.data && res.data.items && Array.isArray(res.data.items) && res.data.items.length > 0) {
          // Filter out items with null productId
          const validItems = res.data.items.filter(item => item.productId && item.productId._id);
          if (validItems.length > 0) {
            setCart({ ...res.data, items: validItems });
          } else {
            setCart({ items: [] });
          }
        } else {
          // Set cart with empty items array if no cart exists
          setCart({ items: [] });
        }
      } catch (err) {
        console.error("Error fetching cart:", err);
        // Set empty cart on error
        setCart({ items: [] });
      }
    };

    fetchCart();
  }, [userId, navigate]);

  const removeItem = async (productId) => {
    try {
      await axios.delete("http://localhost:5000/api/cart/remove", {
        data: { userId, productId }
      });

      setCart({
        ...cart,
        items: cart.items.filter(i => i.productId._id !== productId)
      });
      
      showToast("Item removed from cart", "success");
    } catch (err) {
      showToast("Error removing item from cart", "error");
    }
  };

  const calculateTotal = () => {
    if (!cart || !cart.items) return 0;
    return cart.items.reduce((total, item) => {
      return total + (item.productId.price * item.quantity);
    }, 0);
  };

  return (
    <div className="cart-container">
      <h1>Your Cart</h1>

      {!cart || !cart.items || cart.items.length === 0 ? (
        <div>
          <p>Your cart is empty.</p>
          <button 
            className="back-btn" 
            onClick={() => navigate("/")}
            style={{ marginTop: "20px", padding: "10px 20px", background: "#000", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" }}
          >
            Continue Shopping
          </button>
        </div>
      ) : (
        <div>
          {cart.items.map((item) => {
            // Safety check for productId
            if (!item.productId || !item.productId._id) {
              return null;
            }
            
            return (
              <div className="cart-item" key={item.productId._id}>
                <img
                  src={item.productId.thumbnail || "https://via.placeholder.com/100"}
                  alt={item.productId.name || "Product"}
                  className="cart-img"
                />
                <div className="cart-details">
                  <h3>{item.productId.name || "Unknown Product"}</h3>
                  <p>₹{item.productId.price || 0}</p>
                  <p>Quantity: {item.quantity || 1}</p>
                  <p className="item-total">Total: ₹{(item.productId.price || 0) * (item.quantity || 1)}</p>
                </div>
                <button
                  className="remove-btn"
                  onClick={() => removeItem(item.productId._id)}
                >
                  Remove
                </button>
              </div>
            );
          })}
          <div className="cart-summary">
            <div className="cart-total">
              <h3>Total: ₹{calculateTotal()}</h3>
            </div>
            <button
              className="checkout-btn"
              onClick={() => navigate("/checkout")}
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Cart;
