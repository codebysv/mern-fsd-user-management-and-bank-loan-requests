
const User = require("../model/userSchema");

// Create User
const createUser = async (userData) => {
  const user = await User.create(userData);
  return user;
};

// Get All Users
const getAllUsers = async () => {
  return await User.find().select("-password");
};

// Get User By ID
const getUserById = async (id) => {
  return await User.findById(id).select("-password");
};

// Update User
const updateUser = async (id, updateData) => {
  const user = await User.findById(id);

  if (!user) return null;

  Object.keys(updateData).forEach((key) => {
    user[key] = updateData[key];
  });

  await user.save();

  return user;
};

// Delete User
const deleteUser = async (id) => {
  return await User.findByIdAndDelete(id);
};

module.exports = {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser
};
