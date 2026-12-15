
const errorMiddleware = (err, req, res, next) => {
  console.error(err.message);

  // Duplicate key error
  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "Email already exists"
    });
  }

  // Mongoose validation error
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map(
      (error) => error.message
    );

    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors
    });
  }

  // Invalid MongoDB ObjectId
  if (err.name === "CastError") {
    const message = req.baseUrl.includes("/requests")
      ? "Invalid request id"
      : "Invalid user id";

    return res.status(400).json({
      success: false,
      message
    });
  }

  // JWT errors
  if (err.name === "JsonWebTokenError") {
    return res.status(401).json({
      success: false,
      message: "Invalid token"
    });
  }

  if (err.name === "TokenExpiredError") {
    return res.status(401).json({
      success: false,
      message: "Token expired, please login again"
    });
  }

  // Custom errors and unexpected errors
  const statusCode = err.statusCode || 500;

  return res.status(statusCode).json({
    success: false,
    message:
      statusCode === 500
        ? "Internal server error"
        : err.message
  });
};

module.exports = errorMiddleware;
