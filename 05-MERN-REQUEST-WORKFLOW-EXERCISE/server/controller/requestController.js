
const service = require("../service/requestServices");

const createDraft = async (req, res, next) => {
  try {
    const request = await service.createDraft(req.user._id, req.body);

    res.status(201).json({
      success: true,
      message: "Draft created successfully",
      data: { request },
    });
  } catch (error) {
    next(error);
  }
};

const getMyRequests = async (req, res, next) => {
  try {
    const requests = await service.getMyRequests(req.user._id);

    res.status(200).json({
      success: true,
      message: "Requests fetched successfully",
      count: requests.length,
      data: { requests },
    });
  } catch (error) {
    next(error);
  }
};

const getAllRequests = async (req, res, next) => {
  try {
    const requests = await service.getAllRequests();

    res.status(200).json({
      success: true,
      message: "Requests fetched successfully",
      count: requests.length,
      data: { requests },
    });
  } catch (error) {
    next(error);
  }
};

const getOneRequest = async (req, res, next) => {
  try {
    const request = await service.getOneRequest(req.params.id, req.user);

    res.status(200).json({
      success: true,
      message: "Request fetched successfully",
      data: { request },
    });
  } catch (error) {
    next(error);
  }
};

const updateDraft = async (req, res, next) => {
  try {
    await service.updateDraft(req.params.id, req.user, req.body);

    res.status(200).json({
      success: true,
      message: "Draft updated successfully",
    });
  } catch (error) {
    next(error);
  }
};

const submitDraft = async (req, res, next) => {
  try {
    await service.submitDraft(req.params.id, req.user);

    res.status(200).json({
      success: true,
      message: "Request submitted successfully",
    });
  } catch (error) {
    next(error);
  }
};

const discardDraft = async (req, res, next) => {
  try {
    await service.discardDraft(req.params.id, req.user);

    res.status(200).json({
      success: true,
      message: "Draft discarded successfully",
    });
  } catch (error) {
    next(error);
  }
};

const cancelRequest = async (req, res, next) => {
  try {
    await service.cancelRequest(req.params.id, req.user);

    res.status(200).json({
      success: true,
      message: "Request cancelled successfully",
    });
  } catch (error) {
    next(error);
  }
};

const decideRequest = async (req, res, next) => {
  try {
    const request = await service.decideRequest(
      req.params.id,
      req.user,
      req.body
    );

    res.status(200).json({
      success: true,
      message:
        request.status === "APPROVED"
          ? "Request approved successfully"
          : "Request rejected successfully",
      data: { request },
    });
  } catch (error) {
    next(error);
  }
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
