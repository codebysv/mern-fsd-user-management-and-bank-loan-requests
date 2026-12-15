
const Request = require("../model/requestSchema");

const createRequest = async (data) => {
  return await Request.create(data);
};

const getMyRequests = async (userId) => {
  return await Request.find({ user: userId }).sort({ createdAt: -1 });
};

const getAllRequests = async () => {
  return await Request.find()
    .populate("user", "name email role")
    .populate("reviewedBy", "name email")
    .sort({ createdAt: -1 });
};

const getRequestById = async (id) => {
  return await Request.findById(id)
    .populate("user", "name email role")
    .populate("reviewedBy", "name email");
};

const updateRequest = async (request, updates) => {
  Object.assign(request, updates);
  return await request.save();
};

const cancelRequest = async (request) => {
  request.status = "CANCELLED";
  return await request.save();
};

const decideRequest = async (request, status, remarks, adminId) => {
  request.status = status;
  request.remarks = remarks || undefined;
  request.reviewedBy = adminId;
  request.reviewedAt = new Date();

  return await request.save();
};

const getRequestsByUser = async (userId) => {
  return await Request.find({ user: userId })
    .sort({ createdAt: -1 });
};

module.exports = {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequestById,
  updateRequest,
  cancelRequest,
  decideRequest,
  getRequestsByUser
};
