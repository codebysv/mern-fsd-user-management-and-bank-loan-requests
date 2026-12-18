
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

  const successMessage = location.state?.successMessage;

  // Recover session-expired message after page reload
  const storedSessionMessage =
    sessionStorage.getItem("sessionExpiredMessage");

  const displayedSessionMessage =
    sessionExpiredMessage || storedSessionMessage;

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setErrors({});
    setServerError("");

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
        {displayedSessionMessage && (
          <p className="error">
            {displayedSessionMessage}
          </p>
        )}

        {/* Email */}
        <label htmlFor="email">Email</label>

        <input
          id="email"
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
        />

        {errors.email && (
          <p className="error">{errors.email}</p>
        )}

        {/* Password */}
        <label htmlFor="password">Password</label>

        <input
          id="password"
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
        />

        {errors.password && (
          <p className="error">{errors.password}</p>
        )}

        {/* Backend error */}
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
