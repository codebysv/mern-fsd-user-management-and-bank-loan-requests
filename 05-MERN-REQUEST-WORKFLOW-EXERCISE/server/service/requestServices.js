
const mongoose = require("mongoose");
const Request = require("../model/requestSchema");

const editableFields = ["loanType", "amount", "tenureMonths", "purpose"];

const populateRequest = (query) =>
  query
    .populate("user", "name email role")
    .populate("reviewedBy", "name email");

const findRequest = async (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    const error = new Error("Invalid request id");
    error.statusCode = 400;
    throw error;
  }

  const request = await populateRequest(
    Request.findOne({ _id: id, isDeleted: { $ne: true } })
  );

  if (!request) {
    const error = new Error("Request not found");
    error.statusCode = 404;
    throw error;
  }

  return request;
};

const checkVisibility = (request, user) => {
  if (user.role === "ADMIN" && request.status === "DRAFT") {
    const error = new Error("Request not found");
    error.statusCode = 404;
    throw error;
  }
};

const checkOwner = (request, user) => {
  if (!request.user._id.equals(user._id)) {
    const error = new Error(
      "Access denied: only the owner can edit, submit, cancel or discard this request"
    );
    error.statusCode = 403;
    throw error;
  }
};

const checkStatus = (request, expected, message) => {
  if (request.status !== expected) {
    const error = new Error(message);
    error.statusCode = 409;
    throw error;
  }
};

const createDraft = async (userId, body) => {
  const request = await Request.create({
    user: userId,
    loanType: body.loanType,
    amount: body.amount,
    tenureMonths: body.tenureMonths,
    purpose: body.purpose,
    status: "DRAFT",
  });

  return findRequest(request._id);
};

const getMyRequests = async (userId) => {
  return populateRequest(
    Request.find({
      user: userId,
      isDeleted: { $ne: true },
    }).sort({ createdAt: -1 })
  );
};

const getAllRequests = async () => {
  return populateRequest(
    Request.find({
      status: { $ne: "DRAFT" },
      isDeleted: { $ne: true },
    }).sort({ createdAt: -1 })
  );
};

const getOneRequest = async (id, user) => {
  const request = await findRequest(id);
  checkVisibility(request, user);

  if (
    user.role === "USER" &&
    !request.user._id.equals(user._id)
  ) {
    const error = new Error(
      "Access denied: you can only access your own requests"
    );
    error.statusCode = 403;
    throw error;
  }

  return request;
};

const updateDraft = async (id, user, body) => {
  const request = await findRequest(id);
  checkVisibility(request, user);
  checkOwner(request, user);

  checkStatus(
    request,
    "DRAFT",
    "Only DRAFT requests can be edited"
  );

  const keys = Object.keys(body || {});

  if (keys.length === 0) {
    const error = new Error("No fields provided to update");
    error.statusCode = 400;
    throw error;
  }

  if (keys.some((key) => !editableFields.includes(key))) {
    const error = new Error(
      "Only loanType, amount, tenureMonths and purpose can be edited"
    );
    error.statusCode = 400;
    throw error;
  }

  keys.forEach((key) => {
    request[key] = body[key];
  });

  await request.save();
  return findRequest(id);
};

const submitDraft = async (id, user) => {
  const request = await findRequest(id);
  checkVisibility(request, user);
  checkOwner(request, user);

  checkStatus(
    request,
    "DRAFT",
    "Only DRAFT requests can be submitted"
  );

  request.status = "PENDING";
  request.submittedAt = new Date();

  await request.save();
  return findRequest(id);
};

const discardDraft = async (id, user) => {
  const request = await findRequest(id);
  checkVisibility(request, user);
  checkOwner(request, user);

  checkStatus(
    request,
    "DRAFT",
    "Only DRAFT requests can be discarded"
  );

  request.isDeleted = true;
  request.deletedAt = new Date();

  await request.save();
};

const cancelRequest = async (id, user) => {
  const request = await findRequest(id);
  checkVisibility(request, user);
  checkOwner(request, user);

  checkStatus(
    request,
    "PENDING",
    "Only PENDING requests can be cancelled"
  );

  request.status = "CANCELLED";
  await request.save();

  return findRequest(id);
};

const decideRequest = async (id, admin, body) => {
  const request = await findRequest(id);
  checkVisibility(request, admin);

  checkStatus(
    request,
    "PENDING",
    "Only PENDING requests can be approved or rejected"
  );

  const { status, remarks } = body;

  if (!["APPROVED", "REJECTED"].includes(status)) {
    const error = new Error("Status must be APPROVED or REJECTED");
    error.statusCode = 400;
    throw error;
  }

  if (status === "REJECTED" && !String(remarks || "").trim()) {
    const error = new Error(
      "Remarks are required when rejecting a request"
    );
    error.statusCode = 400;
    throw error;
  }

  if (remarks && String(remarks).length > 300) {
    const error = new Error("Remarks cannot exceed 300 characters");
    error.statusCode = 400;
    throw error;
  }

  request.status = status;
  request.reviewedBy = admin._id;
  request.reviewedAt = new Date();
  request.remarks = String(remarks || "").trim();

  await request.save();
  return findRequest(id);
};

module.exports = {
  createDraft,
  getMyRequests,
  getAllRequests,
  getOneRequest,
  updateDraft,
  submitDraft,
  discardDraft,
  cancelRequest,
  decideRequest,
};
