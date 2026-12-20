
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../Ecommerce.css";

const Navbar = () => {
  const navigate = useNavigate();

  const [keyword, setKeyword] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const baseUrl = "http://localhost:8080";

  const checkUser = () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setIsLoggedIn(false);
      setIsAdmin(false);
      return;
    }

    try {
      const base64 = token.split(".")[1]
        .replace(/-/g, "+")
        .replace(/_/g, "/");

      const payload = JSON.parse(
        atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="))
      );

      if (payload.exp && payload.exp * 1000 < Date.now()) {
        localStorage.removeItem("token");
        setIsLoggedIn(false);
        setIsAdmin(false);
        return;
      }

      setIsLoggedIn(true);
      setIsAdmin(
        payload.role === "ROLE_ADMIN" ||
        payload.role === "ADMIN" ||
        payload.authorities?.includes("ROLE_ADMIN")
      );
    } catch {
      setIsLoggedIn(false);
      setIsAdmin(false);
    }
  };

  useEffect(() => {
    checkUser();

    window.addEventListener("loginSuccess", checkUser);
    window.addEventListener("logoutSuccess", checkUser);

    return () => {
      window.removeEventListener("loginSuccess", checkUser);
      window.removeEventListener("logoutSuccess", checkUser);
    };
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();

    if (!keyword.trim()) return;

    try {
      const response = await axios.get(
        `${baseUrl}/api/products/search`,
        { params: { keyword: keyword.trim() } }
      );

      navigate("/search-results", {
        state: { searchData: response.data }
      });
    } catch (error) {
      console.error("Search error:", error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.dispatchEvent(new Event("logoutSuccess"));
    navigate("/login");
  };

  return (
    <header className="shop-header">
      <nav className="shop-navbar">
        <div className="shop-brand" onClick={() => navigate("/")}>
          <i className="bi bi-bag-check me-2"></i>
          AapliSHOP
        </div>

        <div className="shop-nav-links">
          <span onClick={() => navigate("/")}>Home</span>

          {!isAdmin && (
            <span onClick={() => navigate("/cart")}>Cart</span>
          )}

          {isAdmin && (
            <>
              <span onClick={() => navigate("/add-product")}>
                Add Product
              </span>
              <span onClick={() => navigate("/orders")}>
                Orders
              </span>
            </>
          )}

          {isLoggedIn ? (
            <span onClick={handleLogout}>Logout</span>
          ) : (
            <span onClick={() => navigate("/login")}>Login</span>
          )}
        </div>
      </nav>

      <div className="shop-search-section">
        <form className="shop-search-form" onSubmit={handleSearch}>
          <i className="bi bi-search search-leading-icon"></i>

          <input
            type="text"
            placeholder="Search for a product..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />

          <button type="submit" aria-label="Search">
            <i className="bi bi-arrow-right"></i>
          </button>
        </form>
      </div>
    </header>
  );
};

export default Navbar;
