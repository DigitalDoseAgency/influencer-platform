import mongoose from "mongoose";

const campaignApplicationSchema = new mongoose.Schema(
  {
    campaignId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Campaigns",
      required: [true, "Campaign ID is required"],
    },
    influencerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Users",
      required: [true, "Influencer ID is required"],
    },
    message: {
      type: String,
      default: "",
      trim: true,
    },
    pitch: {
      type: String,
      default: "",
      trim: true,
    },
    proposedDeliverables: {
      type: String,
      default: "",
      trim: true,
    },
    proposedPrice: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: {
        values: ["pending", "shortlisted", "accepted", "rejected", "withdrawn"],
      },
      default: "pending",
      required: true,
    },
    rejectionReason: {
      type: String,
      default: "",
      trim: true,
    },
    rejectedAt: {
      type: Date,
    },
    appliedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  },
);

export const CampaignApplication = mongoose.model(
  "CampaignApplications",
  campaignApplicationSchema,
);

export default CampaignApplication;
