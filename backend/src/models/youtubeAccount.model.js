import mongoose from "mongoose";

const youtubeAccountSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Users",
      required: [true, "User ID is required"],
      unique: true,
      index: true,
    },
    channelId: {
      type: String,
      required: [true, "YouTube Channel ID is required"],
      unique: true,
      index: true,
      trim: true,
    },
    title: {
      type: String,
      default: "",
      trim: true,
    },
    handle: {
      type: String,
      default: "",
      trim: true,
      index: true,
    },
    customUrl: {
      type: String,
      default: "",
      trim: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    publishedAt: {
      type: Date,
    },
    thumbnailUrl: {
      type: String,
      default: "",
    },
    bannerUrl: {
      type: String,
      default: "",
    },
    country: {
      type: String,
      default: "",
      trim: true,
    },
    subscriberCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    viewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    videoCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    hiddenSubscriberCount: {
      type: Boolean,
      default: false,
    },
    avgViews: {
      type: Number,
      default: 0,
      min: 0,
    },
    avgLikes: {
      type: Number,
      default: 0,
      min: 0,
    },
    avgComments: {
      type: Number,
      default: 0,
      min: 0,
    },
    engagementRate: {
      type: Number,
      default: 0,
      min: 0,
    },
    recentVideos: [
      {
        videoId: {
          type: String,
          required: true,
        },
        title: {
          type: String,
          default: "",
        },
        description: {
          type: String,
          default: "",
        },
        publishedAt: {
          type: Date,
        },
        thumbnailUrl: {
          type: String,
          default: "",
        },
        viewCount: {
          type: Number,
          default: 0,
        },
        likeCount: {
          type: Number,
          default: 0,
        },
        commentCount: {
          type: Number,
          default: 0,
        },
        duration: {
          type: String,
          default: "",
        },
        url: {
          type: String,
          default: "",
        },
      },
    ],
    isConnected: {
      type: Boolean,
      default: true,
      index: true,
    },
    lastSyncedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  },
);

export const YoutubeAccount = mongoose.model(
  "YoutubeAccount",
  youtubeAccountSchema,
);

export default YoutubeAccount;
