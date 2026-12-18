
import { useState } from "react";
import { Link, useNavigate } from "react-router";

import { registerUser } from "../api/authApi";

import {
  validateName,
  validateEmail,
  validatePassword,
  validateAge,
} from "../utils/validators";

const RegisterPage = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    age: "",
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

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
      name: validateName(formData.name),
      email: validateEmail(formData.email),
      password: validatePassword(formData.password),
      age: validateAge(formData.age),
    };

    const hasErrors = Object.values(validationErrors).some(Boolean);

    if (hasErrors) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);

    try {
      await registerUser({
        ...formData,
        age: Number(formData.age),
      });

      navigate("/login", {
        replace: true,
        state: {
          successMessage: "Registration successful. Please log in.",
        },
      });
    } catch (error) {
      if (!error.response) {
        setServerError("Cannot reach the server. Please try again.");
      } else {
        const data = error.response.data;

        setServerError(data.message || "Registration failed.");

        if (Array.isArray(data.errors)) {
          setErrors(
            Object.fromEntries(
              data.errors.map((item, index) => [
                `server-${index}`,
                typeof item === "string"
                  ? item
                  : item.message || JSON.stringify(item),
              ])
            )
          );
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h1>Create Account</h1>
        <p>Register to access the loan management system.</p>

        <label>Name</label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
        />
        {errors.name && <p className="error">{errors.name}</p>}

        <label>Email</label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
        />
        {errors.email && <p className="error">{errors.email}</p>}

        <label>Password</label>
        <input
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
        />
        {errors.password && <p className="error">{errors.password}</p>}

        <label>Age</label>
        <input
          type="number"
          name="age"
          value={formData.age}
          onChange={handleChange}
        />
        {errors.age && <p className="error">{errors.age}</p>}

        {serverError && <p className="error">{serverError}</p>}

        {Object.entries(errors)
          .filter(([key]) => key.startsWith("server-"))
          .map(([key, message]) => (
            <p className="error" key={key}>{message}</p>
          ))}

        <button type="submit" disabled={loading}>
          {loading ? "Please wait..." : "Register"}
        </button>

        <p>
          Already registered? <Link to="/login">Login here</Link>
        </p>
      </form>
    </div>
  );
};

export default RegisterPage;
