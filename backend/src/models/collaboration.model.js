import mongoose from "mongoose";

const collaborationSchema = new mongoose.Schema(
  {
    campaignId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Campaigns",
      required: [true, "Campaign ID is required"],
    },
    brandId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Users",
      required: [true, "Brand ID is required"],
    },
    influencerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Users",
      required: [true, "Influencer ID is required"],
    },
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CampaignApplications",
    },
    agreedAmount: {
      type: Number,
      default: 0,
    },
    startDate: {
      type: Date,
    },
    endDate: {
      type: Date,
    },
    status: {
      type: String,
      enum: {
        values: [
          "active",
          "submitted",
          "approved",
          "completed",
          "rejected",
          "cancelled",
        ],
        message: "{VALUE} is not a valid status",
      },
      default: "active",
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: {
        values: ["pending", "in_escrow", "released", "paid", "refunded"],
        message: "{VALUE} is not a valid payment status",
      },
      default: "pending",
    },
    paidAt: {
      type: Date,
    },
    finalAmount: {
      type: Number,
      min: [0, "Final amount cannot be negative"],
    },
    completionNotes: {
      type: String,
      default: "",
      trim: true,
    },
    completedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  },
);

export const Collaboration = mongoose.model(
  "Collaborations",
  collaborationSchema,
);

export default Collaboration;
