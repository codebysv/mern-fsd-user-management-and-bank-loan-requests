
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  loginUser,
  logoutUser,
  getCurrentUser,
} from "../api/authApi";

const AuthContext = createContext(null);

const SESSION_MESSAGE =
  "Session expired. Please log in again.";

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading");
  const [sessionExpiredMessage, setSessionExpiredMessage] =
    useState("");

  // Restore session when the application loads
  const restoreSession = async () => {
    try {
      // Ignore 401 from the initial session check
      const response = await getCurrentUser(true);

      const currentUser = response.data?.user ?? response.data;

      setUser(currentUser);
      setStatus("authenticated");
    } catch (error) {
      setUser(null);
      setStatus("guest");
    }
  };

  useEffect(() => {
    restoreSession();
  }, []);

  // Listen for expired or invalid sessions
  useEffect(() => {
    const handleSessionExpired = () => {
      setUser(null);
      setStatus("guest");
      setSessionExpiredMessage(SESSION_MESSAGE);

      sessionStorage.setItem(
        "sessionExpiredMessage",
        SESSION_MESSAGE
      );
    };

    window.addEventListener(
      "auth:session-expired",
      handleSessionExpired
    );

    return () => {
      window.removeEventListener(
        "auth:session-expired",
        handleSessionExpired
      );
    };
  }, []);

  // Login
  const login = async (credentials) => {
    const response = await loginUser(credentials);

    const loggedInUser =
      response.data?.user ?? response.data;

    sessionStorage.removeItem("sessionExpiredMessage");

    setSessionExpiredMessage("");
    setUser(loggedInUser);
    setStatus("authenticated");

    return response;
  };

  // Logout
  const logout = async () => {
    try {
      await logoutUser();
    } finally {
      setUser(null);
      setStatus("guest");
      setSessionExpiredMessage("");

      sessionStorage.removeItem("sessionExpiredMessage");
    }
  };

  // Reload profile
  const reloadProfile = async () => {
    const response = await getCurrentUser();

    const currentUser =
      response.data?.user ?? response.data;

    setUser(currentUser);
    setStatus("authenticated");

    return currentUser;
  };

  const value = {
    user,
    status,
    sessionExpiredMessage,
    login,
    logout,
    reloadProfile,
    restoreSession,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
};

export { AuthProvider };
