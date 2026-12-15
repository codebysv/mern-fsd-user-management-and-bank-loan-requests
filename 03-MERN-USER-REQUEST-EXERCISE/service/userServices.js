
const User = require("../model/userSchema");
const Request = require("../model/requestSchema");

// GET ALL USERS
const getAllUsers = async () => {
  return await User.find().select("-password");
};

// GET USER BY ID
const getUserById = async (id) => {
  return await User.findById(id).select("-password");
};

// GET ALL REQUESTS BELONGING TO A USER
const getRequestsByUser = async (userId) => {
  return await Request.find({ user: userId })
    .populate("user", "name email role")
    .populate("reviewedBy", "name email")
    .sort({ createdAt: -1 });
};

// DELETE USER AND THEIR REQUESTS
const deleteUser = async (id) => {
  const user = await User.findById(id);

  if (!user) {
    return null;
  }

  // ADMIN account cannot be deleted
  if (user.role === "ADMIN") {
    const error = new Error("ADMIN account cannot be deleted");
    error.statusCode = 403;
    throw error;
  }

  // Delete all requests belonging to this user
  const result = await Request.deleteMany({ user: id });

  // Delete the user
  await User.findByIdAndDelete(id);

  return {
    user,
    deletedRequests: result.deletedCount
  };
};

module.exports = {
  getAllUsers,
  getUserById,
  getRequestsByUser,
  deleteUser
};
