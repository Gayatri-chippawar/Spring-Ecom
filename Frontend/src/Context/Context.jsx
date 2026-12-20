
import axios from "../axios";
import { useState, useEffect, createContext, useCallback } from "react";

const AppContext = createContext({
  data: [],
  isError: "",
  cart: [],
  addToCart: (product) => {},
  removeFromCart: (productId) => {},
  refreshData: () => {},
  updateStockQuantity: (productId, newQuantity) => {},
  isLoggedIn: false,
  role: null,
  logout: () => {},
});

export const AppProvider = ({ children }) => {
  const [data, setData] = useState([]);
  const [isError, setIsError] = useState("");

  const [cart, setCart] = useState(
    JSON.parse(localStorage.getItem("cart")) || []
  );

  // Authentication states
  const [token, setToken] = useState(
    localStorage.getItem("token")
  );

  const [role, setRole] = useState(null);

  const baseUrl = import.meta.env.VITE_BASE_URL;

  // Read role from JWT
  useEffect(() => {
    if (token) {
      try {
        const payload = JSON.parse(
          atob(token.split(".")[1])
        );

        setRole(payload.role || null);
      } catch (error) {
        console.error("Invalid token:", error);
        logout();
      }
    } else {
      setRole(null);
    }
  }, [token]);

  // Logout
  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setRole(null);
  };

  // Add product to cart
  const addToCart = (product) => {
    const existingProductIndex = cart.findIndex(
      (item) => item.id === product.id
    );

    if (existingProductIndex !== -1) {
      const updatedCart = cart.map((item, index) =>
        index === existingProductIndex
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );

      setCart(updatedCart);
      localStorage.setItem("cart", JSON.stringify(updatedCart));
    } else {
      const { imageData, ...productWithoutImage } = product;

      const updatedCart = [
        ...cart,
        { ...productWithoutImage, quantity: 1 },
      ];

      setCart(updatedCart);
      localStorage.setItem("cart", JSON.stringify(updatedCart));
    }
  };

  // Remove product from cart
  const removeFromCart = (productId) => {
    const updatedCart = cart.filter(
      (item) => item.id !== productId
    );

    setCart(updatedCart);
    localStorage.setItem("cart", JSON.stringify(updatedCart));
  };

  // Fetch products with JWT authentication
  
const refreshData = useCallback(async () => {
  try {
    setIsError("");

    const response = await axios.get(
      `${baseUrl}/api/products`
    );

    setData(response.data);

  } catch (error) {
    console.error("Error fetching products:", error);
    setData([]);
    setIsError("Failed to load products.");
  }
}, [baseUrl]);


  // Fetch products whenever authentication changes
  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Clear cart
  const clearCart = () => {
    setCart([]);
    localStorage.removeItem("cart");
  };

  // Save cart
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  return (
    <AppContext.Provider
      value={{
        data,
        isError,
        cart,
        addToCart,
        removeFromCart,
        refreshData,
        clearCart,
        token,
        setToken,
        role,
        isLoggedIn: !!token,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export default AppContext;
