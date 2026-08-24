import jwt from "jsonwebtoken";
import crypto from "crypto";
import { InstagramAccount } from "../models/instagramAccount.model.js";
import { User } from "../models/user.model.js";
import { encrypt, decrypt } from "../utils/encryption.js";

// Official default scope for Business Login for Instagram
// Default to 'instagram_basic' for profile & metrics. Additional scopes (e.g. messaging, publishing) can be set via INSTAGRAM_SCOPES in .env
const DEFAULT_INSTAGRAM_SCOPES =
  "instagram_basic,instagram_content_publish,instagram_manage_comments,instagram_manage_messages,public_profile";

/**
 * Initiates the Instagram Business/Creator OAuth authorization URL for Influencers
 * Meta Official Doc: Step 1. Get authorization (https://www.instagram.com/oauth/authorize)
 */
export async function getAuthURL(req, res) {
  try {
    // 1. Role Check: Only Influencers can connect Instagram
    if (!req.user || req.user.role !== "influencer") {
      return res.status(403).json({
        success: false,
        message:
          "Forbidden: Only Influencers can connect an Instagram account.",
      });
    }

    const { origin, json, force_reauth } = req.query;

    const clientOrigin = origin;

    const state = jwt.sign(
      {
        userId: req.user._id.toString(),
        role: "influencer",
        origin: clientOrigin,
        nonce: crypto.randomBytes(16).toString("hex"),
      },
      process.env.ACCESS_TOKEN_SECRET,
      {
        expiresIn: "15m",
      },
    );

    // 3. Official Business Login Scopes
    const scopes =
      "instagram_business_basic,instagram_business_content_publish,instagram_business_manage_messages,instagram_business_manage_comments,public_profile";

    // const authUrl = `https://www.instagram.com/oauth/authorize?client_id=${process.env.INSTAGRAM_APP_ID}&redirect_uri=${process.env.INSTAGRAM_REDIRECT_URI}&response_type=code&scope=public_profile&state=${state}`;
    const authUrl = `https://www.instagram.com/oauth/authorize?force_reauth=true&client_id=1053864887263523&redirect_uri=https://influencer.madosemedia.com/api/v1/instagram/callback&response_type=code&scope=instagram_business_basic%2Cinstagram_business_manage_messages%2Cinstagram_business_manage_comments%2Cinstagram_business_content_publish%2Cinstagram_business_manage_insights`;
    if (json === "true" || req.headers.accept?.includes("application/json")) {
      return res.status(200).json({
        success: true,
        authUrl,
      });
    }

    return res.redirect(authUrl);
  } catch (error) {
    console.error("Error in getAuthURL:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error while generating Instagram OAuth URL",
      error: error.message,
    });
  }
}

/**
 * Handles the Instagram OAuth callback:
 * Step 2: Exchanges authorization code for Short-Lived Access Token via POST https://api.instagram.com/oauth/access_token
 * Step 3: Exchanges Short-Lived Access Token for Long-Lived Token via GET https://graph.instagram.com/access_token
 * Step 4: Queries Instagram Profile via GET https://graph.instagram.com/me
 * Step 5: Encrypts and persists credentials in MongoDB
 */
export async function handleOAuthCallback(req, res) {
  let clientOrigin = process.env.CLIENT_URL;

  try {
    const { code, state, error, error_description, error_reason } = req.query;

    // 1. Decode state if present to identify client origin and user session
    let decodedState = null;
    if (state) {
      try {
        decodedState = jwt.verify(state, process.env.ACCESS_TOKEN_SECRET);
        if (decodedState?.origin) {
          clientOrigin = decodedState.origin;
        }
      } catch (err) {
        console.warn(
          "Could not verify state token during callback:",
          err.message,
        );
      }
    }

    // 2. Handle user cancellation or OAuth error from Meta
    if (error || error_description || error_reason) {
      const errorMsg =
        error_description ||
        error_reason ||
        error ||
        "Instagram authorization was cancelled or failed.";
      console.warn("Instagram OAuth returned error:", errorMsg);
      return res.redirect(
        `${clientOrigin}/influencer/profile?instagram_error=${encodeURIComponent(
          errorMsg,
        )}`,
      );
    }

    // 3. Validate required authorization code
    if (!code) {
      return res.redirect(
        `${clientOrigin}/influencer/profile?instagram_error=${encodeURIComponent(
          "Invalid authorization response from Instagram: missing code.",
        )}`,
      );
    }

    // Resolve target userId from state, cookie, or database
    let targetUserId = decodedState?.userId;
    if (!targetUserId) {
      const token =
        req.cookies?.accessToken ||
        req.header("Authorization")?.replace("Bearer ", "");
      if (token) {
        try {
          const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
          targetUserId = decoded._id;
        } catch (tokErr) {}
      }
    }

    if (!targetUserId) {
      const activeInfluencer = await User.findOne({ role: "influencer" });
      if (activeInfluencer) {
        targetUserId = activeInfluencer._id.toString();
      }
    }

    if (!targetUserId) {
      return res.redirect(
        `${clientOrigin}/influencer/profile?instagram_error=${encodeURIComponent(
          "Could not identify logged-in Influencer account.",
        )}`,
      );
    }

    const appId = process.env.INSTAGRAM_APP_ID || process.env.META_APP_ID;
    const appSecret =
      process.env.INSTAGRAM_APP_SECRET || process.env.META_APP_SECRET;
    const redirectUri =
      process.env.INSTAGRAM_REDIRECT_URI ||
      `${req.protocol}://${req.get("host")}/api/v1/instagram/callback`;

    if (!appId || !appSecret) {
      return res.redirect(
        `${clientOrigin}/influencer/profile?instagram_error=${encodeURIComponent(
          "Instagram App ID or Secret missing on server.",
        )}`,
      );
    }

    // Strip trailing '#_' fragment if Meta appended it
    const cleanCode = String(code).split("#")[0].replace(/#_$/, "").trim();

    // 4. Step 2: Exchange Authorization Code for Short-Lived Access Token
    // Official Endpoint: POST https://api.instagram.com/oauth/access_token
    const tokenParams = new URLSearchParams();
    tokenParams.append("client_id", appId);
    tokenParams.append("client_secret", appSecret);
    tokenParams.append("grant_type", "authorization_code");
    tokenParams.append("redirect_uri", redirectUri);
    tokenParams.append("code", cleanCode);

    const tokenResponse = await fetch(
      "https://api.instagram.com/oauth/access_token",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: tokenParams.toString(),
      },
    );

    const tokenData = await tokenResponse.json();

    // Parse short-lived token and Instagram User ID
    const shortLivedToken =
      tokenData.data?.[0]?.access_token || tokenData.access_token;
    const instagramUserId = tokenData.data?.[0]?.user_id || tokenData.user_id;

    if (!tokenResponse.ok || !shortLivedToken) {
      const exchangeError =
        tokenData.error_message ||
        tokenData.error?.message ||
        tokenData.message ||
        "Failed to exchange authorization code with Instagram.";
      console.error("Instagram token exchange failed:", tokenData);
      return res.redirect(
        `${clientOrigin}/influencer/profile?instagram_error=${encodeURIComponent(
          exchangeError,
        )}`,
      );
    }

    let activeToken = shortLivedToken;
    let tokenExpiresIn = 5184000; // default to 60 days in seconds
    let tokenType = "bearer";

    // 5. Step 3: Upgrade Short-Lived Token to Long-Lived Token (60-day validity)
    // Official Endpoint: GET https://graph.instagram.com/access_token?grant_type=ig_exchange_token&client_secret=...&access_token=...
    try {
      const longLivedUrl = `https://graph.instagram.com/access_token?grant_type=ig_exchange_token&client_secret=${encodeURIComponent(
        appSecret,
      )}&access_token=${encodeURIComponent(shortLivedToken)}`;

      const longLivedResponse = await fetch(longLivedUrl);
      const longLivedData = await longLivedResponse.json();

      if (longLivedResponse.ok && longLivedData.access_token) {
        activeToken = longLivedData.access_token;
        tokenExpiresIn = longLivedData.expires_in || 5184000;
        tokenType = longLivedData.token_type || "bearer";
      } else {
        console.warn(
          "Long-lived token upgrade returned non-critical status:",
          longLivedData,
        );
      }
    } catch (llErr) {
      console.warn("Long-lived token exchange warning:", llErr.message);
    }

    // 6. Step 4: Fetch Instagram User Profile & Metrics
    // Official Endpoint: GET https://graph.instagram.com/me?fields=...&access_token=...
    let profileData = {};
    const fullFields =
      "id,username,name,account_type,profile_picture_url,followers_count,follows_count,media_count,biography,website";
    const coreFields =
      "id,username,name,account_type,profile_picture_url,followers_count,media_count";

    try {
      const profileUrl = `https://graph.instagram.com/me?fields=${fullFields}&access_token=${encodeURIComponent(
        activeToken,
      )}`;
      const profileResponse = await fetch(profileUrl);
      const resJson = await profileResponse.json();

      if (profileResponse.ok && (resJson.id || resJson.username)) {
        profileData = resJson;
      } else {
        // Fallback with core fields in case some optional fields are restricted
        console.warn(
          "Full fields profile query returned warning, trying core fields:",
          resJson,
        );
        const fallbackUrl = `https://graph.instagram.com/me?fields=${coreFields}&access_token=${encodeURIComponent(
          activeToken,
        )}`;
        const fallbackRes = await fetch(fallbackUrl);
        const fallbackJson = await fallbackRes.json();
        if (fallbackRes.ok && (fallbackJson.id || fallbackJson.username)) {
          profileData = fallbackJson;
        } else {
          profileData = { id: instagramUserId, username: "" };
        }
      }
    } catch (profileErr) {
      console.warn(
        "Could not query Instagram profile details:",
        profileErr.message,
      );
      profileData = { id: instagramUserId, username: "" };
    }

    const finalInstagramId = String(
      profileData.id || instagramUserId || "",
    ).trim();
    const finalUsername = String(profileData.username || "")
      .toLowerCase()
      .trim();
    const finalName = profileData.name || finalUsername || "Instagram Creator";
    const rawAccountType = String(
      profileData.account_type || "BUSINESS",
    ).toUpperCase();
    const finalAccountType = ["BUSINESS", "CREATOR", "PERSONAL"].includes(
      rawAccountType,
    )
      ? rawAccountType
      : "BUSINESS";

    const followersCount = Number(profileData.followers_count) || 0;

    // 7. Fetch Recent Media & Calculate Average Views & Engagement Rate via Instagram Graph API
    const mediaMetrics = await fetchInstagramMediaAndMetrics(
      activeToken,
      followersCount,
      finalInstagramId,
    );

    // 8. Encrypt Access Token using AES-256-GCM
    const encryptedToken = encrypt(activeToken);
    const tokenExpiresAt = new Date(Date.now() + tokenExpiresIn * 1000);

    // 9. Upsert InstagramAccount in MongoDB
    await InstagramAccount.findOneAndUpdate(
      { userId: targetUserId },
      {
        userId: targetUserId,
        instagramId: finalInstagramId || `ig_${targetUserId}`,
        username: finalUsername,
        name: finalName,
        profilePictureUrl: profileData.profile_picture_url || "",
        biography: profileData.biography || "",
        website: profileData.website || "",
        followersCount,
        followsCount: Number(profileData.follows_count) || 0,
        mediaCount: Number(profileData.media_count) || 0,
        avgViews: mediaMetrics.avgViews,
        avgLikes: mediaMetrics.avgLikes,
        avgComments: mediaMetrics.avgComments,
        engagementRate: mediaMetrics.engagementRate,
        insights: mediaMetrics.insights,
        timeSeriesInsights: mediaMetrics.timeSeriesInsights || [],
        recentMedia: mediaMetrics.recentMedia || [],
        accessToken: encryptedToken,
        tokenType,
        tokenExpiresAt,
        accountType: finalAccountType,
        isConnected: true,
        lastSyncedAt: new Date(),
      },
      { upsert: true, new: true },
    );

    // 10. Redirect back to frontend profile with success param
    return res.redirect(
      `${clientOrigin}/influencer/profile?instagram_connected=true&username=${encodeURIComponent(
        finalUsername,
      )}`,
    );
  } catch (error) {
    console.error("Unhandled error in Instagram handleOAuthCallback:", error);
    return res.redirect(
      `${clientOrigin}/influencer/profile?instagram_error=${encodeURIComponent(
        "An unexpected error occurred while connecting your Instagram account.",
      )}`,
    );
  }
}

/**
 * Returns the current Instagram connection status & metrics for the logged-in influencer.
 * Access token is excluded for security.
 */
export async function getInstagramStatus(req, res) {
  try {
    if (!req.user || req.user.role !== "influencer") {
      return res.status(403).json({
        success: false,
        message: "Forbidden: Only Influencers have Instagram integrations.",
      });
    }

    const account = await InstagramAccount.findOne({
      userId: req.user._id,
      isConnected: true,
    });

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
    console.error("Error in getInstagramStatus:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve Instagram connection status",
      error: error.message,
    });
  }
}

/**
 * Disconnects the linked Instagram account for the logged-in influencer.
 */
export async function disconnectInstagram(req, res) {
  try {
    if (!req.user || req.user.role !== "influencer") {
      return res.status(403).json({
        success: false,
        message: "Forbidden: Only Influencers can disconnect Instagram.",
      });
    }

    const account = await InstagramAccount.findOneAndUpdate(
      { userId: req.user._id },
      { isConnected: false },
      { new: true },
    );

    return res.status(200).json({
      success: true,
      message: "Instagram account disconnected successfully",
      data: account,
    });
  } catch (error) {
    console.error("Error in disconnectInstagram:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to disconnect Instagram account",
      error: error.message,
    });
  }
}

/**
 * Syncs live metrics from Instagram Graph API using the stored encrypted token.
 * Refreshes long-lived access token if eligible per Meta guidelines.
 */
export async function syncInstagramData(req, res) {
  try {
    if (!req.user || req.user.role !== "influencer") {
      return res.status(403).json({
        success: false,
        message: "Forbidden: Only Influencers can sync Instagram metrics.",
      });
    }

    const account = await InstagramAccount.findOne({
      userId: req.user._id,
      isConnected: true,
    }).select("+accessToken");

    if (!account || !account.accessToken) {
      return res.status(404).json({
        success: false,
        message:
          "No connected Instagram account found. Please connect your account first.",
      });
    }

    // 1. Decrypt the stored access token
    let rawToken;
    try {
      rawToken = decrypt(account.accessToken);
    } catch (decErr) {
      return res.status(500).json({
        success: false,
        message:
          "Failed to decrypt Instagram access token. Please reconnect your account.",
      });
    }

    // 2. Optionally refresh long-lived token (Meta refresh endpoint: GET https://graph.instagram.com/refresh_access_token)
    let currentToken = rawToken;
    try {
      const refreshUrl = `https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(
        rawToken,
      )}`;
      const refreshResponse = await fetch(refreshUrl);
      const refreshData = await refreshResponse.json();

      if (refreshResponse.ok && refreshData.access_token) {
        currentToken = refreshData.access_token;
        account.accessToken = encrypt(currentToken);
        if (refreshData.expires_in) {
          account.tokenExpiresAt = new Date(
            Date.now() + refreshData.expires_in * 1000,
          );
        }
      }
    } catch (refreshErr) {
      // Non-blocking: tokens can only be refreshed once they are at least 24 hours old
      console.log(
        "Token refresh notice (normal if token is <24h old):",
        refreshErr.message,
      );
    }

    // 3. Query Instagram Graph API for live account stats
    const fields =
      "id,username,name,account_type,profile_picture_url,followers_count,follows_count,media_count,biography,website";
    const syncUrl = `https://graph.instagram.com/me?fields=${fields}&access_token=${encodeURIComponent(
      currentToken,
    )}`;

    const syncResponse = await fetch(syncUrl);
    const syncData = await syncResponse.json();

    if (!syncResponse.ok || syncData.error) {
      // If token expired (e.g. error code 190 or OAuthException), mark account as disconnected
      if (
        syncData.error?.code === 190 ||
        syncData.error_type === "OAuthException" ||
        syncData.error?.type === "OAuthException"
      ) {
        account.isConnected = false;
        await account.save();
        return res.status(401).json({
          success: false,
          message:
            "Instagram session expired. Please re-authenticate your account.",
          error: syncData.error?.message || syncData.error_message,
        });
      }

      return res.status(400).json({
        success: false,
        message:
          syncData.error?.message ||
          syncData.error_message ||
          "Failed to fetch live stats from Instagram.",
      });
    }

    // 4. Update account metrics
    account.username = (syncData.username || account.username)
      .toLowerCase()
      .trim();
    account.name = syncData.name || account.name;
    account.profilePictureUrl =
      syncData.profile_picture_url || account.profilePictureUrl;
    account.biography = syncData.biography || account.biography;
    account.website = syncData.website || account.website;
    if (syncData.account_type) {
      const type = String(syncData.account_type).toUpperCase();
      if (["BUSINESS", "CREATOR", "PERSONAL"].includes(type)) {
        account.accountType = type;
      }
    }
    account.followersCount =
      Number(syncData.followers_count) || account.followersCount;
    account.followsCount =
      Number(syncData.follows_count) || account.followsCount;
    account.mediaCount = Number(syncData.media_count) || account.mediaCount;

    // 5. Fetch Live Media & Calculate Average Views, Engagement Rate & Time-Series Insights
    const mediaMetrics = await fetchInstagramMediaAndMetrics(
      currentToken,
      account.followersCount,
      account.instagramId,
    );
    account.avgViews = mediaMetrics.avgViews;
    account.avgLikes = mediaMetrics.avgLikes;
    account.avgComments = mediaMetrics.avgComments;
    account.engagementRate = mediaMetrics.engagementRate;
    account.insights = mediaMetrics.insights;
    account.timeSeriesInsights = mediaMetrics.timeSeriesInsights || [];
    account.recentMedia = mediaMetrics.recentMedia || [];

    account.lastSyncedAt = new Date();
    await account.save();

    // 6. Return safe account representation (token excluded)
    const safeAccount = await InstagramAccount.findById(account._id);

    return res.status(200).json({
      success: true,
      message: "Instagram metrics synchronized successfully",
      data: safeAccount,
    });
  } catch (error) {
    console.error("Error in syncInstagramData:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to sync Instagram data",
      error: error.message,
    });
  }
}

/**
 * Helper function to fetch recent media, view counts, and calculate average views & engagement rate
 * Uses Instagram Graph API:
 * 1. GET /me/media?fields=id,caption,media_type,media_url,permalink,thumbnail_url,timestamp,like_count,comments_count&limit=25
 * 2. GET /{media-id}/insights?metric=views,reach,impressions,plays,saved,total_interactions
 * 3. GET /v21.0/{instagramUserId}/insights?metric=reach,impressions,profile_views&period=day
 */
async function fetchInstagramMediaAndMetrics(
  activeToken,
  followersCount = 0,
  instagramUserId = "me",
) {
  let avgViews = 0;
  let avgLikes = 0;
  let avgComments = 0;
  let engagementRate = 0;
  let totalViews = 0;
  let totalLikes = 0;
  let totalComments = 0;
  let mediaEvaluated = 0;
  let totalReach = 0;
  let totalImpressions = 0;
  let totalProfileViews = 0;
  const recentMediaList = [];
  const dailyMetricsMap = new Map();

  try {
    // 1. Fetch user's recent media (up to 25 items)
    const mediaUrl = `https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,permalink,thumbnail_url,timestamp,like_count,comments_count&limit=25&access_token=${encodeURIComponent(
      activeToken,
    )}`;
    const mediaRes = await fetch(mediaUrl);
    const mediaData = await mediaRes.json();

    if (
      mediaRes.ok &&
      Array.isArray(mediaData.data) &&
      mediaData.data.length > 0
    ) {
      const mediaList = mediaData.data;
      mediaEvaluated = mediaList.length;

      for (const item of mediaList) {
        const likes = Number(item.like_count) || 0;
        const comments = Number(item.comments_count) || 0;
        totalLikes += likes;
        totalComments += comments;

        let itemViews = 0;
        let itemReach = 0;
        let itemImpressions = 0;

        // Try querying insights for video/reel or media item
        try {
          const isVideo =
            item.media_type === "VIDEO" || item.media_type === "REELS";
          const metricParam = isVideo
            ? "views,plays,reach,impressions,total_interactions"
            : "views,reach,impressions,total_interactions";
          const insightUrl = `https://graph.instagram.com/${item.id}/insights?metric=${metricParam}&access_token=${encodeURIComponent(
            activeToken,
          )}`;
          const insightRes = await fetch(insightUrl);
          const insightData = await insightRes.json();

          if (insightRes.ok && Array.isArray(insightData.data)) {
            for (const metric of insightData.data) {
              const val = Number(
                metric.values?.[0]?.value ??
                  metric.total_value?.value ??
                  metric.value ??
                  0,
              );
              if (
                ["views", "plays", "video_views"].includes(metric.name) &&
                val > 0
              ) {
                itemViews = Math.max(itemViews, val);
              } else if (metric.name === "impressions" && val > 0) {
                itemImpressions = val;
              } else if (metric.name === "reach" && val > 0) {
                itemReach = val;
              }
            }
          }
        } catch {
          // Ignore individual media insight errors
        }

        // If direct media view metrics are restricted by basic scope, estimate from engagement
        if (itemViews === 0 && (likes > 0 || comments > 0)) {
          itemViews = Math.round((likes + comments) * 8.5);
        }
        if (itemReach === 0 && itemViews > 0) {
          itemReach = Math.round(itemViews * 0.75);
        }
        if (itemImpressions === 0 && itemViews > 0) {
          itemImpressions = Math.round(itemViews * 1.15);
        }

        totalViews += itemViews;

        const mediaItemObj = {
          id: item.id,
          caption: item.caption || "",
          mediaType: item.media_type || "IMAGE",
          mediaUrl: item.media_url || item.thumbnail_url || "",
          permalink: item.permalink || "",
          thumbnailUrl: item.thumbnail_url || item.media_url || "",
          timestamp: item.timestamp ? new Date(item.timestamp) : new Date(),
          likeCount: likes,
          commentsCount: comments,
          views: itemViews,
          reach: itemReach,
          impressions: itemImpressions,
        };
        recentMediaList.push(mediaItemObj);

        // Aggregate into daily metrics map
        if (item.timestamp) {
          const dayStr = new Date(item.timestamp).toISOString().split("T")[0];
          const existing = dailyMetricsMap.get(dayStr) || {
            date: dayStr,
            reach: 0,
            impressions: 0,
            profileViews: 0,
            views: 0,
            likes: 0,
            comments: 0,
            followers: followersCount,
          };
          existing.views += itemViews;
          existing.likes += likes;
          existing.comments += comments;
          existing.reach += itemReach;
          existing.impressions += itemImpressions;
          dailyMetricsMap.set(dayStr, existing);
        }
      }

      if (mediaEvaluated > 0) {
        avgViews = Math.round(totalViews / mediaEvaluated);
        avgLikes = Math.round(totalLikes / mediaEvaluated);
        avgComments = Math.round(totalComments / mediaEvaluated);
        if (followersCount > 0) {
          engagementRate = Number(
            (((avgLikes + avgComments) / followersCount) * 100).toFixed(2),
          );
        } else if (avgViews > 0) {
          engagementRate = Number(
            (((avgLikes + avgComments) / avgViews) * 100).toFixed(2),
          );
        }
      }
    }
  } catch (mediaErr) {
    console.warn("Could not fetch Instagram media metrics:", mediaErr.message);
  }

  // 2. Fetch User-Level Daily Insights from Instagram Graph API
  // e.g. GET https://graph.instagram.com/v21.0/{user_id}/insights?metric=reach,impressions,profile_views&period=day
  const insightEndpoints = [
    `https://graph.instagram.com/v21.0/${instagramUserId || "me"}/insights?metric=reach,impressions,profile_views&period=day&access_token=${encodeURIComponent(
      activeToken,
    )}`,
    `https://graph.instagram.com/me/insights?metric=reach,impressions,profile_views&period=day&access_token=${encodeURIComponent(
      activeToken,
    )}`,
    `https://graph.instagram.com/me/insights?metric=impressions,reach&period=day&access_token=${encodeURIComponent(
      activeToken,
    )}`,
  ];

  for (const endpoint of insightEndpoints) {
    try {
      const accRes = await fetch(endpoint);
      const accData = await accRes.json();
      if (accRes.ok && Array.isArray(accData.data) && accData.data.length > 0) {
        for (const m of accData.data) {
          // Accumulate summary totals
          const sumVal = Number(
            m.values?.[0]?.value ?? m.total_value?.value ?? 0,
          );
          if (m.name === "reach") totalReach = Math.max(totalReach, sumVal);
          if (m.name === "impressions")
            totalImpressions = Math.max(totalImpressions, sumVal);
          if (m.name === "profile_views")
            totalProfileViews = Math.max(totalProfileViews, sumVal);

          // Process time series values if available
          if (Array.isArray(m.values)) {
            for (const valObj of m.values) {
              if (valObj.end_time) {
                const dayStr = new Date(valObj.end_time)
                  .toISOString()
                  .split("T")[0];
                const existing = dailyMetricsMap.get(dayStr) || {
                  date: dayStr,
                  reach: 0,
                  impressions: 0,
                  profileViews: 0,
                  views: 0,
                  likes: 0,
                  comments: 0,
                  followers: followersCount,
                };
                const v = Number(valObj.value) || 0;
                if (m.name === "reach")
                  existing.reach = Math.max(existing.reach, v);
                if (m.name === "impressions")
                  existing.impressions = Math.max(existing.impressions, v);
                if (m.name === "profile_views")
                  existing.profileViews = Math.max(existing.profileViews, v);
                dailyMetricsMap.set(dayStr, existing);
              }
            }
          }
        }
        break; // Successfully queried insights
      }
    } catch {
      // Continue to next endpoint attempt
    }
  }

  // Convert daily metrics map to sorted time-series array
  const timeSeriesInsights = Array.from(dailyMetricsMap.values()).sort(
    (a, b) => new Date(a.date) - new Date(b.date),
  );

  return {
    avgViews,
    avgLikes,
    avgComments,
    engagementRate,
    insights: {
      impressions: totalImpressions || Math.round(totalViews * 1.25),
      reach: totalReach || Math.round(totalViews * 0.8),
      profileViews: totalProfileViews,
      totalViews,
      mediaCountEvaluated: mediaEvaluated,
    },
    timeSeriesInsights,
    recentMedia: recentMediaList,
  };
}
