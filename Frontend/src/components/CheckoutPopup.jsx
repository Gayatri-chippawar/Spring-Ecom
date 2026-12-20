
import axios from "../axios";
import React, { useState, useContext } from "react";
import {
  Modal,
  Button,
  Toast,
  ToastContainer,
  Form
} from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import AppContext from "../Context/Context"; // Adjust path if your file is elsewhere

const CheckoutPopup = ({ show, handleClose, cartItems, totalPrice }) => {
  const baseUrl = import.meta.env.VITE_BASE_URL;
  const navigate = useNavigate();

  const { clearCart } = useContext(AppContext);

  const [email, setEmail] = useState("");
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastVariant, setToastVariant] = useState("success");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleConfirm = async () => {

    const token = localStorage.getItem("token");

    if (!token) {
      handleClose();
      navigate("/login");
      return;
    }

    if (!email.trim()) {
      setToastVariant("danger");
      setToastMessage("Please enter your email address.");
      setShowToast(true);
      return;
    }

    if (!cartItems || cartItems.length === 0) {
      setToastVariant("danger");
      setToastMessage("Your cart is empty.");
      setShowToast(true);
      return;
    }

    setIsSubmitting(true);

    const orderItems = cartItems.map((item) => ({
      productId: item.id,
      quantity: item.quantity,
    }));

    const data = {
      email: email.trim(),
      items: orderItems,
    };

    try {
      const response = await axios.post(
        `${baseUrl}/api/orders/place`,
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log(response.data, "order placed");

      setToastVariant("success");
      setToastMessage("Order placed successfully!");
      setShowToast(true);

      clearCart();

      setTimeout(() => {
        handleClose();
        navigate("/");
      }, 2000);

    } catch (error) {
      console.error("Order error:", error);

      const status = error.response?.status;
      const message = error.response?.data?.message;

      setToastVariant("danger");

      if (status === 401 || status === 403) {
        setToastMessage("Session expired or access denied. Please login again.");
      } else {
        setToastMessage(message || "Failed to place order. Please try again.");
      }

      setShowToast(true);

    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Modal show={show} onHide={handleClose} centered>
        <Modal.Header closeButton>
          <Modal.Title>Checkout</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <div className="checkout-items mb-4">
            {cartItems.map((item) => (
              <div
                key={item.id}
                className="d-flex mb-3 border-bottom pb-3"
              >
                <img
                  src={`${baseUrl}/api/product/${item.id}/image`}
                  alt={item.name}
                  className="me-3 rounded"
                  style={{
                    width: "80px",
                    height: "80px",
                    objectFit: "cover",
                  }}
                />

                <div className="flex-grow-1">
                  <h6 className="mb-1">{item.name}</h6>
                  <p className="mb-1 small">
                    Quantity: {item.quantity}
                  </p>
                  <p className="mb-0 small">
                    Price: ₹{(item.price * item.quantity).toFixed(2)}
                  </p>
                </div>
              </div>
            ))}

            <div className="text-center my-4">
              <h5 className="fw-bold">
                Total: ₹{totalPrice.toFixed(2)}
              </h5>
            </div>

            <Form.Group className="mb-4">
              <Form.Label>Email Address</Form.Label>
              <Form.Control
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </Form.Group>

            <div className="text-center mt-4">
              <h6>Are you sure you want to confirm this purchase?</h6>
              <p className="text-muted small mb-0">
                Please confirm to place your order.
              </p>
            </div>
          </div>
        </Modal.Body>

        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>

          <Button
            variant="primary"
            onClick={handleConfirm}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <span
                  className="spinner-border spinner-border-sm me-2"
                  role="status"
                  aria-hidden="true"
                ></span>
                Processing...
              </>
            ) : (
              "Confirm Purchase"
            )}
          </Button>
        </Modal.Footer>
      </Modal>

      <ToastContainer
        position="top-end"
        className="p-3"
        style={{ zIndex: 1070 }}
      >
        <Toast
          show={showToast}
          onClose={() => setShowToast(false)}
          delay={3000}
          autohide
          bg={toastVariant}
        >
          <Toast.Header closeButton>
            <strong className="me-auto">Order Status</strong>
          </Toast.Header>

          <Toast.Body
            className={toastVariant === "success" ? "text-white" : ""}
          >
            {toastMessage}
          </Toast.Body>
        </Toast>
      </ToastContainer>
    </>
  );
};

export default CheckoutPopup;
