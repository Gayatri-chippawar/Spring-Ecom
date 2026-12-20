
import React, { useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation
} from "react-router-dom";

import { AppProvider } from "./Context/Context";

import Home from "./components/Home";
import Navbar from "./components/Navbar";
import Cart from "./components/Cart";
import AddProduct from "./components/AddProduct";
import Product from "./components/Product";
import Login from "./components/Login";
import Register from "./components/Register";
import UpdateProduct from "./components/UpdateProduct";
import Order from "./components/Order";
import SearchResults from "./components/SearchResults";
import BulkAddProduct from "./components/BulkAddProduct";
import OAuthSuccess from "./components/OAuthSuccess";

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "bootstrap-icons/font/bootstrap-icons.css";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";

import "./Ecommerce.css";

const AppLayout = () => {
  const [selectedCategory, setSelectedCategory] = useState("");
  const location = useLocation();

  const isAuthPage =
    location.pathname === "/login" ||
    location.pathname === "/register";

  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
  };

  return (
    <>
      <ToastContainer
        position="top-right"
        autoClose={2000}
        hideProgressBar
        newestOnTop
        closeOnClick
        pauseOnHover
      />

      {!isAuthPage && (
        <Navbar onSelectCategory={handleCategorySelect} />
      )}

      <Routes>
        <Route
          path="/"
          element={<Home selectedCategory={selectedCategory} />}
        />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/add_product" element={<AddProduct />} />
        <Route path="/add-product" element={<AddProduct />} />

        <Route path="/product" element={<Product />} />
        <Route path="/product/:id" element={<Product />} />

        <Route path="/cart" element={<Cart />} />
        <Route
          path="/product/update/:id"
          element={<UpdateProduct />}
        />

        <Route path="/orders" element={<Order />} />
        <Route path="/bulk-upload" element={<BulkAddProduct />} />
        <Route path="/oauth-success" element={<OAuthSuccess />} />

        <Route
          path="/search-results"
          element={<SearchResults />}
        />
      </Routes>
    </>
  );
};

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
