
const mongoose = require("mongoose");

const requestServices = require("../service/requestServices");

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const createRequest = async (req, res, next) => {
  try {
    const { loanType, amount, tenureMonths, purpose } = req.body;

    const request = await requestServices.createRequest({
      user: req.user._id,
      loanType,
      amount,
      tenureMonths,
      purpose
    });

    res.status(201).json({
      success: true,
      message: "Request created successfully",
      data: request
    });
  } catch (error) {
    next(error);
  }
};

const getMyRequests = async (req, res, next) => {
  try {
    const requests = await requestServices.getMyRequests(req.user._id);

    res.status(200).json({
      success: true,
      message: "Requests fetched successfully",
      count: requests.length,
      data: requests
    });
  } catch (error) {
    next(error);
  }
};

const getAllRequests = async (req, res, next) => {
  try {
    const requests = await requestServices.getAllRequests();

    res.status(200).json({
      success: true,
      message: "Requests fetched successfully",
      count: requests.length,
      data: requests
    });
  } catch (error) {
    next(error);
  }
};

const getRequestById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw createError("Invalid request id", 400);
    }

    const request = await requestServices.getRequestById(id);

    if (!request) {
      throw createError("Request not found", 404);
    }

    const isOwner = request.user._id.equals(req.user._id);
    const isAdmin = req.user.role === "ADMIN";

    if (!isOwner && !isAdmin) {
      throw createError(
        "Access denied: you can only access your own requests",
        403
      );
    }

    res.status(200).json({
      success: true,
      message: "Request fetched successfully",
      data: request
    });
  } catch (error) {
    next(error);
  }
};

const updateRequest = async (req, res, next) => {
  try {
    const { id } = req.params;
    const allowedFields = [
      "loanType",
      "amount",
      "tenureMonths",
      "purpose"
    ];

    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw createError("Invalid request id", 400);
    }

    const request = await requestServices.getRequestById(id);

    if (!request) {
      throw createError("Request not found", 404);
    }

    if (!request.user._id.equals(req.user._id)) {
      throw createError(
        "Access denied: only the owner can edit or cancel this request",
        403
      );
    }

    if (request.status !== "PENDING") {
      throw createError(
        `Request is already ${request.status} and cannot be changed`,
        409
      );
    }

    const keys = Object.keys(req.body);

    if (keys.length === 0) {
      throw createError("No fields provided to update", 400);
    }

    if (keys.some((key) => !allowedFields.includes(key))) {
      throw createError(
        "Only loanType, amount, tenureMonths and purpose can be edited",
        400
      );
    }

    const updatedRequest = await requestServices.updateRequest(
      request,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Request updated successfully",
      data: updatedRequest
    });
  } catch (error) {
    next(error);
  }
};

const cancelRequest = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw createError("Invalid request id", 400);
    }

    const request = await requestServices.getRequestById(id);

    if (!request) {
      throw createError("Request not found", 404);
    }

    if (!request.user._id.equals(req.user._id)) {
      throw createError(
        "Access denied: only the owner can edit or cancel this request",
        403
      );
    }

    if (request.status !== "PENDING") {
      throw createError(
        `Request is already ${request.status} and cannot be changed`,
        409
      );
    }

    const cancelledRequest =
      await requestServices.cancelRequest(request);

    res.status(200).json({
      success: true,
      message: "Request cancelled successfully",
      data: cancelledRequest
    });
  } catch (error) {
    next(error);
  }
};

const decideRequest = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, remarks } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw createError("Invalid request id", 400);
    }

    const request = await requestServices.getRequestById(id);

    if (!request) {
      throw createError("Request not found", 404);
    }

    if (request.status !== "PENDING") {
      throw createError(
        `Request is already ${request.status} and cannot be changed`,
        409
      );
    }

    if (!["APPROVED", "REJECTED"].includes(status)) {
      throw createError(
        "Status must be APPROVED or REJECTED",
        400
      );
    }

    if (status === "REJECTED" && !remarks?.trim()) {
      throw createError(
        "Remarks are required when rejecting a request",
        400
      );
    }

    const decidedRequest = await requestServices.decideRequest(
      request,
      status,
      remarks,
      req.user._id
    );

    res.status(200).json({
      success: true,
      message:
        status === "APPROVED"
          ? "Request approved successfully"
          : "Request rejected successfully",
      data: decidedRequest
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequestById,
  updateRequest,
  cancelRequest,
  decideRequest
};
