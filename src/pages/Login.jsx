import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useToast } from "../context/ToastContext";
import "./Login.css";

function Login() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Redirect if already logged in
  useEffect(() => {
    const userId = localStorage.getItem("userId");
    if (userId) {
      navigate("/");
    }
  }, [navigate]);

  const handleLogin = async () => {
    if (!email || !password) {
      showToast("Please enter email and password", "warning");
      return;
    }

    try {
      const res = await axios.post("http://localhost:5000/api/auth/login", {
        email,
        password,
      });
      localStorage.setItem("userId", res.data.user._id);

      showToast("Login successful! Welcome back!", "success");
      setTimeout(() => navigate("/"), 1000);
    } catch (err) {
      showToast(err.response?.data?.msg || err.response?.data?.error || "Login failed. Please check your credentials.", "error");
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h2>Login</h2>
        <p>Sign in to your account</p>

        <input 
          className="login-input"
          placeholder="Email" 
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          type="email"
        />
        <input 
          className="login-input"
          placeholder="Password" 
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          type="password"
        />
        <button 
          className="login-btn"
          onClick={handleLogin}
        >
          Login
        </button>

        <div className="login-links">
          Don't have an account?{" "}
          <span 
            className="login-link"
            onClick={() => navigate("/signup")}
          >
            Sign up
          </span>
        </div>

        <span 
          className="browse-link"
          onClick={() => navigate("/")}
        >
          Continue browsing without login
        </span>
      </div>
    </div>
  );
}

export default Login;
