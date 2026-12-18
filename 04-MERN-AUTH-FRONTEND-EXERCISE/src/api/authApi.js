
import axiosClient from "./axiosClient";

// Register a new user
export const registerUser = async (userData) => {
  const response = await axiosClient.post("/auth/register", userData);
  return response.data;
};

// Login an existing user
export const loginUser = async (credentials) => {
  const response = await axiosClient.post("/auth/login", credentials);
  return response.data;
};

// Get currently logged-in user

export const getCurrentUser = async (skipAuthRedirect = false) => {
  const response = await axiosClient.get("/auth/me", {
    skipAuthRedirect,
  });

  return response.data;
};


// Logout the current user
export const logoutUser = async () => {
  const response = await axiosClient.post("/auth/logout");
  return response.data;
};
