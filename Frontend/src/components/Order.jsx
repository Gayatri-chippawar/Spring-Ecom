
import axios from "axios";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Order.css";

const Order = () => {
  const baseUrl = import.meta.env.VITE_BASE_URL;
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedOrder, setExpandedOrder] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          setError("Please login to view orders.");
          setLoading(false);
          return;
        }

        const response = await axios.get(
          `${baseUrl}/api/orders`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setOrders(
          Array.isArray(response.data) ? response.data : []
        );
      } catch (error) {
        console.error("FETCH ORDERS ERROR:", error);

        if (error.response?.status === 401) {
          setError("Session expired. Please login again.");
        } else if (error.response?.status === 403) {
          setError(
            "Access denied. You don't have permission to view orders."
          );
        } else {
          setError("Failed to fetch orders. Please try again later.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [baseUrl]);

  const toggleOrderDetails = (orderId) => {
    setExpandedOrder((previous) =>
      previous === orderId ? null : orderId
    );
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "PLACED":
        return "order-status-placed";
      case "SHIPPED":
        return "order-status-shipped";
      case "DELIVERED":
        return "order-status-delivered";
      case "CANCELLED":
        return "order-status-cancelled";
      default:
        return "order-status-default";
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(amount) || 0);
  };

  const calculateOrderTotal = (items = []) => {
    return items.reduce(
      (total, item) =>
        total + (Number(item.totalPrice) || 0),
      0
    );
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "N/A";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Loading state
  if (loading) {
    return (
      <div className="order-loading">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p>Loading orders...</p>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <main className="order-page">
        <div className="order-error-card">
          <div className="order-error-icon">
            <i className="bi bi-exclamation-circle"></i>
          </div>

          <h4>Unable to load orders</h4>
          <p>{error}</p>

          <button
            className="order-back-button"
            onClick={() => navigate("/")}
          >
            <i className="bi bi-arrow-left"></i>
            Back to Home
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="order-page">

      {/* Page heading */}
      <div className="order-page-heading">
        <div>
          <span className="order-eyebrow">
            STORE MANAGEMENT
          </span>

          <h2>Order Management</h2>

          <p>
            View and manage customer orders in one place.
          </p>
        </div>

        <div className="order-count-box">
          <span>Total Orders</span>
          <strong>{orders.length}</strong>
        </div>
      </div>

      {/* Orders list */}
      {orders.length === 0 ? (
        <div className="order-empty">
          <div className="order-empty-icon">
            <i className="bi bi-receipt"></i>
          </div>

          <h5>No orders yet</h5>

          <p>
            Customer orders will appear here when they are placed.
          </p>

          <button
            className="order-back-button"
            onClick={() => navigate("/")}
          >
            Back to Home
          </button>
        </div>
      ) : (
        <div className="order-list">

          {orders.map((order) => {
            const items = Array.isArray(order.items)
              ? order.items
              : [];

            const isExpanded =
              expandedOrder === order.orderId;

            return (
              <section
                className="order-card"
                key={order.orderId}
              >

                {/* Order header */}
                <div className="order-card-header">

                  <div className="order-main-info">
                    <span className="order-label">
                      ORDER ID
                    </span>

                    <h5>{order.orderId}</h5>

                    <span className="order-date">
                      <i className="bi bi-calendar3"></i>
                      {formatDate(order.orderDate)}
                    </span>
                  </div>

                  <div className="order-status-area">
                    <span
                      className={`order-status ${getStatusClass(
                        order.status
                      )}`}
                    >
                      {order.status || "UNKNOWN"}
                    </span>
                  </div>

                </div>

                {/* Customer and total */}
                <div className="order-card-body">

                  <div className="order-customer">
                    <div className="order-customer-icon">
                      <i className="bi bi-person"></i>
                    </div>

                    <div>
                      <span>Customer</span>
                      <strong>{order.customerName || "N/A"}</strong>
                      <small>{order.email || "N/A"}</small>
                    </div>
                  </div>

                  <div className="order-item-count">
                    <span>Items</span>
                    <strong>{items.length}</strong>
                  </div>

                  <div className="order-total">
                    <span>Order Total</span>

                    <strong>
                      {formatCurrency(
                        calculateOrderTotal(items)
                      )}
                    </strong>
                  </div>

                </div>

                {/* Expand button */}
                <div className="order-card-footer">

                  <button
                    type="button"
                    className="order-details-button"
                    onClick={() =>
                      toggleOrderDetails(order.orderId)
                    }
                    aria-expanded={isExpanded}
                  >
                    {isExpanded ? "Hide Details" : "View Details"}

                    <i
                      className={`bi ${
                        isExpanded
                          ? "bi-chevron-up"
                          : "bi-chevron-down"
                      }`}
                    ></i>
                  </button>

                </div>

                {/* Expanded order items */}
                {isExpanded && (
                  <div className="order-details">

                    <div className="order-details-heading">
                      <h6>Order Items</h6>
                      <span>{items.length} items</span>
                    </div>

                    {items.length === 0 ? (
                      <p className="order-no-items">
                        No items available for this order.
                      </p>
                    ) : (
                      <div className="order-items-table-wrapper">
                        <table className="order-items-table">
                          <thead>
                            <tr>
                              <th>Product</th>
                              <th>Quantity</th>
                              <th>Total Price</th>
                            </tr>
                          </thead>

                          <tbody>
                            {items.map((item, index) => (
                              <tr key={`${order.orderId}-${index}`}>
                                <td>
                                  <div className="order-product-name">
                                    <i className="bi bi-box-seam"></i>
                                    {item.productName || "Product"}
                                  </div>
                                </td>

                                <td>{item.quantity}</td>

                                <td className="order-item-price">
                                  {formatCurrency(item.totalPrice)}
                                </td>
                              </tr>
                            ))}
                          </tbody>

                          <tfoot>
                            <tr>
                              <td colSpan="2">
                                Order Total
                              </td>

                              <td>
                                {formatCurrency(
                                  calculateOrderTotal(items)
                                )}
                              </td>
                            </tr>
                          </tfoot>
                        </table>
                      </div>
                    )}

                  </div>
                )}

              </section>
            );
          })}

        </div>
      )}

    </main>
  );
};

export default Order;
