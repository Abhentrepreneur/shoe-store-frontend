import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    const id = localStorage.getItem("userId");
    setUserId(id);
  }, [location]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isUserMenuOpen && !event.target.closest('.dropdown-container')) {
        setIsUserMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isUserMenuOpen]);

  const handleLogout = () => {
    localStorage.removeItem("userId");
    setUserId(null);
    setIsUserMenuOpen(false);
    setIsMobileMenuOpen(false);
    navigate("/login");
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Logo */}
        <div className="navbar-logo" onClick={() => navigate("/")}>
          <span className="logo-icon">👟</span>
          <span className="logo-text">ShoeStore</span>
        </div>

        {/* Desktop Navigation */}
        <div className="navbar-menu">
          <div 
            className={`nav-item ${isActive("/") ? "active" : ""}`}
            onClick={() => navigate("/")}
          >
            Home
          </div>

          {userId ? (
            <>
              <div 
                className={`nav-item ${isActive("/cart") ? "active" : ""}`}
                onClick={() => navigate("/cart")}
              >
                Cart
              </div>
              <div 
                className={`nav-item ${isActive("/orders") ? "active" : ""}`}
                onClick={() => navigate("/orders")}
              >
                Orders
              </div>
              
              {/* User Menu Dropdown */}
              <div className="nav-item dropdown-container">
                <div 
                  className="nav-item dropdown-trigger"
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                >
                  My Account
                  <span className="dropdown-arrow">▼</span>
                </div>
                {isUserMenuOpen && (
                  <div className="dropdown-menu">
                    <div className="dropdown-item" onClick={() => { navigate("/orders"); setIsUserMenuOpen(false); }}>
                      My Orders
                    </div>
                    <div className="dropdown-item" onClick={() => { navigate("/cart"); setIsUserMenuOpen(false); }}>
                      Shopping Cart
                    </div>
                    <div className="dropdown-divider"></div>
                    <div className="dropdown-item" onClick={handleLogout}>
                      Logout
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <div 
                className={`nav-item ${isActive("/login") ? "active" : ""}`}
                onClick={() => navigate("/login")}
              >
                Login
              </div>
              <div 
                className={`nav-item nav-item-signup ${isActive("/signup") ? "active" : ""}`}
                onClick={() => navigate("/signup")}
              >
                Sign Up
              </div>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="mobile-menu-toggle" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          <span className={`hamburger ${isMobileMenuOpen ? "open" : ""}`}>
            <span></span>
            <span></span>
            <span></span>
          </span>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="mobile-menu">
          <div 
            className={`mobile-nav-item ${isActive("/") ? "active" : ""}`}
            onClick={() => { navigate("/"); setIsMobileMenuOpen(false); }}
          >
            Home
          </div>

          {userId ? (
            <>
              <div 
                className={`mobile-nav-item ${isActive("/cart") ? "active" : ""}`}
                onClick={() => { navigate("/cart"); setIsMobileMenuOpen(false); }}
              >
                Cart
              </div>
              <div 
                className={`mobile-nav-item ${isActive("/orders") ? "active" : ""}`}
                onClick={() => { navigate("/orders"); setIsMobileMenuOpen(false); }}
              >
                Orders
              </div>
              <div className="mobile-nav-divider"></div>
              <div className="mobile-nav-item" onClick={handleLogout}>
                Logout
              </div>
            </>
          ) : (
            <>
              <div 
                className={`mobile-nav-item ${isActive("/login") ? "active" : ""}`}
                onClick={() => { navigate("/login"); setIsMobileMenuOpen(false); }}
              >
                Login
              </div>
              <div 
                className={`mobile-nav-item ${isActive("/signup") ? "active" : ""}`}
                onClick={() => { navigate("/signup"); setIsMobileMenuOpen(false); }}
              >
                Sign Up
              </div>
            </>
          )}
        </div>
      )}

      {/* Overlay for mobile menu */}
      {isMobileMenuOpen && (
        <div className="mobile-overlay" onClick={() => setIsMobileMenuOpen(false)}></div>
      )}
    </nav>
  );
}

export default Navbar;

