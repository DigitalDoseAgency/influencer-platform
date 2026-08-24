import { YoutubeAccount } from "../models/youtubeAccount.model.js";
import { InfluencerProfile } from "../models/influencerProfile.model.js";
import mongoose from "mongoose";

/**
 * Extracts a YouTube handle, channel ID, or search term from user input or URL.
 */
export const parseYouTubeIdentifier = (input = "") => {
  if (!input || typeof input !== "string") return "";
  let trimmed = input.trim();

  // 1. Check for standard YouTube channel URLs
  // Matches: https://www.youtube.com/channel/UCxxxxxxxxxxxxxxxxxxxxxx
  const channelIdMatch = trimmed.match(
    /(?:https?:\/\/)?(?:www\.)?youtube\.com\/channel\/([a-zA-Z0-9_-]{24})/i,
  );
  if (channelIdMatch && channelIdMatch[1]) {
    return { type: "id", value: channelIdMatch[1] };
  }

  // Matches: https://www.youtube.com/@ChannelHandle or youtube.com/@handle
  const handleUrlMatch = trimmed.match(
    /(?:https?:\/\/)?(?:www\.)?youtube\.com\/@([a-zA-Z0-9_.-]+)/i,
  );
  if (handleUrlMatch && handleUrlMatch[1]) {
    return { type: "handle", value: `@${handleUrlMatch[1]}` };
  }

  // Matches: https://www.youtube.com/c/CustomName or /user/UserName
  const customUrlMatch = trimmed.match(
    /(?:https?:\/\/)?(?:www\.)?youtube\.com\/(?:c|user)\/([a-zA-Z0-9_.-]+)/i,
  );
  if (customUrlMatch && customUrlMatch[1]) {
    return { type: "username", value: customUrlMatch[1] };
  }

  // 2. Direct Channel ID format (24 characters starting with UC)
  if (/^UC[a-zA-Z0-9_-]{22}$/.test(trimmed)) {
    return { type: "id", value: trimmed };
  }

  // 3. Direct Handle format starting with @
  if (trimmed.startsWith("@")) {
    return { type: "handle", value: trimmed };
  }

  // 4. Default fallback: treat as handle if no spaces, or search term
  if (!trimmed.includes(" ") && !trimmed.includes("/")) {
    return { type: "handle", value: `@${trimmed.replace(/^@/, "")}` };
  }

  return { type: "search", value: trimmed };
};

/**
 * Core Service: Fetch YouTube Channel details, statistics, and recent videos using YouTube Data API v3
 */
export const fetchYouTubeChannelData = async (rawIdentifier) => {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    throw new Error(
      "YOUTUBE_API_KEY is not configured in server environment variables.",
    );
  }

  const parsed = parseYouTubeIdentifier(rawIdentifier);
  if (!parsed || !parsed.value) {
    throw new Error("Invalid YouTube channel identifier or URL provided.");
  }

  let channelItem = null;

  // Strategy A: Query by ID
  if (parsed.type === "id") {
    const url = `https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics,contentDetails,brandingSettings&id=${encodeURIComponent(
      parsed.value,
    )}&key=${apiKey}`;
    const res = await fetch(url);
    const data = await res.json();
    if (data.error) {
      throw new Error(`YouTube API Error: ${data.error.message}`);
    }
    if (data.items && data.items.length > 0) {
      channelItem = data.items[0];
    }
  }

  // Strategy B: Query by Handle (e.g., @MrBeast)
  if (!channelItem && (parsed.type === "handle" || parsed.type === "username")) {
    const handleClean = parsed.value.replace(/^@/, "");
    // Try forHandle parameter
    const urlHandle = `https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics,contentDetails,brandingSettings&forHandle=${encodeURIComponent(
      handleClean,
    )}&key=${apiKey}`;
    const res = await fetch(urlHandle);
    const data = await res.json();

    if (data.items && data.items.length > 0) {
      channelItem = data.items[0];
    } else {
      // Try forUsername parameter
      const urlUsername = `https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics,contentDetails,brandingSettings&forUsername=${encodeURIComponent(
        handleClean,
      )}&key=${apiKey}`;
      const resU = await fetch(urlUsername);
      const dataU = await resU.json();
      if (dataU.items && dataU.items.length > 0) {
        channelItem = dataU.items[0];
      }
    }
  }

  // Strategy C: Search channel by query if not found yet
  if (!channelItem) {
    const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=channel&maxResults=1&q=${encodeURIComponent(
      parsed.value,
    )}&key=${apiKey}`;
    const sRes = await fetch(searchUrl);
    const sData = await sRes.json();
    if (sData.error) {
      throw new Error(`YouTube API Error: ${sData.error.message}`);
    }

    if (sData.items && sData.items.length > 0) {
      const foundId =
        sData.items[0].id?.channelId || sData.items[0].snippet?.channelId;
      if (foundId) {
        const cUrl = `https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics,contentDetails,brandingSettings&id=${encodeURIComponent(
          foundId,
        )}&key=${apiKey}`;
        const cRes = await fetch(cUrl);
        const cData = await cRes.json();
        if (cData.items && cData.items.length > 0) {
          channelItem = cData.items[0];
        }
      }
    }
  }

  if (!channelItem) {
    throw new Error(
      `No YouTube channel found matching "${rawIdentifier}". Please verify the channel handle, ID, or URL.`,
    );
  }

  // Parse Channel Metadata
  const snippet = channelItem.snippet || {};
  const statistics = channelItem.statistics || {};
  const branding = channelItem.brandingSettings || {};
  const contentDetails = channelItem.contentDetails || {};

  const channelId = channelItem.id;
  const title = snippet.title || "";
  const customUrl = snippet.customUrl || "";
  const handle = customUrl.startsWith("@")
    ? customUrl
    : customUrl
    ? `@${customUrl}`
    : `@${title.replace(/\s+/g, "").toLowerCase()}`;
  const description = snippet.description || "";
  const publishedAt = snippet.publishedAt ? new Date(snippet.publishedAt) : null;
  const country = snippet.country || "";

  // Best available Avatar / Thumbnail
  const thumbnailUrl =
    snippet.thumbnails?.high?.url ||
    snippet.thumbnails?.medium?.url ||
    snippet.thumbnails?.default?.url ||
    "";

  // Channel Banner
  const bannerUrl =
    branding.image?.bannerExternalUrl ||
    branding.image?.bannerImageUrl ||
    branding.image?.bannerMobileHdImageUrl ||
    "";

  // Core Statistics
  const subscriberCount = Number(statistics.subscriberCount) || 0;
  const viewCount = Number(statistics.viewCount) || 0;
  const videoCount = Number(statistics.videoCount) || 0;
  const hiddenSubscriberCount = Boolean(statistics.hiddenSubscriberCount);

  // Fetch Recent Videos from Uploads Playlist
  let recentVideos = [];
  let avgViews = 0;
  let avgLikes = 0;
  let avgComments = 0;
  let engagementRate = 0;

  const uploadsPlaylistId = contentDetails.relatedPlaylists?.uploads;

  if (uploadsPlaylistId) {
    try {
      const playlistUrl = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&maxResults=8&playlistId=${encodeURIComponent(
        uploadsPlaylistId,
      )}&key=${apiKey}`;
      const plRes = await fetch(playlistUrl);
      const plData = await plRes.json();

      if (plData.items && plData.items.length > 0) {
        const videoIds = plData.items
          .map((item) => item.contentDetails?.videoId)
          .filter(Boolean)
          .join(",");

        if (videoIds) {
          const videoUrl = `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics,contentDetails&id=${encodeURIComponent(
            videoIds,
          )}&key=${apiKey}`;
          const vRes = await fetch(videoUrl);
          const vData = await vRes.json();

          if (vData.items && vData.items.length > 0) {
            let totalRecentViews = 0;
            let totalRecentLikes = 0;
            let totalRecentComments = 0;

            recentVideos = vData.items.map((v) => {
              const vSnippet = v.snippet || {};
              const vStats = v.statistics || {};
              const vViews = Number(vStats.viewCount) || 0;
              const vLikes = Number(vStats.likeCount) || 0;
              const vComments = Number(vStats.commentCount) || 0;

              totalRecentViews += vViews;
              totalRecentLikes += vLikes;
              totalRecentComments += vComments;

              return {
                videoId: v.id,
                title: vSnippet.title || "",
                description: vSnippet.description || "",
                publishedAt: vSnippet.publishedAt
                  ? new Date(vSnippet.publishedAt)
                  : null,
                thumbnailUrl:
                  vSnippet.thumbnails?.maxres?.url ||
                  vSnippet.thumbnails?.high?.url ||
                  vSnippet.thumbnails?.medium?.url ||
                  vSnippet.thumbnails?.default?.url ||
                  `https://img.youtube.com/vi/${v.id}/hqdefault.jpg`,
                viewCount: vViews,
                likeCount: vLikes,
                commentCount: vComments,
                duration: v.contentDetails?.duration || "",
                url: `https://www.youtube.com/watch?v=${v.id}`,
              };
            });

            const count = recentVideos.length;
            if (count > 0) {
              avgViews = Math.round(totalRecentViews / count);
              avgLikes = Math.round(totalRecentLikes / count);
              avgComments = Math.round(totalRecentComments / count);

              if (avgViews > 0) {
                engagementRate = Number(
                  (((avgLikes + avgComments) / avgViews) * 100).toFixed(2),
                );
              } else if (subscriberCount > 0) {
                engagementRate = Number(
                  (((avgLikes + avgComments) / subscriberCount) * 100).toFixed(2),
                );
              }
            }
          }
        }
      }
    } catch (vidErr) {
      console.warn("Could not fetch recent video uploads:", vidErr.message);
    }
  }

  // If average views couldn't be calculated from recent videos, estimate baseline from channel views/video count
  if (avgViews === 0 && videoCount > 0 && viewCount > 0) {
    avgViews = Math.round(viewCount / videoCount);
  }

  return {
    channelId,
    title,
    handle,
    customUrl,
    description,
    publishedAt,
    thumbnailUrl,
    bannerUrl,
    country,
    subscriberCount,
    viewCount,
    videoCount,
    hiddenSubscriberCount,
    avgViews,
    avgLikes,
    avgComments,
    engagementRate,
    recentVideos,
  };
};

/**
 * GET /api/v1/youtube/preview
 * Search or preview YouTube channel details before connecting
 * Query params: ?identifier=@handle or ?identifier=UC... or ?identifier=https://youtube.com/...
 */
export const previewYouTubeChannel = async (req, res) => {
  try {
    const identifier = req.query.identifier || req.body.identifier;
    if (!identifier) {
      return res.status(400).json({
        success: false,
        message: "Please provide a YouTube handle, channel ID, or URL to preview.",
      });
    }

    const channelData = await fetchYouTubeChannelData(identifier);

    return res.status(200).json({
      success: true,
      data: channelData,
    });
  } catch (error) {
    console.error("Error previewing YouTube channel:", error);
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to preview YouTube channel.",
    });
  }
};

/**
 * POST /api/v1/youtube/connect
 * Connect and link a verified YouTube channel to the authenticated influencer's account
 */
export const connectYouTubeChannel = async (req, res) => {
  try {
    const userId = req.user?._id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized request. Influencer login required.",
      });
    }

    const { identifier } = req.body;
    if (!identifier) {
      return res.status(400).json({
        success: false,
        message:
          "Please provide a YouTube channel handle, URL, or Channel ID to connect.",
      });
    }

    // 1. Fetch live channel data from YouTube Data API v3
    const channelData = await fetchYouTubeChannelData(identifier);

    // 2. Check if this YouTube Channel ID is already connected by another user
    const existingChannel = await YoutubeAccount.findOne({
      channelId: channelData.channelId,
      userId: { $ne: userId },
      isConnected: true,
    });

    if (existingChannel) {
      return res.status(400).json({
        success: false,
        message:
          "This YouTube channel is already connected to another creator account.",
      });
    }

    // 3. Upsert YoutubeAccount in database
    const youtubeAccount = await YoutubeAccount.findOneAndUpdate(
      { userId },
      {
        $set: {
          ...channelData,
          userId,
          isConnected: true,
          lastSyncedAt: new Date(),
        },
      },
      { new: true, upsert: true, runValidators: true },
    );

    return res.status(200).json({
      success: true,
      message: `YouTube channel "${channelData.title}" connected successfully!`,
      data: youtubeAccount,
    });
  } catch (error) {
    console.error("Error connecting YouTube channel:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to connect YouTube channel.",
    });
  }
};

/**
 * GET /api/v1/youtube/status
 * Get connection status and live metrics for current authenticated influencer
 */
export const getYouTubeStatus = async (req, res) => {
  try {
    const userId = req.user?._id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        connected: false,
        message: "Unauthorized request",
      });
    }

    const account = await YoutubeAccount.findOne({ userId, isConnected: true });

    if (!account) {
      return res.status(200).json({
        success: true,
        connected: false,
        data: null,
      });
    }

    return res.status(200).json({
      success: true,
      connected: true,
      data: account,
    });
  } catch (error) {
    console.error("Error fetching YouTube status:", error);
    return res.status(500).json({
      success: false,
      connected: false,
      message: "Internal server error while checking YouTube status",
    });
  }
};

/**
 * POST /api/v1/youtube/sync
 * Re-fetch live metrics and latest videos from YouTube API v3
 */
export const syncYouTubeData = async (req, res) => {
  try {
    const userId = req.user?._id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized request",
      });
    }

    const account = await YoutubeAccount.findOne({ userId, isConnected: true });
    if (!account || !account.channelId) {
      return res.status(404).json({
        success: false,
        message: "No connected YouTube channel found to synchronize.",
      });
    }

    // Re-fetch channel data using its verified channel ID
    const freshData = await fetchYouTubeChannelData(account.channelId);

    const updatedAccount = await YoutubeAccount.findOneAndUpdate(
      { userId },
      {
        $set: {
          ...freshData,
          isConnected: true,
          lastSyncedAt: new Date(),
        },
      },
      { new: true },
    );

    return res.status(200).json({
      success: true,
      message: "YouTube channel metrics synchronized successfully!",
      data: updatedAccount,
    });
  } catch (error) {
    console.error("Error syncing YouTube metrics:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to synchronize YouTube metrics.",
    });
  }
};

/**
 * POST /api/v1/youtube/disconnect
 * Disconnect YouTube Channel from influencer profile
 */
export const disconnectYouTubeChannel = async (req, res) => {
  try {
    const userId = req.user?._id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized request",
      });
    }

    await YoutubeAccount.findOneAndUpdate(
      { userId },
      { $set: { isConnected: false } },
    );

    return res.status(200).json({
      success: true,
      message: "YouTube channel unlinked successfully.",
    });
  } catch (error) {
    console.error("Error disconnecting YouTube channel:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to disconnect YouTube channel.",
    });
  }
};

/**
 * GET /api/v1/youtube/channel/:userId
 * Public / authenticated endpoint to retrieve creator's YouTube channel and recent videos
 */
export const getYouTubeChannelByUserId = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID format.",
      });
    }

    const account = await YoutubeAccount.findOne({
      userId,
      isConnected: true,
    }).lean();

    if (!account) {
      return res.status(200).json({
        success: true,
        data: null,
      });
    }

    return res.status(200).json({
      success: true,
      data: account,
    });
  } catch (error) {
    console.error("Error fetching YouTube channel by user ID:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve YouTube channel data.",
    });
  }
};
