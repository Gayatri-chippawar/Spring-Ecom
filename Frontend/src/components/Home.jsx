
import React, { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AppContext from "../Context/Context";
import unplugged from "../assets/unplugged.png";
import "../Ecommerce.css";

const Home = ({ selectedCategory }) => {
  const { data, isError, addToCart, refreshData } = useContext(AppContext);

  const [showToast, setShowToast] = useState(false);
  const [toastProduct, setToastProduct] = useState(null);
  const navigate = useNavigate();

  const checkAdmin = () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return false;

      const payload = JSON.parse(
        atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
      );

      if (payload.exp && payload.exp * 1000 < Date.now()) return false;

      return (
        payload.role === "ROLE_ADMIN" ||
        payload.role === "ADMIN" ||
        payload.authorities?.includes("ROLE_ADMIN")
      );
    } catch {
      return false;
    }
  };

  const isAdmin = checkAdmin();

  useEffect(() => {
    refreshData();
  }, []);

  useEffect(() => {
    if (!showToast) return;

    const timer = setTimeout(() => setShowToast(false), 2500);
    return () => clearTimeout(timer);
  }, [showToast]);

  const convertBase64ToDataURL = (value) => {
    if (!value) return unplugged;
    if (value.startsWith("data:") || value.startsWith("http")) return value;
    return `data:image/jpeg;base64,${value}`;
  };

  const handleAddToCart = (e, product) => {
    e.preventDefault();
    e.stopPropagation();

    if (!localStorage.getItem("token")) {
      navigate("/login");
      return;
    }

    addToCart(product);
    setToastProduct(product);
    setShowToast(true);
  };

  const filteredProducts = selectedCategory
    ? (data || []).filter((product) => product.category === selectedCategory)
    : (data || []);

  if (isError) {
    return (
      <div className="container py-5 text-center">
        <img src={unplugged} alt="Connection error" width="100" />
        <h4 className="mt-3">Something went wrong</h4>
        <p className="text-muted">Please try again later.</p>
      </div>
    );
  }

  return (
    <main className="shop-page">
      {showToast && toastProduct && (
        <div className="shop-toast">
          <div className="shop-toast-icon">
            <i className="bi bi-check-lg"></i>
          </div>
          <div>
            <strong>Added to cart</strong>
            <div className="small text-muted">{toastProduct.name}</div>
          </div>
          <button onClick={() => setShowToast(false)} aria-label="Close">
            <i className="bi bi-x"></i>
          </button>
        </div>
      )}

      <section className="shop-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">OUR COLLECTION</span>
            <h2>{selectedCategory || "Featured Products"}</h2>
            <p>Explore our latest products and find what you need.</p>
          </div>
          <span className="product-count">
            {filteredProducts.length} products
          </span>
        </div>

        <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-4">
          {filteredProducts.length === 0 ? (
            <div className="col-12">
              <div className="shop-empty">
                <i className="bi bi-box-seam"></i>
                <h5>No products available</h5>
                <p>Products will appear here when available.</p>
              </div>
            </div>
          ) : (
            filteredProducts.map((product) => (
              <div className="col" key={product.id}>
                <article className="shop-product-card">
                  <Link
                    to={`/product/${product.id}`}
                    className="shop-product-image"
                  >
                    <img
                      src={convertBase64ToDataURL(product.imageData)}
                      alt={product.name}
                      onError={(e) => {
                        e.currentTarget.src = unplugged;
                      }}
                    />
                    {!product.productAvailable && (
                      <span className="stock-label">Out of stock</span>
                    )}
                  </Link>

                  <div className="shop-product-info">
                    <span className="product-brand">{product.brand}</span>
                    <Link
                      to={`/product/${product.id}`}
                      className="product-name"
                    >
                      {product.name}
                    </Link>

                    <div className="product-price">
                      ₹{Number(product.price || 0).toLocaleString("en-IN")}
                    </div>

                    {!isAdmin && (
                      <button
                        className="shop-add-button"
                        onClick={(e) => handleAddToCart(e, product)}
                        disabled={
                          !product.productAvailable ||
                          product.stockQuantity <= 0
                        }
                      >
                        <i className="bi bi-bag-plus me-2"></i>
                        {product.productAvailable && product.stockQuantity > 0
                          ? "Add to cart"
                          : "Out of stock"}
                      </button>
                    )}
                  </div>
                </article>
              </div>
            ))
          )}
        </div>
      </section>
    </main>
  );
};

export default Home;
