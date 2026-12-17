
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import "../styles/Auth.css";

function Auth() {
  const navigate = useNavigate();

  const [isLogin, setIsLogin] = useState(true);

  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  const [registerData, setRegisterData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  // ROLE BASED LOGIN
  const handleLogin = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      const response = await api.post("/api/auth/login", loginData);

      const token = response.data.token;
      const roles = response.data.roles || [];
      

      if (!token) {
        throw new Error("Login token was not received.");
      }

      // Store JWT and Roles
      sessionStorage.setItem("token", token);
      sessionStorage.setItem("roles", JSON.stringify(roles));
      sessionStorage.setItem("email", response.data.email);

      setMessage("Login successful!");
      setMessageType("success");

      // Role Based Redirect
      if (roles.includes("ADMIN")) {
        navigate("/admin-dashboard", { replace: true });
      } else if (roles.includes("USER")) {
        navigate("/dashboard", { replace: true });
      } else {
        sessionStorage.clear();
        throw new Error("No valid role assigned to this account.");
      }

    } catch (error) {
      console.error("Login Error:", error);

      setMessage(
        error.response?.data?.message ||
        error.message ||
        "Login failed. Please check your credentials."
      );

      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  // USER REGISTRATION
  const handleRegister = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      await api.post("/api/users", registerData);

      setMessage("Registration successful! Please login.");
      setMessageType("success");

      setIsLogin(true);

      setLoginData({
        email: registerData.email,
        password: "",
      });

      setRegisterData({
        fullName: "",
        email: "",
        phone: "",
        password: "",
      });

    } catch (error) {
      console.error("Registration Error:", error);

      setMessage(
        error.response?.data?.message ||
        "Registration failed. Please try again."
      );

      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  
return (
  <div className="auth-page">

    {/* LEFT SIDE - AIRPLANE IMAGE */}
    <div className="auth-visual">
      <div className="auth-visual-overlay"></div>

      <Link to="/" className="auth-visual-brand">
        ✈ AirBooking
      </Link>

      <div className="auth-visual-content">
        <span className="auth-visual-tag">
          YOUR JOURNEY STARTS HERE
        </span>

        <h1>
          Explore The World.
          <br />
          <span>Fly Beyond Limits.</span>
        </h1>

        <p>
          Discover amazing destinations, experience comfortable
          travel and make every journey memorable with AirBooking.
        </p>

        <div className="auth-visual-features">
          <span>✈ Easy Booking</span>
          <span>♧ Secure Travel</span>
          <span>★ Best Experience</span>
        </div>
      </div>

      <div className="auth-plane-animation">✈</div>

      <div className="auth-visual-footer">
        Your next adventure begins with AirBooking.
      </div>
    </div>

    {/* RIGHT SIDE - LOGIN / REGISTER */}
    <div className="auth-form-side">

      <div className="auth-card">

        <Link to="/" className="auth-brand">
          ✈ AirBooking
        </Link>

        {isLogin ? (
          <>
            <h2>Welcome Back!</h2>

            <p className="auth-subtitle">
              Login to continue your journey.
            </p>

            <form onSubmit={handleLogin}>
              <label>Email Address</label>

              <input
                type="email"
                placeholder="Enter your email"
                value={loginData.email}
                onChange={(e) =>
                  setLoginData({
                    ...loginData,
                    email: e.target.value,
                  })
                }
                required
              />

              <label>Password</label>

              <input
                type="password"
                placeholder="Enter your password"
                value={loginData.password}
                onChange={(e) =>
                  setLoginData({
                    ...loginData,
                    password: e.target.value,
                  })
                }
                required
              />

              {message && (
                <p className={`auth-message ${messageType}`}>
                  {message}
                </p>
              )}

              <button
                type="submit"
                className="auth-submit"
                disabled={loading}
              >
                {loading ? "Please Wait..." : "Login to Account →"}
              </button>
            </form>

            <p className="auth-footer">
              Don't have an account?{" "}
              <button
                type="button"
                className="auth-switch"
                onClick={() => {
                  setIsLogin(false);
                  setMessage("");
                }}
              >
                Register
              </button>
            </p>
          </>
        ) : (
          <>
            <h2>Create Account</h2>

            <p className="auth-subtitle">
              Start your journey with us.
            </p>

            <form onSubmit={handleRegister}>
              <label>Full Name</label>

              <input
                type="text"
                placeholder="Enter your full name"
                value={registerData.fullName}
                onChange={(e) =>
                  setRegisterData({
                    ...registerData,
                    fullName: e.target.value,
                  })
                }
                required
              />

              <label>Email Address</label>

              <input
                type="email"
                placeholder="Enter your email"
                value={registerData.email}
                onChange={(e) =>
                  setRegisterData({
                    ...registerData,
                    email: e.target.value,
                  })
                }
                required
              />

              <label>Phone Number</label>

              <input
                type="tel"
                placeholder="Enter phone number"
                value={registerData.phone}
                onChange={(e) =>
                  setRegisterData({
                    ...registerData,
                    phone: e.target.value,
                  })
                }
                pattern="[0-9]{10}"
                maxLength={10}
                required
              />

              <label>Password</label>

              <input
                type="password"
                placeholder="Create password"
                value={registerData.password}
                onChange={(e) =>
                  setRegisterData({
                    ...registerData,
                    password: e.target.value,
                  })
                }
                minLength={8}
                required
              />

              {message && (
                <p className={`auth-message ${messageType}`}>
                  {message}
                </p>
              )}

              <button
                type="submit"
                className="auth-submit"
                disabled={loading}
              >
                {loading ? "Please Wait..." : "Create Account →"}
              </button>
            </form>

            <p className="auth-footer">
              Already have an account?{" "}
              <button
                type="button"
                className="auth-switch"
                onClick={() => {
                  setIsLogin(true);
                  setMessage("");
                }}
              >
                Login
              </button>
            </p>
          </>
        )}

      </div>
    </div>

  </div>
);

}

export default Auth;
