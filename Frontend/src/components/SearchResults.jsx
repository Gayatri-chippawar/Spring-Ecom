
import React, { useEffect, useState, useContext } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import axios from "../axios";
import AppContext from "../Context/Context";
import unplugged from "../assets/unplugged.png";
import "../Ecommerce.css";

const SearchResults = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { addToCart } = useContext(AppContext);

  const [searchData, setSearchData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [imageUrls, setImageUrls] = useState({});

  const baseUrl = import.meta.env.VITE_BASE_URL;

  const checkAdmin = () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return false;

      const parts = token.split(".");
      if (parts.length !== 3) return false;

      const base64 = parts[1]
        .replace(/-/g, "+")
        .replace(/_/g, "/");

      const payload = JSON.parse(
        atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="))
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
    const results = location.state?.searchData;

    if (Array.isArray(results)) {
      setSearchData(results);
      setLoading(false);
    } else {
      navigate("/");
    }
  }, [location.state, navigate]);

  useEffect(() => {
    if (!searchData.length) return;

    let objectUrls = [];

    const fetchImages = async () => {
      const imageMap = {};

      await Promise.all(
        searchData.map(async (product) => {
          try {
            const response = await axios.get(
              `${baseUrl}/api/product/${product.id}/image`,
              { responseType: "blob" }
            );

            const objectUrl = URL.createObjectURL(response.data);
            objectUrls.push(objectUrl);
            imageMap[product.id] = objectUrl;
          } catch (error) {
            const image = product.imageData || product.productImage;

            imageMap[product.id] = image
              ? image.startsWith("data:") || image.startsWith("http")
                ? image
                : `data:image/jpeg;base64,${image}`
              : unplugged;
          }
        })
      );

      setImageUrls(imageMap);
    };

    fetchImages();

    return () => {
      objectUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [searchData, baseUrl]);

  const handleAddToCart = (product) => {
    if (!localStorage.getItem("token")) {
      navigate("/login");
      return;
    }

    if (checkAdmin()) return;

    addToCart(product);
    toast.success(`${product.name} added to cart!`);
  };

  if (loading) {
    return (
      <div className="shop-loading">
        <div className="spinner-border text-success" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <main className="shop-page">
      <section className="shop-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">PRODUCT DISCOVERY</span>
            <h2>Search results</h2>
            <p>{searchData.length} product(s) found</p>
          </div>
          <button className="shop-outline-button" onClick={() => navigate("/")}>
            <i className="bi bi-arrow-left me-2"></i>Back to shop
          </button>
        </div>

        {searchData.length === 0 ? (
          <div className="shop-empty">
            <i className="bi bi-search"></i>
            <h5>No products found</h5>
            <p>Try searching with a different product name.</p>
          </div>
        ) : (
          <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-4">
            {searchData.map((product) => (
              <div className="col" key={product.id}>
                <article className="shop-product-card">
                  <button
                    className="shop-product-image image-button"
                    onClick={() => navigate(`/product/${product.id}`)}
                  >
                    <img
                      src={imageUrls[product.id] || unplugged}
                      alt={product.name}
                      onError={(e) => {
                        e.currentTarget.src = unplugged;
                      }}
                    />
                    {!product.productAvailable && (
                      <span className="stock-label">Out of stock</span>
                    )}
                  </button>

                  <div className="shop-product-info">
                    <span className="product-brand">
                      {product.brand} · {product.category}
                    </span>

                    <button
                      className="product-name product-name-button"
                      onClick={() => navigate(`/product/${product.id}`)}
                    >
                      {product.name}
                    </button>

                    <p className="search-product-description">
                      {product.description
                        ? product.description.length > 85
                          ? `${product.description.substring(0, 85)}...`
                          : product.description
                        : "No description available"}
                    </p>

                    <div className="product-price">
                      ₹{Number(product.price || 0).toLocaleString("en-IN")}
                    </div>

                    {!isAdmin && (
                      <button
                        className="shop-add-button"
                        onClick={() => handleAddToCart(product)}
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
            ))}
          </div>
        )}
      </section>
    </main>
  );
};

export default SearchResults;
