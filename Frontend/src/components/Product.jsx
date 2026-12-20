
import React, { useContext, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AppContext from "../Context/Context";
import axios from "../axios";
import { toast } from "react-toastify";
import unplugged from "../assets/unplugged.png";
import "../Ecommerce.css";

const Product = () => {
  const { id } = useParams();
  const { addToCart, removeFromCart, refreshData } = useContext(AppContext);

  const [product, setProduct] = useState(null);
  const [imageUrl, setImageUrl] = useState("");

  const navigate = useNavigate();
  const baseUrl = import.meta.env.VITE_BASE_URL;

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
    let objectUrl;

    const fetchProduct = async () => {
      try {
        const response = await axios.get(`${baseUrl}/api/product/${id}`);
        setProduct(response.data);

        try {
          const imageResponse = await axios.get(
            `${baseUrl}/api/product/${id}/image`,
            { responseType: "blob" }
          );

          objectUrl = URL.createObjectURL(imageResponse.data);
          setImageUrl(objectUrl);
        } catch {
          if (response.data.imageData) {
            setImageUrl(
              response.data.imageData.startsWith("data:")
                ? response.data.imageData
                : `data:image/jpeg;base64,${response.data.imageData}`
            );
          }
        }
      } catch (error) {
        console.error("Error fetching product:", error);
        toast.error("Unable to load product");
      }
    };

    fetchProduct();

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [id, baseUrl]);

  const deleteProduct = async () => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    try {
      await axios.delete(`${baseUrl}/api/product/${id}`);
      removeFromCart(product.id);
      toast.success("Product deleted successfully");
      refreshData();
      navigate("/");
    } catch (error) {
      console.error("Error deleting product:", error);
      toast.error("Unable to delete product");
    }
  };

  const handleAddToCart = () => {
    if (!localStorage.getItem("token")) {
      navigate("/login");
      return;
    }

    addToCart(product);
    toast.success("Product added to cart");
  };

  if (!product) {
    return (
      <div className="container shop-loading">
        <div className="spinner-border text-success" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <main className="shop-page">
      <div className="product-detail">
        <div className="product-detail-image">
          <img
            src={imageUrl || unplugged}
            alt={product.name}
            onError={(e) => {
              e.currentTarget.src = unplugged;
            }}
          />
        </div>

        <div className="product-detail-content">
          <span className="product-category">{product.category}</span>

          <p className="product-brand mt-3">{product.brand}</p>
          <h1>{product.name}</h1>

          <div className="detail-price">
            ₹{Number(product.price || 0).toLocaleString("en-IN")}
          </div>

          <div className="detail-divider"></div>

          <h6>Product description</h6>
          <p className="detail-description">
            {product.description || "No description available."}
          </p>

          <p className="stock-information">
            <i className="bi bi-box-seam me-2"></i>
            Stock available: <strong>{product.stockQuantity}</strong>
          </p>

          {!isAdmin && (
            <button
              className="shop-add-button detail-add-button"
              onClick={handleAddToCart}
              disabled={
                !product.productAvailable || product.stockQuantity <= 0
              }
            >
              <i className="bi bi-bag-plus me-2"></i>
              {product.productAvailable && product.stockQuantity > 0
                ? "Add to cart"
                : "Out of stock"}
            </button>
          )}

          {isAdmin && (
            <div className="d-flex gap-2 mt-4">
              <button
                className="shop-outline-button"
                onClick={() => navigate(`/product/update/${id}`)}
              >
                <i className="bi bi-pencil me-2"></i>Update
              </button>

              <button
                className="shop-delete-button"
                onClick={deleteProduct}
              >
                <i className="bi bi-trash me-2"></i>Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default Product;
