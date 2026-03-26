// frontend/src/pages/Signup.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../context/ToastContext";
import api from "../utils/api";
import "./Signup.css";

function Signup() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  // Redirect if already logged in
  useEffect(() => {
    const userId = localStorage.getItem("userId");
    if (userId) {
      navigate("/");
    }
  }, [navigate]);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setForm((s) => ({ ...s, [e.target.name]: e.target.value }));
    setError("");
    setSuccess("");
  };

  const validate = () => {
    if (!form.name.trim()) return "Name is required";
    if (!form.email.trim()) return "Email is required";
    // simple email regex
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(form.email)) return "Invalid email";
    if (form.password.length < 6) return "Password must be at least 6 characters";
    if (form.password !== form.confirm) return "Passwords do not match";
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const v = validate();
    if (v) {
      setError(v);
      return;
    }

    setLoading(true);
    setError("");
    try {
      // backend route is /api/auth/register
      const payload = {
        name: form.name,
        email: form.email,
        password: form.password,
      };

      const res = await api.post("/api/auth/register", payload);

      // backend returns { msg: "...", user: newUser } or similar
      const successMsg = res.data.msg || "Registered successfully";
      setSuccess(successMsg);
      showToast(successMsg, "success");
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      const msg = err.response?.data?.msg || err.response?.data?.error || err.message;
      setError(msg || "Signup failed");
      showToast(msg || "Signup failed", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-container">
      <form onSubmit={handleSubmit} className="signup-card">
        <h2>Create your account</h2>
        <p>Fast signup — no nonsense.</p>

        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Phone number"
          className="signup-input"
          required
        />

        <input
          name="email"
          value={form.email}
          onChange={handleChange}
          placeholder="Email address"
          className="signup-input"
          type="email"
          required
        />

        <input
          name="password"
          value={form.password}
          onChange={handleChange}
          placeholder="Password (min 6 chars)"
          className="signup-input"
          type="password"
          required
        />

        <input
          name="confirm"
          value={form.confirm}
          onChange={handleChange}
          placeholder="Confirm password"
          className="signup-input"
          type="password"
          required
        />

        <button type="submit" className="signup-btn" disabled={loading}>
          {loading ? "Creating..." : "Create account"}
        </button>

        {error && <div className="alert-error">{error}</div>}
        {success && <div className="alert-success">{success}</div>}

        <div className="signup-links">
          Already have an account?{" "}
          <span className="signup-link" onClick={() => navigate("/login")}>
            Log in
          </span>
        </div>

        <span 
          className="browse-link"
          onClick={() => navigate("/")}
        >
          Continue browsing without signup
        </span>
      </form>
    </div>
  );
}

export default Signup;
