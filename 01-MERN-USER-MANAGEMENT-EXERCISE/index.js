
require("dotenv").config();

const express = require("express");
const connectDB = require("./config/db");
const userRoute = require("./routes/userRoute");
const errorMiddleware = require("./middleware/errorMiddleware");

const app = express();

// Body parser
app.use(express.json());

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    message: "Server is running"
  });
});

// User routes
app.use("/api/users", userRoute);

// Handle unknown routes
app.use((req, res, next) => {
  const error = new Error("Route not found");
  error.statusCode = 404;
  next(error);
});

// Global error handler
app.use(errorMiddleware);

const PORT = process.env.PORT || 5000;

// Connect database and start server
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Application startup failed:", error.message);
    process.exit(1);
  });
