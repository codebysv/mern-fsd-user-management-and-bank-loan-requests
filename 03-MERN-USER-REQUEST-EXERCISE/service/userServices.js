
const User = require("../model/userSchema");

// GET ALL USERS
const getAllUsers = async () => {
  return await User.find().select("-password");
};

// GET USER BY ID
const getUserById = async (id) => {
  return await User.findById(id).select("-password");
};

// UPDATE USER
const updateUser = async (id, updateData) => {
  const user = await User.findById(id);

  if (!user) {
    return null;
  }

  // Update only the fields provided
  Object.keys(updateData).forEach((key) => {
    user[key] = updateData[key];
  });

  // Runs validation and hashes password if changed
  await user.save();

  return user;
};

// DELETE USER
const deleteUser = async (id) => {
  return await User.findByIdAndDelete(id);
};

module.exports = {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser
};
