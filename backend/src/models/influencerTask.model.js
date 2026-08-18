import mongoose from "mongoose";

const influencerTaskSchema = new mongoose.Schema(
  {
    campaignId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Campaigns",
    },
    influencerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Users",
      required: [true, "Influencer ID is required"],
    },
    collaborationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Collaborations",
      required: [true, "Collaboration ID is required"],
    },
    title: {
      type: String,
      default: "",
      trim: true,
    },
    // Array of dynamic platform + URL submissions
    submissions: [
      {
        platform: {
          type: String,
          default: "",
          trim: true,
        },
        url: {
          type: String,
          default: "",
          trim: true,
        },
      },
    ],
    // Primary / fallback fields for single-platform backwards compatibility
    status: {
      type: String,
      enum: {
        values: [
          "pending",
          "in_progress",
          "submitted",
          "approved",
          "rejected",
          "revision_requested",
          "completed",
        ],
        message: "{VALUE} is not a valid task status",
      },
      default: "pending",
    },
    submitDate: {
      type: Date,
    },
    feedback: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

export const InfluencerTask = mongoose.model(
  "InfluencerTasks",
  influencerTaskSchema,
);

export default InfluencerTask;
