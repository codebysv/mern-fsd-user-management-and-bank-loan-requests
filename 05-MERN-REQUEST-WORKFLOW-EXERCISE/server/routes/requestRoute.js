
const express = require("express");
const router = express.Router();

const { protect, authorize } = require("../middleware/authMiddleware");

const {
  createDraft,
  getMyRequests,
  getAllRequests,
  getOneRequest,
  updateDraft,
  submitDraft,
  discardDraft,
  cancelRequest,
  decideRequest,
} = require("../controller/requestController");

router.use(protect);

router.post("/", authorize("USER"), createDraft);

router.get("/my", authorize("USER"), getMyRequests);
router.get("/", authorize("ADMIN"), getAllRequests);

router.patch("/:id/submit", submitDraft);
router.delete("/:id", discardDraft);
router.patch("/:id/cancel", cancelRequest);

router.patch("/:id/status", authorize("ADMIN"), decideRequest);

router.patch("/:id", updateDraft);

router.get("/:id", getOneRequest);

module.exports = router;
