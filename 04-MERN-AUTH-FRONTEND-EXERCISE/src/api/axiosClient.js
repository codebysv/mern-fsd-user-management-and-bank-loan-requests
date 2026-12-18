console.log("AuthContext received session-expired event");
import axios from "axios";

const axiosClient = axios.create({
  baseURL: "/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Handle expired or invalid authentication sessions
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || "";

    const isAuthEndpoint =
      requestUrl.includes("/auth/login") ||
      requestUrl.includes("/auth/register") ||
      requestUrl.includes("/auth/logout");

    const isInitialSessionCheck =
      error.config?.skipAuthRedirect === true;

    if (status === 401 && !isAuthEndpoint && !isInitialSessionCheck) {
      sessionStorage.setItem(
        "sessionExpiredMessage",
        "Session expired. Please log in again."
      );

      console.log("401 detected: dispatching session-expired event");
      window.dispatchEvent(new CustomEvent("auth:session-expired"));
    }

    return Promise.reject(error);
  }
);

export default axiosClient;
