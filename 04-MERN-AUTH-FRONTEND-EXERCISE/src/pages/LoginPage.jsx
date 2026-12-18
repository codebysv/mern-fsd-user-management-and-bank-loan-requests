
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";

import { useAuth } from "../context/AuthContext";
import { validateEmail } from "../utils/validators";

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const { login, sessionExpiredMessage } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  // Registration success message
  const successMessage = location.state?.successMessage;

  // Session expiry message from AuthContext or sessionStorage
  const displayedSessionExpiredMessage =
    sessionExpiredMessage ||
    sessionStorage.getItem("sessionExpiredMessage") ||
    "";

  // Handle input changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Handle login submission
  const handleSubmit = async (event) => {
    event.preventDefault();

    setErrors({});
    setServerError("");

    // Validate form
    const validationErrors = {
      email: validateEmail(formData.email),
      password: formData.password
        ? ""
        : "Password is required.",
    };

    if (Object.values(validationErrors).some(Boolean)) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);

    try {
      await login(formData);

      // Clear the expired session message after successful login
      sessionStorage.removeItem("sessionExpiredMessage");

      navigate("/dashboard", { replace: true });
    } catch (error) {
      if (!error.response) {
        setServerError(
          "Cannot reach the server. Please try again."
        );
      } else {
        setServerError(
          error.response.data?.message || "Login failed."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h1>Welcome Back</h1>

        <p>Login to your account.</p>

        {/* Registration success message */}
        {successMessage && (
          <p className="success">
            {successMessage}
          </p>
        )}

        {/* Expired session message */}
        {displayedSessionExpiredMessage && (
          <p className="error">
            {displayedSessionExpiredMessage}
          </p>
        )}

        {/* Email */}
        <label>Email</label>

        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
        />

        {errors.email && (
          <p className="error">{errors.email}</p>
        )}

        {/* Password */}
        <label>Password</label>

        <input
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
        />

        {errors.password && (
          <p className="error">{errors.password}</p>
        )}

        {/* Server error */}
        {serverError && (
          <p className="error">{serverError}</p>
        )}

        {/* Login button */}
        <button type="submit" disabled={loading}>
          {loading ? "Please wait..." : "Login"}
        </button>

        <p>
          Don't have an account?{" "}
          <Link to="/register">Register here</Link>
        </p>
      </form>
    </div>
  );
};

export default LoginPage;
