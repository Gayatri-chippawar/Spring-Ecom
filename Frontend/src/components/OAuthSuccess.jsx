
import React, { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";

const OAuthSuccess = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const token = searchParams.get("token");

    if (!token) {
      toast.error("Google login failed. Please try again.");
      navigate("/login", { replace: true });
      return;
    }

    // Save application JWT
    localStorage.setItem("token", token);

    // Notify existing authentication listeners
    window.dispatchEvent(new Event("loginSuccess"));

    toast.success("Google login successful!");

    // Remove token from URL and navigate home
    navigate("/", { replace: true });

  }, [navigate, searchParams]);

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column"
      }}
    >
      <div className="spinner-border text-success" role="status">
        <span className="visually-hidden">Loading...</span>
      </div>

      <h4 style={{ marginTop: "20px" }}>
        Completing Google Login...
      </h4>
    </div>
  );
};

export default OAuthSuccess;
