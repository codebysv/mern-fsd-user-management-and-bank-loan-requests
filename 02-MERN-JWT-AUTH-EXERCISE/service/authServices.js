
const User = require("../model/userSchema");

// REGISTER USER
const registerUser = async (userData) => {
  const { name, email, password, age } = userData;

  // Always create USER. Never accept role from request body.
  const user = new User({
    name,
    email,
    password,
    age,
    role: "USER"
  });

  await user.save();

  return user;
};

// LOGIN USER
const loginUser = async (email, password) => {
  // Find user and explicitly include password for comparison
  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    const error = new Error("User not found with this email");
    error.statusCode = 404;
    throw error;
  }

  const isPasswordValid = await user.comparePassword(password);

  if (!isPasswordValid) {
    const error = new Error("Incorrect password");
    error.statusCode = 401;
    throw error;
  }

  return user;
};

module.exports = {
  registerUser,
  loginUser
};
