
import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import "./BulkAddProduct.css";

const BulkAddProduct = () => {
    const [jsonFile, setJsonFile] = useState(null);
    const [images, setImages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [products, setProducts] = useState([]);

    const baseUrl = import.meta.env.VITE_BASE_URL;

    const handleJsonChange = async (e) => {
        const file = e.target.files[0];

        if (!file) return;

        try {
            const text = await file.text();
            const data = JSON.parse(text);

            if (!Array.isArray(data) || data.length === 0) {
                throw new Error("JSON must contain a non-empty product array.");
            }

            setJsonFile(file);
            setProducts(data);
            toast.success(`${data.length} products loaded successfully`);
        } catch (error) {
            setJsonFile(null);
            setProducts([]);
            toast.error("Invalid product JSON file");
        }
    };

    const handleImageChange = (e) => {
        setImages(Array.from(e.target.files));
    };

    const handleUpload = async () => {
        if (!jsonFile || products.length === 0) {
            toast.error("Please select a valid product.json file");
            return;
        }

        if (images.length !== products.length) {
            toast.error("Select exactly one image for each product");
            return;
        }

        const imageNames = new Set(images.map(image => image.name));

        for (const product of products) {
            if (!product.imageName || !imageNames.has(product.imageName)) {
                toast.error(`Image missing: ${product.imageName || product.name}`);
                return;
            }
        }

        const token = localStorage.getItem("token");

        if (!token) {
            toast.error("Please login as admin");
            return;
        }

        const formData = new FormData();

        formData.append(
            "products",
            new Blob([JSON.stringify(products)], {
                type: "application/json"
            })
        );

        images.forEach(image => {
            formData.append("images", image);
        });

        try {
            setLoading(true);

            const response = await axios.post(
                `${baseUrl}/api/products/bulk`,
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            toast.success(
                `${response.data.length} products uploaded successfully!`
            );

            setJsonFile(null);
            setImages([]);
            setProducts([]);

        } catch (error) {
            console.error(error);
            toast.error(
                error.response?.data?.message ||
                "Bulk upload failed. Check backend logs."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bulk-upload-page">
            <div className="bulk-upload-card">
                <h2>Bulk Product Upload</h2>
                <p>Upload multiple products and their images together.</p>

                <div className="upload-field">
                    <label>Select Product JSON</label>
                    <input
                        type="file"
                        accept=".json,application/json"
                        onChange={handleJsonChange}
                    />
                    {jsonFile && <small>{jsonFile.name}</small>}
                </div>

                <div className="upload-field">
                    <label>Select Product Images</label>
                    <input
                        type="file"
                        accept="image/jpeg,image/png"
                        multiple
                        onChange={handleImageChange}
                    />
                    <small>{images.length} images selected</small>
                </div>

                {products.length > 0 && (
                    <div className="upload-preview">
                        <h4>Products found: {products.length}</h4>
                        <ul>
                            {products.map((product, index) => (
                                <li key={index}>
                                    {product.name} — {product.imageName}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                <button
                    onClick={handleUpload}
                    disabled={loading || products.length === 0}
                >
                    {loading ? "Uploading..." : "Upload All Products"}
                </button>
            </div>
        </div>
    );
};

export default BulkAddProduct;
