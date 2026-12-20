
import React, { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import AppContext from "../Context/Context";
import CheckoutPopup from "./CheckoutPopup";
import "../Ecommerce.css";

const Cart = () => {
  const { cart, removeFromCart } = useContext(AppContext);

  const [cartItems, setCartItems] = useState([]);
  const [showModal, setShowModal] = useState(false);

  const baseUrl = import.meta.env.VITE_BASE_URL;

  useEffect(() => {
    setCartItems(cart || []);
  }, [cart]);

  const totalPrice = cartItems.reduce(
    (total, item) => total + Number(item.price || 0) * item.quantity,
    0
  );

  const handleIncreaseQuantity = (itemId) => {
    setCartItems((previous) =>
      previous.map((item) => {
        if (item.id !== itemId) return item;

        if (item.quantity >= item.stockQuantity) {
          toast.info("Cannot add more than available stock");
          return item;
        }

        return { ...item, quantity: item.quantity + 1 };
      })
    );
  };

  const handleDecreaseQuantity = (itemId) => {
    setCartItems((previous) =>
      previous.map((item) =>
        item.id === itemId
          ? { ...item, quantity: Math.max(item.quantity - 1, 1) }
          : item
      )
    );
  };

  const handleRemoveFromCart = (itemId) => {
    removeFromCart(itemId);
    setCartItems((previous) =>
      previous.filter((item) => item.id !== itemId)
    );
  };

  // CheckoutPopup handles order placement through the existing order API.
  const handleCheckout = () => {
    setShowModal(false);
  };

  return (
    <main className="shop-page">
      <section className="cart-container">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">YOUR SELECTION</span>
            <h2>Shopping cart</h2>
            <p>Review your items before checkout.</p>
          </div>
          <Link to="/" className="shop-text-link">
            Continue shopping <i className="bi bi-arrow-right"></i>
          </Link>
        </div>

        {cartItems.length === 0 ? (
          <div className="shop-empty cart-empty">
            <i className="bi bi-bag"></i>
            <h5>Your cart is empty</h5>
            <p>Explore our collection and add something you like.</p>
            <Link to="/" className="shop-add-button empty-shop-button">
              Explore products
            </Link>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="cart-items-panel">
              {cartItems.map((item) => (
                <div className="cart-product-row" key={item.id}>
                  <img
                    src={`${baseUrl}/api/product/${item.id}/image`}
                    alt={item.name}
                    onError={(e) => {
                      e.currentTarget.src = "";
                    }}
                  />

                  <div className="cart-product-details">
                    <h6>{item.name}</h6>
                    <p>{item.brand}</p>
                    <strong>
                      ₹{Number(item.price).toLocaleString("en-IN")}
                    </strong>
                  </div>

                  <div className="cart-quantity">
                    <button
                      onClick={() => handleDecreaseQuantity(item.id)}
                      aria-label="Decrease quantity"
                    >
                      <i className="bi bi-dash"></i>
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      onClick={() => handleIncreaseQuantity(item.id)}
                      aria-label="Increase quantity"
                    >
                      <i className="bi bi-plus"></i>
                    </button>
                  </div>

                  <div className="cart-line-total">
                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                  </div>

                  <button
                    className="cart-remove"
                    onClick={() => handleRemoveFromCart(item.id)}
                    aria-label="Remove item"
                  >
                    <i className="bi bi-trash"></i>
                  </button>
                </div>
              ))}
            </div>

            <aside className="cart-summary">
              <h5>Order summary</h5>
              <div className="summary-line">
                <span>Items</span>
                <span>{cartItems.length}</span>
              </div>
              <div className="summary-line">
                <span>Delivery</span>
                <span className="text-success">Free</span>
              </div>
              <div className="summary-total">
                <span>Total</span>
                <strong>
                  ₹{totalPrice.toLocaleString("en-IN", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                  })}
                </strong>
              </div>

              <button
                className="shop-add-button checkout-button"
                onClick={() => setShowModal(true)}
              >
                Proceed to checkout
                <i className="bi bi-arrow-right ms-2"></i>
              </button>
            </aside>
          </div>
        )}
      </section>

      <CheckoutPopup
        show={showModal}
        handleClose={() => setShowModal(false)}
        cartItems={cartItems}
        totalPrice={totalPrice}
        handleCheckout={handleCheckout}
      />
    </main>
  );
};

export default Cart;
