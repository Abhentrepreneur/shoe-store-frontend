import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useToast } from "../context/ToastContext";
import "./Home.css";

function Home() {
  const [shoes, setShoes] = useState([]);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const userId = localStorage.getItem("userId"); // get from login

  useEffect(() => {
    axios.get("http://localhost:5000/api/shoes")
      .then(res => setShoes(res.data))
      .catch(err => console.log(err));
  }, []);

  const addToCart = async (productId) => {
    if (!userId) {
      showToast("Please login to add items to cart", "warning");
      setTimeout(() => navigate("/login"), 1000);
      return;
    }

    try {
      const res = await axios.post("http://localhost:5000/api/cart/add", {
        userId,
        productId,
        quantity: 1,
      });

      showToast("Item added to cart successfully!", "success");
      console.log(res.data);
    } catch (err) {
      console.error("Error adding to cart:", err);
      showToast(err.response?.data?.error || "Error adding to cart", "error");
    }
  };

  return (
    <div className="home-container">
      <div className="home-header">
        <h1>Available Shoes</h1>
      </div>

      <div className="shoe-list">
        {shoes.length === 0 ? (
          <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: "40px", color: "#666" }}>
            <p>No shoes available at the moment.</p>
          </div>
        ) : (
          shoes.map((shoe) => (
            <div className="shoe-card" key={shoe._id}>
              <img 
                src={shoe.thumbnail || "https://via.placeholder.com/300x220?text=No+Image"} 
                alt={shoe.name} 
                className="shoe-img"
                onError={(e) => {
                  e.target.src = "https://via.placeholder.com/300x220?text=No+Image";
                }}
              />
              <h3>{shoe.name}</h3>
              <p className="shoe-price">₹{shoe.price?.toLocaleString() || "0"}</p>
              <p>Size: {shoe.size}</p>
              {shoe.stock !== undefined && (
                <p style={{ fontSize: "12px", color: shoe.stock > 0 ? "#28a745" : "#dc3545" }}>
                  {shoe.stock > 0 ? `In Stock (${shoe.stock})` : "Out of Stock"}
                </p>
              )}

              <button 
                className="add-btn" 
                onClick={() => addToCart(shoe._id)}
                disabled={shoe.stock !== undefined && shoe.stock === 0}
                style={shoe.stock !== undefined && shoe.stock === 0 ? { 
                  background: "#ccc", 
                  cursor: "not-allowed",
                  opacity: 0.6 
                } : {}}
              >
                {shoe.stock !== undefined && shoe.stock === 0 ? "Out of Stock" : "Add to Cart"}
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Home;
