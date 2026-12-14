
const userServices = require("../service/userServices");
const mongoose = require("mongoose");

// Remove password before sending user data
const sanitizeUser = (user) => {
  const safeUser = user.toObject();
  delete safeUser.password;
  return safeUser;
};

// GET ALL USERS — ADMIN ONLY
const getAllUsers = async (req, res, next) => {
  try {
    const users = await userServices.getAllUsers();

    return res.status(200).json({
      success: true,
      message: "Users fetched successfully",
      count: users.length,
      data: users
    });
  } catch (error) {
    next(error);
  }
};

// GET SINGLE USER — OWN PROFILE OR ADMIN
const getAUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user id"
      });
    }

    const user = await userServices.getUserById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "User fetched successfully",
      data: user
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE USER — OWN PROFILE OR ADMIN
const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user id"
      });
    }

    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No fields provided to update"
      });
    }

    const allowedFields = [
      "name",
      "email",
      "password",
      "age",
      "role"
    ];

    const invalidFields = Object.keys(req.body).filter(
      (key) => !allowedFields.includes(key)
    );

    if (invalidFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid fields provided",
        errors: invalidFields
      });
    }

    // Only ADMIN can change a role
    if (
      Object.prototype.hasOwnProperty.call(req.body, "role") &&
      req.user.role !== "ADMIN"
    ) {
      return res.status(403).json({
        success: false,
        message: "Only ADMIN can change a role"
      });
    }

    const user = await userServices.updateUser(id, req.body);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: sanitizeUser(user)
    });
  } catch (error) {
    next(error);
  }
};

// DELETE USER — ADMIN ONLY
const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user id"
      });
    }

    const user = await userServices.deleteUser(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "User deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllUsers,
  getAUser,
  updateUser,
  deleteUser
};
