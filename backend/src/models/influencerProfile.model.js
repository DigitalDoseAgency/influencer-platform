import mongoose from "mongoose";

const influencerProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Users",
      required: true,
      unique: true,
    },
    bio: {
      type: String,
      default: "",
      trim: true,
    },
    category: {
      type: [String],
      default: [],
    },
    location: {
      type: String,
      default: "",
      trim: true,
    },
    languages: {
      type: [String],
      default: [],
    },
    facebook: {
      followers: {
        type: Number,
        default: 0,
      },
    },
    profileImage: {
      type: String,
      default: "",
    },
    pricing: {
      post: {
        type: Number,
        default: 0,
      },
      reel: {
        type: Number,
        default: 0,
      },
      story: {
        type: Number,
        default: 0,
      },
    },
    availability: {
      type: Boolean,
      default: true,
    },
    verification: {
      type: String,
      enum: {
        values: ["pending", "verified", "rejected"],
      },
      default: "pending",
    },
    work: [
      {
        title: {
          type: String,
          default: "",
          trim: true,
        },
        platform: {
          type: String,
          default: "Instagram",
          trim: true,
        },
        url: {
          type: String,
          default: "",
          trim: true,
        },
      },
    ],
  },
  {
    timestamps: true,
  },
);

export const InfluencerProfile = mongoose.model(
  "InfluencerProfile",
  influencerProfileSchema,
);

export default InfluencerProfile;
