import mongoose from "mongoose";

const instagramAccountSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Users",
      required: [true, "User ID is required"],
      unique: true, // Note: unique creates the index automatically
    },
    instagramId: {
      type: String,
      required: [true, "Instagram account ID is required"],
      index: true,
      trim: true,
    },
    username: {
      type: String,
      default: "",
      trim: true,
      lowercase: true,
      index: true,
    },
    name: {
      type: String,
      default: "",
      trim: true,
    },
    profilePictureUrl: {
      type: String,
      default: "",
    },
    biography: {
      type: String,
      default: "",
      trim: true,
    },
    website: {
      type: String,
      default: "",
      trim: true,
    },
    followersCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    followsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    mediaCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    accessToken: {
      type: String,
      required: [true, "Access token is required"],
      select: false, // Hidden by default in queries
    },
    tokenType: {
      type: String,
      default: "bearer",
    },
    tokenExpiresAt: {
      type: Date,
    },
    pageId: {
      type: String,
      default: "",
      trim: true,
    },
    pageName: {
      type: String,
      default: "",
      trim: true,
    },
    accountType: {
      type: String,
      enum: ["BUSINESS", "CREATOR", "PERSONAL"],
      default: "BUSINESS",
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
    isConnected: {
      type: Boolean,
      default: true,
      index: true,
    },
    lastSyncedAt: {
      type: Date,
      default: Date.now,
    },
    insights: {
      impressions: {
        type: Number,
        default: 0,
        min: 0,
      },
      reach: {
        type: Number,
        default: 0,
        min: 0,
      },
      profileViews: {
        type: Number,
        default: 0,
        min: 0,
      },
      totalViews: {
        type: Number,
        default: 0,
        min: 0,
      },
      mediaCountEvaluated: {
        type: Number,
        default: 0,
        min: 0,
      },
    },
    timeSeriesInsights: [
      {
        date: {
          type: String, // 'YYYY-MM-DD'
          required: true,
        },
        reach: {
          type: Number,
          default: 0,
        },
        impressions: {
          type: Number,
          default: 0,
        },
        profileViews: {
          type: Number,
          default: 0,
        },
        views: {
          type: Number,
          default: 0,
        },
        likes: {
          type: Number,
          default: 0,
        },
        comments: {
          type: Number,
          default: 0,
        },
        followers: {
          type: Number,
          default: 0,
        },
      },
    ],
    recentMedia: [
      {
        id: String,
        caption: String,
        mediaType: String,
        mediaUrl: String,
        permalink: String,
        thumbnailUrl: String,
        timestamp: Date,
        likeCount: {
          type: Number,
          default: 0,
        },
        commentsCount: {
          type: Number,
          default: 0,
        },
        views: {
          type: Number,
          default: 0,
        },
        reach: {
          type: Number,
          default: 0,
        },
        impressions: {
          type: Number,
          default: 0,
        },
      },
    ],
  },
  {
    timestamps: true,
  },
);

export const InstagramAccount = mongoose.model(
  "InstagramAccount",
  instagramAccountSchema,
);

export default InstagramAccount;
