
const jwt = require("jsonwebtoken");
const User = require("../model/userSchema");

// Helper to create errors with HTTP status codes
const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// 1. PROTECT — Verify JWT cookie and load user
const protect = async (req, res, next) => {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return next(
        createError("Not authorized, please login", 401)
      );
    }

    let decoded;

    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      if (error.name === "TokenExpiredError") {
        return next(
          createError("Token expired, please login again", 401)
        );
      }

      return next(createError("Invalid token", 401));
    }

    // Always load the current user from MongoDB
    const user = await User.findById(decoded.id);

    if (!user) {
      return next(
        createError("User no longer exists", 401)
      );
    }

    req.user = user;

    next();
  } catch (error) {
    next(error);
  }
};

// 2. AUTHORIZE ROLES — Restrict access by role
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        createError(
          `Access denied: ${roles.join(" or ")} role required`,
          403
        )
      );
    }

    next();
  };
};

// 3. OWN PROFILE OR ADMIN — Check profile ownership
const ownProfileOrAdmin = (req, res, next) => {
  if (!req.user) {
    return next(
      createError("Not authorized, please login", 401)
    );
  }

  const isOwner =
    req.user._id.toString() === req.params.id;

  const isAdmin = req.user.role === "ADMIN";

  if (!isOwner && !isAdmin) {
    return next(
      createError(
        "Access denied: you can only access your own profile",
        403
      )
    );
  }

  next();
};

module.exports = {
  protect,
  authorizeRoles,
  ownProfileOrAdmin
};
