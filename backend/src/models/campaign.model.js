import mongoose from "mongoose";

const campaignSchema = new mongoose.Schema(
  {
    brandId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Users",
      required: [true, "Brand ID is required"],
    },
    name: {
      type: String,
      required: [true, "Campaign name is required"],
      trim: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    category: {
      type: String,
      default: "",
      trim: true,
    },
    budget: {
      min: {
        type: Number,
        default: 0,
      },
      max: {
        type: Number,
        default: 0,
      },
    },
    platforms: {
      type: [String],
      default: [],
    },
    contentTypes: {
      type: [String],
      default: [],
    },
    requirements: {
      type: String,
      default: "",
      trim: true,
    },
    targetAudience: {
      type: String,
      default: "",
      trim: true,
    },
    startDate: {
      type: Date,
    },
    endDate: {
      type: Date,
    },
    applicationDeadline: {
      type: Date,
    },
    status: {
      type: String,
      enum:  ["draft", "active", "paused", "completed"],
      default: "draft",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

export const Campaign = mongoose.model("Campaigns", campaignSchema);

export default Campaign;
