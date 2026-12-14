
const authServices = require("../service/authServices");
const generateToken = require("../utils/generateToken");

// Cookie configuration
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  maxAge: 24 * 60 * 60 * 1000,
  path: "/"
};

// Remove password before returning user data
const sanitizeUser = (user) => {
  const safeUser = user.toObject();
  delete safeUser.password;
  return safeUser;
};

// REGISTER
const register = async (req, res, next) => {
  try {
    const user = await authServices.registerUser(req.body);

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: sanitizeUser(user)
    });
  } catch (error) {
    next(error);
  }
};

// LOGIN
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    const user = await authServices.loginUser(email, password);

    const token = generateToken(user._id);

    res.cookie("token", token, cookieOptions);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: sanitizeUser(user)
    });
  } catch (error) {
    next(error);
  }
};

// LOGOUT
const logout = (req, res) => {
  res.clearCookie("token", cookieOptions);

  return res.status(200).json({
    success: true,
    message: "Logged out successfully"
  });
};

// GET CURRENT USER
const getMe = (req, res) => {
  return res.status(200).json({
    success: true,
    data: sanitizeUser(req.user)
  });
};

module.exports = {
  register,
  login,
  logout,
  getMe
};
