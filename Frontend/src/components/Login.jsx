
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "../axios";
import { toast } from "react-toastify";
import "./Auth.css";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // Normal username/password login
  const handleLogin = async (e) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);

    try {
      const response = await axios.post("/../login", {
        username,
        password
      });

      localStorage.setItem("token", response.data);
      window.dispatchEvent(new Event("loginSuccess"));

      toast.success("Login successful!");
      navigate("/");
    } catch (error) {
      console.error("Login error:", error);
      toast.error("Invalid username or password");
    } finally {
      setLoading(false);
    }
  };

  // Google OAuth2 login
  const handleGoogleLogin = () => {
    window.location.href =
      "http://localhost:8080/oauth2/authorization/google";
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
            <span className="auth-kicker">WELCOME BACK</span>
            <h1>
              Welcome
              <br />
              back.
            </h1>
            <p>
              Discover technology that makes everyday life
              simpler. Sign in and continue exploring.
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

          <button
            type="button"
            className="auth-back-button"
            onClick={() => navigate("/")}
          >
            <i className="bi bi-arrow-left"></i>
            Back to Home
          </button>

          <div className="auth-title">
            <h2>Welcome</h2>
            <p>Log in to your account to continue</p>
          </div>

          {/* Normal Login Form */}
          <form onSubmit={handleLogin}>
            <div className="auth-field">
              <label htmlFor="username">Username</label>

              <div className="auth-field-input">
                <i className="bi bi-person"></i>
                <input
                  id="username"
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="password">Password</label>

              <div className="auth-field-input">
                <i className="bi bi-lock"></i>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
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
              {loading ? "Logging in..." : "Log In"}
              {!loading && (
                <i className="bi bi-arrow-right ms-2"></i>
              )}
            </button>
          </form>

          {/* OR Divider */}
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            margin: "20px 0",
            color: "#888"
          }}>
            <hr style={{ flex: 1 }} />
            <span>OR</span>
            <hr style={{ flex: 1 }} />
          </div>

          {/* Google Login */}
          
<button
  type="button"
  onClick={handleGoogleLogin}
  className="auth-submit"
  style={{
    backgroundColor: "#ffffff",
    color: "#3c4043",
    border: "1px solid #dadce0",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "12px",
    fontWeight: "600"
  }}
>
  <svg
    width="20"
    height="20"
    viewBox="0 0 48 48"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      fill="#EA4335"
      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
    />
    <path
      fill="#4285F4"
      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.72 7.18l7.28 5.65c4.25-3.92 6.7-9.69 6.7-17.3z"
    />
    <path
      fill="#FBBC05"
      d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a23.9 23.9 0 0 0 0 21.56l7.98-6.19z"
    />
    <path
      fill="#34A853"
      d="M24 48c6.47 0 11.93-2.13 15.9-5.81l-7.28-5.65c-2.02 1.36-4.6 2.16-8.62 2.16-6.26 0-11.57-4.22-13.46-9.99l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
    />
  </svg>

  Continue with Google
</button>


          <p className="auth-switch">
            Don't have an account?{" "}
            <Link to="/register">Sign up</Link>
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

export default Login;
