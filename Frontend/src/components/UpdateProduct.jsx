
import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import "./UpdateProduct.css";

const UpdateProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState({});
  const [existingImage, setExistingImage] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const [updateProduct, setUpdateProduct] = useState({
    id: null,
    name: "",
    description: "",
    brand: "",
    price: "",
    category: "",
    releaseDate: "",
    productAvailable: false,
    stockQuantity: "",
  });

  const baseUrl = import.meta.env.VITE_BASE_URL;

  // Fetch existing product and image
  useEffect(() => {
    let objectUrl = "";

    const fetchProduct = async () => {
      try {
        setFetching(true);

        const response = await axios.get(
          `${baseUrl}/api/product/${id}`
        );

        const productData = response.data;

        setProduct(productData);

        setUpdateProduct({
          ...productData,
          price: productData.price ?? "",
          stockQuantity: productData.stockQuantity ?? "",
          productAvailable: !!productData.productAvailable,
        });

        // Fetch existing product image
        const responseImage = await axios.get(
          `${baseUrl}/api/product/${id}/image`,
          { responseType: "blob" }
        );

        const imageFile = new File(
          [responseImage.data],
          productData.imageName || "product-image.jpg",
          {
            type: responseImage.data.type || "image/jpeg",
          }
        );

        setExistingImage(imageFile);

        objectUrl = URL.createObjectURL(responseImage.data);
        setImagePreview(objectUrl);

      } catch (error) {
        console.error("Error fetching product:", error);
        toast.error("Unable to fetch product details");
      } finally {
        setFetching(false);
      }
    };

    fetchProduct();

    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [id, baseUrl]);

  // Handle text and select input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setUpdateProduct((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle image selection
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png"].includes(file.type)) {
      toast.error("Please select a JPG or PNG image");
      e.target.value = "";
      return;
    }

    setSelectedImage(file);

    const newPreview = URL.createObjectURL(file);
    setImagePreview((previousPreview) => {
      if (previousPreview) {
        URL.revokeObjectURL(previousPreview);
      }

      return newPreview;
    });
  };

  // Update product
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    const imageToUpload = selectedImage || existingImage;

    if (!imageToUpload) {
      toast.error("Product image is not available");
      return;
    }

    setLoading(true);

    try {
      const updatedProduct = new FormData();

      // Keep existing image or send newly selected image
      updatedProduct.append("imageFile", imageToUpload);

      // Send product details as JSON
      updatedProduct.append(
        "product",
        new Blob(
          [
            JSON.stringify({
              ...updateProduct,
              id: Number(id),
              price: Number(updateProduct.price),
              stockQuantity: Number(updateProduct.stockQuantity),
              productAvailable: !!updateProduct.productAvailable,
            }),
          ],
          { type: "application/json" }
        )
      );

      const token = localStorage.getItem("token");

      const response = await axios.put(
        `${baseUrl}/api/product/${id}`,
        updatedProduct,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("Product updated successfully:", response.data);

      toast.success("Product updated successfully!");

      navigate("/");
    } catch (error) {
      console.error(
        "Error updating product:",
        error.response?.data || error
      );

      toast.error(
        error.response?.data?.message ||
        "Failed to update product. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Loading screen
  if (fetching) {
    return (
      <div className="update-loading">
        <div
          className="spinner-border"
          style={{ color: "#198754" }}
          role="status"
        >
          <span className="visually-hidden">Loading...</span>
        </div>
        <p>Loading product details...</p>
      </div>
    );
  }

  if (!product.id) {
    return (
      <div className="update-error">
        <i className="bi bi-exclamation-circle"></i>
        <h4>Product not found</h4>
        <button
          className="update-secondary-button"
          onClick={() => navigate("/")}
        >
          Back to Home
        </button>
      </div>
    );
  }

  return (
    <main className="update-page">

      {/* Page heading */}
      <div className="update-page-heading">
        <div>
          <span className="update-eyebrow">
            PRODUCT MANAGEMENT
          </span>

          <h2>Update Product</h2>

          <p>
            Edit your product information and save your changes.
          </p>
        </div>

        <button
          type="button"
          className="update-back-button"
          onClick={() => navigate("/")}
        >
          <i className="bi bi-arrow-left"></i>
          Back to Home
        </button>
      </div>

      {/* Main form card */}
      <div className="update-card">

        <div className="update-card-heading">
          <div className="update-heading-icon">
            <i className="bi bi-pencil-square"></i>
          </div>

          <div>
            <h5>Product Information</h5>
            <p>Update the details below</p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>

          {/* Name and Brand */}
          <div className="update-form-grid">

            <div className="update-field">
              <label htmlFor="name">
                Product Name <span>*</span>
              </label>

              <input
                type="text"
                id="name"
                name="name"
                value={updateProduct.name || ""}
                onChange={handleChange}
                placeholder="Enter product name"
                required
              />
            </div>

            <div className="update-field">
              <label htmlFor="brand">
                Brand <span>*</span>
              </label>

              <input
                type="text"
                id="brand"
                name="brand"
                value={updateProduct.brand || ""}
                onChange={handleChange}
                placeholder="Enter brand name"
                required
              />
            </div>

          </div>

          {/* Description */}
          <div className="update-field update-full-field">
            <label htmlFor="description">
              Product Description <span>*</span>
            </label>

            <textarea
              id="description"
              name="description"
              rows="4"
              value={updateProduct.description || ""}
              onChange={handleChange}
              placeholder="Write a description for your product..."
              required
            />
          </div>

          {/* Price, Category, Stock */}
          <div className="update-form-grid update-three-columns">

            <div className="update-field">
              <label htmlFor="price">
                Price (₹) <span>*</span>
              </label>

              <input
                type="number"
                id="price"
                name="price"
                value={updateProduct.price}
                onChange={handleChange}
                min="0.01"
                step="0.01"
                placeholder="Enter price"
                required
              />
            </div>

            <div className="update-field">
              <label htmlFor="category">
                Category <span>*</span>
              </label>

              <select
                id="category"
                name="category"
                value={updateProduct.category || ""}
                onChange={handleChange}
                required
              >
                <option value="">Select category</option>
                <option value="Laptop">Laptop</option>
                <option value="Headphone">Headphone</option>
                <option value="Mobile">Mobile</option>
                <option value="Electronics">Electronics</option>
                <option value="Toys">Toys</option>
                <option value="Fashion">Fashion</option>
              </select>
            </div>

            <div className="update-field">
              <label htmlFor="stockQuantity">
                Stock Quantity <span>*</span>
              </label>

              <input
                type="number"
                id="stockQuantity"
                name="stockQuantity"
                value={updateProduct.stockQuantity}
                onChange={handleChange}
                min="0"
                placeholder="Enter stock"
                required
              />
            </div>

          </div>

          {/* Date and image */}
          <div className="update-form-grid update-media-grid">

            <div className="update-field">
              <label htmlFor="releaseDate">
                Release Date <span>*</span>
              </label>

              <input
                type="date"
                id="releaseDate"
                name="releaseDate"
                value={
                  updateProduct.releaseDate
                    ? updateProduct.releaseDate.slice(0, 10)
                    : ""
                }
                onChange={handleChange}
                required
              />
            </div>

            <div className="update-field">
              <label htmlFor="imageFile">
                Product Image
              </label>

              <div className="update-image-upload">

                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt={updateProduct.name || "Product preview"}
                    className="update-image-preview"
                  />
                ) : (
                  <div className="update-image-placeholder">
                    <i className="bi bi-image"></i>
                    <span>No image available</span>
                  </div>
                )}

                <label
                  htmlFor="imageFile"
                  className="update-file-label"
                >
                  <i className="bi bi-upload"></i>
                  Choose New Image
                </label>

                <input
                  type="file"
                  id="imageFile"
                  accept="image/png,image/jpeg"
                  onChange={handleImageChange}
                  className="update-file-input"
                />

                <small>
                  {selectedImage
                    ? selectedImage.name
                    : "Leave unchanged to keep the current image."}
                </small>

              </div>
            </div>

          </div>

          {/* Availability */}
          <div className="update-availability">
            <label className="update-checkbox-label">
              <input
                type="checkbox"
                name="productAvailable"
                checked={!!updateProduct.productAvailable}
                onChange={(e) =>
                  setUpdateProduct((prev) => ({
                    ...prev,
                    productAvailable: e.target.checked,
                  }))
                }
              />

              <span className="update-custom-checkbox">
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

          {/* Buttons */}
          <div className="update-actions">

            <button
              type="submit"
              className="update-primary-button"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2"></span>
                  Updating...
                </>
              ) : (
                <>
                  <i className="bi bi-check2-circle"></i>
                  Update Product
                </>
              )}
            </button>

            <button
              type="button"
              className="update-secondary-button"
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

export default UpdateProduct;
