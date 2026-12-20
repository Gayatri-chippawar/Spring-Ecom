
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "../axios";
import { toast } from "react-toastify";
import "./Auth.css";

const Register = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);

    try {
      await axios.post("/../register", {
        username,
        password
      });

      toast.success("Registration successful! Please login.");
      navigate("/login");
    } catch (error) {
      console.error("Registration error:", error);
      toast.error(
        error.response?.data?.message || "Registration failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-screen">

      <section className="auth-visual">
        <div className="auth-visual-overlay"></div>

        <div className="auth-visual-content">
          <div className="auth-logo">
            <i className="bi bi-bag-check"></i>
            <span>AapliSHOP</span>
          </div>

          <div className="auth-intro">
            <span className="auth-kicker">JOIN TELUSKO</span>
            <h1>
              Your next
              <br />
              discovery.
            </h1>
            <p>
              Create an account to explore our collection
              and enjoy a simpler shopping experience.
            </p>
          </div>

          <div className="auth-visual-bottom">
            <i className="bi bi-shield-check"></i>
            Simple. Secure. Reliable.
          </div>
        </div>
      </section>

      <section className="auth-form-side">
        <div className="auth-form-box">

          {/* Back to Home */}
          <button
            type="button"
            className="auth-back-button register-back-button"
            onClick={() => navigate("/")}
          >
            <i className="bi bi-arrow-left"></i>
            Back to Home
          </button>

          <div className="auth-title">
            <h2>Create account</h2>
            <p>Enter your details to get started</p>
          </div>

          <form onSubmit={handleRegister}>
            <div className="auth-field">
              <label htmlFor="register-username">Username</label>

              <div className="auth-field-input">
                <i className="bi bi-person"></i>
                <input
                  id="register-username"
                  type="text"
                  placeholder="Choose a username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="register-password">Password</label>

              <div className="auth-field-input">
                <i className="bi bi-lock"></i>
                <input
                  id="register-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="auth-eye-button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                >
                  <i
                    className={`bi ${
                      showPassword ? "bi-eye-slash" : "bi-eye"
                    }`}
                  ></i>
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? "Creating account..." : "Sign Up"}
              {!loading && (
                <i className="bi bi-arrow-right ms-2"></i>
              )}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account?{" "}
            <Link to="/login">Log in</Link>
          </p>

          <div className="auth-security-note">
            <i className="bi bi-shield-lock"></i>
            Your account information is protected.
          </div>

        </div>
      </section>
    </main>
  );
};

export default Register;
