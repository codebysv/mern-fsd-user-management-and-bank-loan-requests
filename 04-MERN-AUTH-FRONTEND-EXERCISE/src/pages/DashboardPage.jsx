
import { useState } from "react";
import { useNavigate } from "react-router";

import { useAuth } from "../context/AuthContext";

const DashboardPage = () => {
  const { user, logout, reloadProfile } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleReloadProfile = async () => {
    setLoading(true);
    setError("");
    setMessage("");

    try {
      await reloadProfile();
      setMessage("Profile reloaded successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Cannot reach the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    setError("");

    try {
      await logout();
    } catch {
      // AuthContext clears local authentication state in finally.
    } finally {
      navigate("/login", { replace: true });
    }
  };

  const isAdmin = user?.role === "ADMIN";

  return (
    <div className="dashboard-container">
      <h1>
        {isAdmin ? "Admin Dashboard" : "Customer Dashboard"}
      </h1>

      <h2>Welcome, {user?.name}</h2>

      <div className="profile-card">
        <h3>Profile Details</h3>

        <p><strong>Name:</strong> {user?.name}</p>
        <p><strong>Email:</strong> {user?.email}</p>
        <p><strong>Age:</strong> {user?.age}</p>
        <p><strong>Role:</strong> {user?.role}</p>
      </div>

      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}

      <button
        onClick={handleReloadProfile}
        disabled={loading}
      >
        {loading ? "Reloading..." : "Reload Profile"}
      </button>

      <button onClick={handleLogout}>
        Logout
      </button>
    </div>
  );
};

export default DashboardPage;
