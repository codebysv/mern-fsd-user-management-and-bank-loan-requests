
const mongoose = require("mongoose");

const requestSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    loanType: {
      type: String,
      required: [true, "Loan type is required"],
      enum: ["HOME", "PERSONAL", "EDUCATION", "VEHICLE"],
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [10000, "Minimum loan amount is 10000"],
      max: [10000000, "Maximum loan amount is 10000000"],
    },
    tenureMonths: {
      type: Number,
      required: [true, "Tenure is required"],
      min: [6, "Minimum tenure is 6 months"],
      max: [360, "Maximum tenure is 360 months"],
      validate: {
        validator: Number.isInteger,
        message: "Tenure must be a whole number",
      },
    },
    purpose: {
      type: String,
      required: [true, "Purpose is required"],
      trim: true,
      minlength: [10, "Purpose must be at least 10 characters"],
      maxlength: [200, "Purpose cannot exceed 200 characters"],
    },
    status: {
      type: String,
      enum: ["DRAFT", "PENDING", "APPROVED", "REJECTED", "CANCELLED"],
      default: "DRAFT",
    },
    submittedAt: {
      type: Date,
      default: null,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    remarks: {
      type: String,
      trim: true,
      maxlength: [300, "Remarks cannot exceed 300 characters"],
      default: "",
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Request", requestSchema);
