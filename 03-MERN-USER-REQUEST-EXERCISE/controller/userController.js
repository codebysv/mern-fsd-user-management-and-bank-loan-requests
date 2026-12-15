
const mongoose = require("mongoose");
const userServices = require("../service/userServices");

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

// GET SINGLE USER — ADMIN ONLY
const getAUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      const error = new Error("Invalid user id");
      error.statusCode = 400;
      throw error;
    }

    const user = await userServices.getUserById(id);

    if (!user) {
      const error = new Error("User not found");
      error.statusCode = 404;
      throw error;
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

// GET REQUESTS OF A USER — ADMIN ONLY
const getUserRequests = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      const error = new Error("Invalid user id");
      error.statusCode = 400;
      throw error;
    }

    const user = await userServices.getUserById(id);

    if (!user) {
      const error = new Error("User not found");
      error.statusCode = 404;
      throw error;
    }

    const requests = await userServices.getRequestsByUser(id);

    return res.status(200).json({
      success: true,
      message: "Requests fetched successfully",
      count: requests.length,
      data: requests
    });
  } catch (error) {
    next(error);
  }
};

// DELETE USER AND THEIR REQUESTS — ADMIN ONLY
const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      const error = new Error("Invalid user id");
      error.statusCode = 400;
      throw error;
    }

    const result = await userServices.deleteUser(id);

    if (!result) {
      const error = new Error("User not found");
      error.statusCode = 404;
      throw error;
    }

    return res.status(200).json({
      success: true,
      message: "User and their requests deleted successfully",
      deletedRequests: result.deletedRequests
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllUsers,
  getAUser,
  getUserRequests,
  deleteUser
};
