
import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "./AddProduct.css";

const initialProduct = {
  name: "",
  brand: "",
  description: "",
  price: "",
  category: "",
  stockQuantity: "",
  releaseDate: "",
  productAvailable: false,
};

const AddProduct = () => {
  const [product, setProduct] = useState(initialProduct);

  const baseUrl = import.meta.env.VITE_BASE_URL;

  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const navigate = useNavigate();

  // Clean up preview URL
  useEffect(() => {
    return () => {
      if (imagePreview?.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  // Handle form inputs
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;

    const fieldValue = type === "checkbox" ? checked : value;

    setProduct((prev) => ({
      ...prev,
      [name]: fieldValue,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: null,
      }));
    }
  };

  // Handle image selection
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const validTypes = ["image/jpeg", "image/png"];

    if (!validTypes.includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        image: "Please select a valid JPG or PNG image.",
      }));

      setImage(null);
      setImagePreview(null);
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        image: "Image size should be less than 5MB.",
      }));

      setImage(null);
      setImagePreview(null);
      e.target.value = "";
      return;
    }

    setImage(file);

    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);

    setErrors((prev) => ({
      ...prev,
      image: null,
    }));
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};

    if (!product.name.trim()) {
      newErrors.name = "Product name is required.";
    }

    if (!product.brand.trim()) {
      newErrors.brand = "Brand is required.";
    }

    if (!product.description.trim()) {
      newErrors.description = "Description is required.";
    }

    if (
      product.price === "" ||
      !Number.isFinite(Number(product.price)) ||
      Number(product.price) <= 0
    ) {
      newErrors.price = "Price must be greater than zero.";
    }

    if (!product.category) {
      newErrors.category = "Please select a category.";
    }

    if (
      product.stockQuantity === "" ||
      !Number.isInteger(Number(product.stockQuantity)) ||
      Number(product.stockQuantity) < 0
    ) {
      newErrors.stockQuantity = "Enter a valid stock quantity.";
    }

    if (!product.releaseDate) {
      newErrors.releaseDate = "Release date is required.";
    }

    if (!image) {
      newErrors.image = "Product image is required.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Submit product
  const submitHandler = async (event) => {
    event.preventDefault();

    if (loading) return;

    if (!validateForm()) return;

    setLoading(true);

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        toast.error("Please login first.");
        navigate("/login");
        return;
      }

      const formData = new FormData();

      formData.append("imageFile", image);

      formData.append(
        "product",
        new Blob(
          [
            JSON.stringify({
              ...product,
              price: Number(product.price),
              stockQuantity: Number(product.stockQuantity),
            }),
          ],
          {
            type: "application/json",
          }
        )
      );

      const response = await axios.post(
        `${baseUrl}/api/product`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("Product added:", response.data);

      toast.success("Product added successfully!");

      setProduct(initialProduct);
      setImage(null);
      setImagePreview(null);
      setErrors({});

      navigate("/");
    } catch (error) {
      console.error("ADD PRODUCT ERROR:", error);

      if (error.response) {
        if (error.response.status === 401) {
          toast.error("Session expired. Please login again.");
          navigate("/login");
        } else if (error.response.status === 403) {
          toast.error("Access denied. Admin login required.");
        } else {
          toast.error(
            error.response.data?.message || "Error adding product."
          );
        }
      } else {
        toast.error("Server connection failed.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="add-product-page">

      {/* Page heading */}
      <div className="add-product-heading">

        <div>
          <span className="add-product-eyebrow">
            PRODUCT MANAGEMENT
          </span>

          <h2>Add New Product</h2>

          <p>
            Enter product details to add a new item to your store.
          </p>
        </div>

        <button
          type="button"
          className="add-product-back"
          onClick={() => navigate("/")}
        >
          <i className="bi bi-arrow-left"></i>
          Back to Home
        </button>

      </div>

      {/* Form card */}
      <div className="add-product-card">

        <div className="add-product-card-heading">
          <div className="add-product-heading-icon">
            <i className="bi bi-box-seam"></i>
          </div>

          <div>
            <h5>Product Information</h5>
            <p>Fill in the details below</p>
          </div>
        </div>

        <form onSubmit={submitHandler} noValidate>

          {/* Name and Brand */}
          <div className="add-product-grid">

            <div className="add-product-field">
              <label htmlFor="name">
                Product Name <span>*</span>
              </label>

              <input
                type="text"
                id="name"
                name="name"
                placeholder="Enter product name"
                value={product.name}
                onChange={handleInputChange}
              />

              {errors.name && (
                <small className="add-product-error">
                  {errors.name}
                </small>
              )}
            </div>

            <div className="add-product-field">
              <label htmlFor="brand">
                Brand <span>*</span>
              </label>

              <input
                type="text"
                id="brand"
                name="brand"
                placeholder="Enter brand name"
                value={product.brand}
                onChange={handleInputChange}
              />

              {errors.brand && (
                <small className="add-product-error">
                  {errors.brand}
                </small>
              )}
            </div>

          </div>

          {/* Description */}
          <div className="add-product-field add-product-full-field">
            <label htmlFor="description">
              Product Description <span>*</span>
            </label>

            <textarea
              id="description"
              name="description"
              rows="4"
              placeholder="Write a description for your product..."
              value={product.description}
              onChange={handleInputChange}
            />

            {errors.description && (
              <small className="add-product-error">
                {errors.description}
              </small>
            )}
          </div>

          {/* Price, category, stock */}
          <div className="add-product-grid add-product-three-columns">

            <div className="add-product-field">
              <label htmlFor="price">
                Price (₹) <span>*</span>
              </label>

              <input
                type="number"
                id="price"
                name="price"
                min="0.01"
                step="0.01"
                placeholder="Enter price"
                value={product.price}
                onChange={handleInputChange}
              />

              {errors.price && (
                <small className="add-product-error">
                  {errors.price}
                </small>
              )}
            </div>

            <div className="add-product-field">
              <label htmlFor="category">
                Category <span>*</span>
              </label>

              <select
                id="category"
                name="category"
                value={product.category}
                onChange={handleInputChange}
              >
                <option value="">Select category</option>
                <option value="Laptop">Laptop</option>
                <option value="Headphone">Headphone</option>
                <option value="Mobile">Mobile</option>
                <option value="Electronics">Electronics</option>
                <option value="Toys">Toys</option>
                <option value="Fashion">Fashion</option>
              </select>

              {errors.category && (
                <small className="add-product-error">
                  {errors.category}
                </small>
              )}
            </div>

            <div className="add-product-field">
              <label htmlFor="stockQuantity">
                Stock Quantity <span>*</span>
              </label>

              <input
                type="number"
                id="stockQuantity"
                name="stockQuantity"
                min="0"
                step="1"
                placeholder="Enter stock"
                value={product.stockQuantity}
                onChange={handleInputChange}
              />

              {errors.stockQuantity && (
                <small className="add-product-error">
                  {errors.stockQuantity}
                </small>
              )}
            </div>

          </div>

          {/* Date and image */}
          <div className="add-product-grid add-product-media-grid">

            <div className="add-product-field">
              <label htmlFor="releaseDate">
                Release Date <span>*</span>
              </label>

              <input
                type="date"
                id="releaseDate"
                name="releaseDate"
                value={product.releaseDate}
                onChange={handleInputChange}
              />

              {errors.releaseDate && (
                <small className="add-product-error">
                  {errors.releaseDate}
                </small>
              )}
            </div>

            <div className="add-product-field">
              <label>Product Image <span>*</span></label>

              <div className="add-product-image-upload">

                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Product preview"
                    className="add-product-image-preview"
                  />
                ) : (
                  <div className="add-product-image-placeholder">
                    <i className="bi bi-cloud-arrow-up"></i>
                    <strong>Upload product image</strong>
                    <small>JPG or PNG, maximum 5MB</small>
                  </div>
                )}

                <label
                  htmlFor="productImage"
                  className="add-product-file-label"
                >
                  <i className="bi bi-upload"></i>
                  Choose Image
                </label>

                <input
                  type="file"
                  id="productImage"
                  accept="image/jpeg,image/png"
                  onChange={handleImageChange}
                  className="add-product-file-input"
                />

                {image && (
                  <small className="add-product-file-name">
                    {image.name}
                  </small>
                )}

              </div>

              {errors.image && (
                <small className="add-product-error">
                  {errors.image}
                </small>
              )}
            </div>

          </div>

          {/* Availability */}
          <div className="add-product-availability">

            <label className="add-product-checkbox-label">

              <input
                type="checkbox"
                name="productAvailable"
                checked={product.productAvailable}
                onChange={handleInputChange}
              />

              <span className="add-product-custom-checkbox">
                <i className="bi bi-check"></i>
              </span>

              <span>
                <strong>Product Available</strong>
                <small>
                  Make this product available to customers.
                </small>
              </span>

            </label>

          </div>

          {/* Actions */}
          <div className="add-product-actions">

            <button
              type="submit"
              className="add-product-submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2"></span>
                  Adding Product...
                </>
              ) : (
                <>
                  <i className="bi bi-plus-circle"></i>
                  Add Product
                </>
              )}
            </button>

            <button
              type="button"
              className="add-product-cancel"
              onClick={() => navigate("/")}
              disabled={loading}
            >
              Cancel
            </button>

          </div>

        </form>
      </div>
    </main>
  );
};

export default AddProduct;
