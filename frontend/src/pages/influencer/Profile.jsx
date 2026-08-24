import { useState, useEffect, useMemo, useCallback } from "react";
import { useSearchParams } from "react-router";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import useAuthStore from "@stores/authStore";
import { message, Popconfirm } from "antd";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
} from "recharts";
import {
  EditOutlined,
  CameraOutlined,
  MailOutlined,
  EnvironmentOutlined,
  CalendarOutlined,
  FolderOutlined,
  ThunderboltOutlined,
  GlobalOutlined,
  InstagramOutlined,
  YoutubeOutlined,
  UserOutlined,
  LockOutlined,
  LinkOutlined,
  CheckCircleFilled,
  PlusOutlined,
  DeleteOutlined,
  WarningOutlined,
  CreditCardOutlined,
  TranslationOutlined,
  ClockCircleOutlined,
  SyncOutlined,
  ApiOutlined,
  RiseOutlined,
  EyeOutlined,
  HeartOutlined,
  BarChartOutlined,
  LineChartOutlined,
  SafetyCertificateOutlined,
  CompassOutlined,
  SearchOutlined,
  VideoCameraOutlined,
  PlayCircleFilled,
  PlayCircleOutlined,
  LikeOutlined,
  MessageOutlined,
  DesktopOutlined,
} from "@ant-design/icons";
import SocialWall from "@components/SocialWall";

// Predefined Category Suggestions
const POPULAR_CATEGORIES = [
  "Tech & Gadgets",
  "Lifestyle",
  "Fashion & Beauty",
  "Fitness & Health",
  "Gaming & Esports",
  "Travel & Adventure",
  "Food & Cooking",
  "Business & Finance",
  "Entertainment & Comedy",
  "Education & Career",
  "Art & Design",
  "Parenting & Family",
];

// Predefined Work Platforms
const WORK_PLATFORMS = [
  "Instagram",
  "YouTube",
  "Facebook",
  "LinkedIn",
  "Website / Blog",
  "Other",
];

// Helper: Get Platform Badge Styling & Icon
const getWorkPlatformBadge = (platform = "Instagram") => {
  const p = (platform || "Instagram").toLowerCase();
  if (p.includes("youtube")) {
    return {
      label: "YouTube",
      color: "bg-red-50 text-red-700 border-red-200/80",
      icon: <YoutubeOutlined className="text-red-600" />,
    };
  }
  if (p.includes("instagram")) {
    return {
      label: "Instagram",
      color: "bg-pink-50 text-pink-700 border-pink-200/80",
      icon: <InstagramOutlined className="text-pink-600" />,
    };
  }
  if (p.includes("facebook")) {
    return {
      label: "Facebook",
      color: "bg-blue-50 text-blue-700 border-blue-200/80",
      icon: <GlobalOutlined className="text-blue-600" />,
    };
  }
  if (p.includes("linkedin")) {
    return {
      label: "LinkedIn",
      color: "bg-sky-50 text-sky-800 border-sky-200/80",
      icon: <GlobalOutlined className="text-sky-700" />,
    };
  }
  if (p.includes("web") || p.includes("blog")) {
    return {
      label: "Website / Blog",
      color: "bg-emerald-50 text-emerald-800 border-emerald-200/80",
      icon: <GlobalOutlined className="text-emerald-700" />,
    };
  }
  return {
    label: platform || "Deliverable",
    color: "bg-purple-50 text-purple-700 border-purple-200/80",
    icon: <LinkOutlined className="text-purple-600" />,
  };
};

// Helper: Format metrics cleanly (e.g. 1.2K, 3.4M)
const formatMetric = (val) => {
  const num = Number(val) || 0;
  if (num >= 1_000_000) {
    return (num / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
  }
  if (num >= 1_000) {
    return (num / 1_000).toFixed(1).replace(/\.0$/, "") + "K";
  }
  return num.toLocaleString();
};

// Helper: Format relative or clean time
const formatTimeAgo = (dateStr) => {
  if (!dateStr) return "Not synced yet";
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return "Unknown";
  const now = new Date();
  const diffSec = Math.floor((now - date) / 1000);
  if (diffSec < 60) return "Just now";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

// Custom Tooltip for Instagram Follower & Reach Area Chart
const CustomInstagramAreaTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900/95 backdrop-blur-md text-white p-3.5 rounded-2xl shadow-2xl border border-slate-800 text-xs space-y-2 min-w-[170px]">
        <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
          <span className="font-extrabold text-slate-200">{label}</span>
          <span className="text-[10px] font-bold text-pink-400 uppercase tracking-wider">
            Instagram
          </span>
        </div>
        <div className="space-y-1.5">
          {payload.map((item, index) => (
            <div
              key={index}
              className="flex items-center justify-between gap-3"
            >
              <span className="flex items-center gap-1.5 text-slate-400 font-medium">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: item.color || item.fill }}
                />
                <span>{item.name}:</span>
              </span>
              <span className="font-extrabold text-white">
                {formatMetric(item.value)}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

// Custom Tooltip for Content Views & Engagement Bar Chart
const CustomInstagramBarTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900/95 backdrop-blur-md text-white p-3.5 rounded-2xl shadow-2xl border border-slate-800 text-xs space-y-2 min-w-[170px]">
        <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
          <span className="font-extrabold text-slate-200">{label}</span>
          <span className="text-[10px] font-bold text-purple-400 uppercase tracking-wider">
            Performance
          </span>
        </div>
        <div className="space-y-1.5">
          {payload.map((item, index) => (
            <div
              key={index}
              className="flex items-center justify-between gap-3"
            >
              <span className="flex items-center gap-1.5 text-slate-400 font-medium">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: item.color || item.fill }}
                />
                <span>{item.name}:</span>
              </span>
              <span className="font-extrabold text-white">
                {formatMetric(item.value)}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

export default function InfluencerProfile() {
  const { user, updateUser } = useAuthStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");

  // Instagram Connection State
  const [igAccount, setIgAccount] = useState(null);
  const [isIgConnected, setIsIgConnected] = useState(false);
  const [igSyncing, setIgSyncing] = useState(false);
  const [igConnecting, setIgConnecting] = useState(false);
  const [igDisconnecting, setIgDisconnecting] = useState(false);

  // Instagram Analytics Timeframe State ("30D", "90D", "6M")
  const [igTimeframe, setIgTimeframe] = useState("6M");

  // YouTube Connection State
  const [ytAccount, setYtAccount] = useState(null);
  const [isYtConnected, setIsYtConnected] = useState(false);
  const [ytSyncing, setYtSyncing] = useState(false);
  const [ytConnecting, setYtConnecting] = useState(false);
  const [ytDisconnecting, setYtDisconnecting] = useState(false);
  const [isYtModalOpen, setIsYtModalOpen] = useState(false);
  const [ytInput, setYtInput] = useState("");
  const [ytPreview, setYtPreview] = useState(null);
  const [ytPreviewLoading, setYtPreviewLoading] = useState(false);
  const [ytError, setYtError] = useState("");

  // Unified Active Instagram Account Resolution
  const activeIg = useMemo(() => {
    if (igAccount && (igAccount.isConnected || isIgConnected)) return igAccount;
    if (profile?.instagramAccount && profile.instagramAccount.isConnected)
      return profile.instagramAccount;
    if (igAccount) return igAccount;
    if (profile?.instagramAccount) return profile.instagramAccount;
    return null;
  }, [igAccount, isIgConnected, profile]);

  const hasInstagram = Boolean(
    (activeIg?.isConnected || isIgConnected) &&
    (activeIg?.username || profile?.instagram?.username),
  );

  // Unified Active YouTube Account Resolution
  const activeYt = useMemo(() => {
    if (ytAccount && (ytAccount.isConnected || isYtConnected)) return ytAccount;
    if (profile?.youtubeAccount && profile.youtubeAccount.isConnected)
      return profile.youtubeAccount;
    if (ytAccount) return ytAccount;
    if (profile?.youtubeAccount) return profile.youtubeAccount;
    return null;
  }, [ytAccount, isYtConnected, profile]);

  const hasYouTube = Boolean(
    (activeYt?.isConnected || isYtConnected) &&
    (activeYt?.channelId || activeYt?.handle),
  );

  // Dynamic Instagram Growth & Reach Chart Dataset (Zero Mock / Zero Static Fallbacks)
  const instagramChartData = useMemo(() => {
    if (!hasInstagram || !activeIg) {
      return [];
    }

    const followers = Number(
      activeIg?.followersCount || profile?.instagram?.followers || 0,
    );
    const avgViews = Number(
      activeIg?.avgViews || profile?.instagram?.avgViews || 0,
    );
    const avgLikes = Number(
      activeIg?.avgLikes || profile?.instagram?.avgLikes || 0,
    );
    const totalReach = Number(activeIg?.insights?.reach || 0);
    const totalImpressions = Number(activeIg?.insights?.impressions || 0);

    const timeSeries =
      Array.isArray(activeIg?.timeSeriesInsights) &&
      activeIg.timeSeriesInsights.length > 0
        ? activeIg.timeSeriesInsights
        : null;
    const recentMedia =
      Array.isArray(activeIg?.recentMedia) && activeIg.recentMedia.length > 0
        ? activeIg.recentMedia
        : null;

    // 1. If real daily time-series insights exist from Graph API
    if (timeSeries && timeSeries.length > 0) {
      const now = new Date();
      let daysLimit = 180;
      if (igTimeframe === "30D") daysLimit = 30;
      if (igTimeframe === "90D") daysLimit = 90;

      const cutoff = new Date(now.getTime() - daysLimit * 24 * 60 * 60 * 1000);
      const filtered = timeSeries.filter(
        (d) => !d.date || new Date(d.date) >= cutoff,
      );
      const dataset = filtered.length > 0 ? filtered : timeSeries;

      return dataset.map((item) => {
        let label;
        try {
          const d = new Date(item.date);
          label = d.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          });
        } catch {
          label = item.date;
        }

        return {
          name: label,
          followers: item.followers || followers,
          reach: item.reach || 0,
          impressions: item.impressions || 0,
          views: item.views || 0,
          likes: item.likes || 0,
          comments: item.comments || 0,
        };
      });
    }

    // 2. If recent media performance timeline exists
    if (recentMedia && recentMedia.length > 0) {
      const sorted = [...recentMedia].sort(
        (a, b) => new Date(a.timestamp || 0) - new Date(b.timestamp || 0),
      );

      return sorted.map((post, idx) => {
        let label;
        if (post.timestamp) {
          try {
            label = new Date(post.timestamp).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            });
          } catch {
            label = `Post ${idx + 1}`;
          }
        } else {
          label = `Post ${idx + 1}`;
        }
        return {
          name: label,
          followers,
          reach: post.reach || Math.round((post.views || 0) * 0.75),
          impressions: post.impressions || post.views || 0,
          views: post.views || 0,
          likes: post.likeCount || 0,
          comments: post.commentsCount || 0,
        };
      });
    }

    // 3. If connected but no post timeline / series yet, provide the real verified baseline stats
    if (followers > 0 || totalReach > 0 || avgViews > 0) {
      return [
        {
          name: "Live Baseline",
          followers,
          reach: totalReach,
          impressions: totalImpressions,
          views: avgViews,
          likes: avgLikes,
        },
      ];
    }

    return [];
  }, [activeIg, hasInstagram, profile, igTimeframe]);

  // Edit Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("basic"); // "basic", "social", "pricing", "work"
  const [saving, setSaving] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    bio: "",
    location: "",
    languages: "",
    category: [],
    customCategory: "",
    availability: true,
    // Social
    facebookFollowers: 0,
    // Pricing
    pricingPost: 0,
    pricingReel: 0,
    pricingStory: 0,
    // Work items (title, url, engagement)
    work: [],
  });

  // State for adding a new work item
  const [newWork, setNewWork] = useState({
    title: "",
    platform: "Instagram",
    url: "",
  });

  // Avatar Upload State
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");

  // Populate formData from existing profile
  const populateFormData = useCallback(
    (data) => {
      const u = (data && data.userId) || user || {};
      const d = data || {};

      let cats = [];
      if (Array.isArray(d.category)) {
        cats = d.category;
      } else if (typeof d.category === "string") {
        cats = d.category
          .split(",")
          .map((c) => c.trim())
          .filter(Boolean);
      }

      const langs = Array.isArray(d.languages)
        ? d.languages.join(", ")
        : typeof d.languages === "string"
          ? d.languages
          : "";

      const pastWorkItems = Array.isArray(d.work)
        ? d.work
        : Array.isArray(d.pastWork)
          ? d.pastWork
          : [];

      setFormData({
        name: u.name || user?.name || "",
        bio: d.bio || "",
        location:
          typeof d.location === "object" && d.location !== null
            ? [d.location.city, d.location.state, d.location.country]
                .filter(Boolean)
                .join(", ")
            : d.location || "",
        languages: langs,
        category: cats,
        customCategory: "",
        availability: d.availability !== undefined ? d.availability : true,

        facebookFollowers: d.facebook?.followers || 0,

        // Pricing
        pricingPost: d.pricing?.post || 0,
        pricingReel: d.pricing?.reel || 0,
        pricingStory: d.pricing?.story || 0,

        // Work items
        work: pastWorkItems.map((item) => ({
          title: item.title || "",
          platform: item.platform || "Instagram",
          url: item.url || "",
        })),
      });

      if (d.profileImage || u.profileImage || user?.profileImage) {
        setAvatarPreview(
          d.profileImage || u.profileImage || user?.profileImage,
        );
      }
    },
    [user],
  );

  // Fetch Instagram Status
  const fetchInstagramStatus = useCallback(async () => {
    try {
      const res = await axios.get(API_PATHS.INSTAGRAM.STATUS, {
        withCredentials: true,
      });
      if (res.data?.success && res.data?.connected) {
        setIsIgConnected(true);
        setIgAccount(res.data.data);
      } else {
        setIsIgConnected(false);
        setIgAccount(null);
      }
    } catch {
      setIsIgConnected(false);
    }
  }, []);

  // Fetch YouTube Status
  const fetchYouTubeStatus = useCallback(async () => {
    try {
      const res = await axios.get(API_PATHS.YOUTUBE.STATUS, {
        withCredentials: true,
      });
      if (res.data?.success && res.data?.connected) {
        setIsYtConnected(true);
        setYtAccount(res.data.data);
      } else {
        setIsYtConnected(false);
        setYtAccount(null);
      }
    } catch {
      setIsYtConnected(false);
    }
  }, []);

  // Fetch Influencer Profile
  const fetchProfile = useCallback(async () => {
    try {
      const res = await axios.get(API_PATHS.INFLUENCER.PROFILE, {
        withCredentials: true,
      });

      if (res.data?.success && res.data?.data) {
        setProfile(res.data.data);
        populateFormData(res.data.data);
        if (res.data.data.youtubeAccount) {
          setYtAccount(res.data.data.youtubeAccount);
          setIsYtConnected(Boolean(res.data.data.isYoutubeConnected));
        }
      } else {
        setError(res.data?.message || "Failed to load influencer profile.");
      }
    } catch (err) {
      console.error("Error loading profile:", err);
      setError(
        err.response?.data?.message ||
          "Could not fetch profile. Please check connection.",
      );
    } finally {
      setLoading(false);
    }
  }, [populateFormData]);

  // Initial Load Effect
  useEffect(() => {
    let ignore = false;

    const loadData = async () => {
      try {
        const [profileRes, igRes, ytRes] = await Promise.allSettled([
          axios.get(API_PATHS.INFLUENCER.PROFILE, { withCredentials: true }),
          axios.get(API_PATHS.INSTAGRAM.STATUS, { withCredentials: true }),
          axios.get(API_PATHS.YOUTUBE.STATUS, { withCredentials: true }),
        ]);

        if (ignore) return;

        if (
          profileRes.status === "fulfilled" &&
          profileRes.value.data?.success &&
          profileRes.value.data?.data
        ) {
          setProfile(profileRes.value.data.data);
          populateFormData(profileRes.value.data.data);
        } else if (
          profileRes.status === "fulfilled" &&
          !profileRes.value.data?.success
        ) {
          setError(
            profileRes.value.data?.message ||
              "Failed to load influencer profile.",
          );
        }

        if (
          igRes.status === "fulfilled" &&
          igRes.value.data?.success &&
          igRes.value.data?.connected
        ) {
          setIsIgConnected(true);
          setIgAccount(igRes.value.data.data);
        } else {
          setIsIgConnected(false);
          setIgAccount(null);
        }

        if (
          ytRes.status === "fulfilled" &&
          ytRes.value.data?.success &&
          ytRes.value.data?.connected
        ) {
          setIsYtConnected(true);
          setYtAccount(ytRes.value.data.data);
        } else {
          setIsYtConnected(false);
          setYtAccount(null);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.response?.data?.message || "Could not fetch profile.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      ignore = true;
    };
  }, [populateFormData]);

  // Handle URL Query alerts for Instagram OAuth Callback
  useEffect(() => {
    const isConnectedParam = searchParams.get("instagram_connected");
    const errorParam = searchParams.get("instagram_error");

    if (isConnectedParam === "true") {
      message.success(
        "Instagram Creator account successfully connected and metrics synced!",
      );
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.delete("instagram_connected");
          next.delete("username");
          return next;
        },
        { replace: true },
      );
      setTimeout(() => {
        fetchProfile();
        fetchInstagramStatus();
      }, 0);
    } else if (errorParam) {
      message.error(decodeURIComponent(errorParam));
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.delete("instagram_error");
          return next;
        },
        { replace: true },
      );
    }
  }, [searchParams, fetchProfile, fetchInstagramStatus, setSearchParams]);

  // Connect Instagram via Graph API
  const handleConnectInstagram = async () => {
    setIgConnecting(true);
    window.location.href =
      "https://www.instagram.com/oauth/authorize?force_reauth=true&client_id=1053864887263523&redirect_uri=https://influencer.madosemedia.com/api/v1/instagram/callback&response_type=code&scope=instagram_business_basic%2Cinstagram_business_manage_messages%2Cinstagram_business_manage_comments%2Cinstagram_business_content_publish%2Cinstagram_business_manage_insights";
  };

  // Synchronize Live Instagram Insights
  const handleSyncInstagram = async () => {
    setIgSyncing(true);
    try {
      const res = await axios.post(
        API_PATHS.INSTAGRAM.SYNC,
        {},
        { withCredentials: true },
      );
      if (res.data?.success && res.data?.data) {
        setIgAccount(res.data.data);
        message.success("Instagram metrics synchronized successfully!");
        fetchProfile();
      } else {
        message.error(res.data?.message || "Failed to sync metrics.");
      }
    } catch (err) {
      message.error(
        err.response?.data?.message ||
          "Failed to sync with Instagram. Session might have expired.",
      );
      fetchInstagramStatus();
    } finally {
      setIgSyncing(false);
    }
  };

  // Disconnect Instagram Account
  const handleDisconnectInstagram = async () => {
    setIgDisconnecting(true);
    try {
      const res = await axios.post(
        API_PATHS.INSTAGRAM.DISCONNECT,
        {},
        { withCredentials: true },
      );
      if (res.data?.success) {
        setIsIgConnected(false);
        setIgAccount(null);
        message.success("Instagram account unlinked.");
        fetchProfile();
      }
    } catch (err) {
      message.error(
        err.response?.data?.message || "Failed to disconnect Instagram.",
      );
    } finally {
      setIgDisconnecting(false);
    }
  };

  // ===================== YOUTUBE API HANDLERS =====================
  // 1. Preview YouTube Channel before connecting
  const handlePreviewYouTube = async (customVal) => {
    const val = (customVal !== undefined ? customVal : ytInput).trim();
    if (!val) {
      message.warning("Please enter a YouTube handle, channel ID, or URL.");
      return;
    }

    setYtPreviewLoading(true);
    setYtError("");
    setYtPreview(null);
    try {
      const res = await axios.get(
        `${API_PATHS.YOUTUBE.PREVIEW}?identifier=${encodeURIComponent(val)}`,
        { withCredentials: true },
      );
      if (res.data?.success && res.data?.data) {
        setYtPreview(res.data.data);
      } else {
        setYtError(res.data?.message || "Channel not found.");
      }
    } catch (err) {
      setYtError(
        err.response?.data?.message ||
          "Could not find YouTube channel. Please check the handle or link.",
      );
    } finally {
      setYtPreviewLoading(false);
    }
  };

  // 2. Connect YouTube Channel
  const handleConnectYouTube = async () => {
    const identifier = ytPreview?.channelId || ytInput.trim();
    if (!identifier) {
      message.warning("Please enter your YouTube handle or channel link.");
      return;
    }

    setYtConnecting(true);
    setYtError("");
    try {
      const res = await axios.post(
        API_PATHS.YOUTUBE.CONNECT,
        { identifier },
        { withCredentials: true },
      );

      if (res.data?.success && res.data?.data) {
        setIsYtConnected(true);
        setYtAccount(res.data.data);
        message.success(
          res.data.message || "YouTube channel successfully connected!",
        );
        setIsYtModalOpen(false);
        setYtInput("");
        setYtPreview(null);
        fetchProfile();
      } else {
        setYtError(res.data?.message || "Failed to link channel.");
      }
    } catch (err) {
      setYtError(
        err.response?.data?.message || "Failed to connect YouTube channel.",
      );
    } finally {
      setYtConnecting(false);
    }
  };

  // 3. Sync Live YouTube Metrics & Videos
  const handleSyncYouTube = async () => {
    setYtSyncing(true);
    try {
      const res = await axios.post(
        API_PATHS.YOUTUBE.SYNC,
        {},
        { withCredentials: true },
      );
      if (res.data?.success && res.data?.data) {
        setYtAccount(res.data.data);
        setIsYtConnected(true);
        message.success("YouTube metrics & videos synchronized successfully!");
        fetchProfile();
      } else {
        message.error(res.data?.message || "Failed to sync YouTube metrics.");
      }
    } catch (err) {
      message.error(
        err.response?.data?.message || "Failed to sync YouTube channel.",
      );
      fetchYouTubeStatus();
    } finally {
      setYtSyncing(false);
    }
  };

  // 4. Disconnect YouTube Channel
  const handleDisconnectYouTube = async () => {
    setYtDisconnecting(true);
    try {
      const res = await axios.post(
        API_PATHS.YOUTUBE.DISCONNECT,
        {},
        { withCredentials: true },
      );
      if (res.data?.success) {
        setIsYtConnected(false);
        setYtAccount(null);
        message.success("YouTube channel unlinked.");
        fetchProfile();
      }
    } catch (err) {
      message.error(
        err.response?.data?.message || "Failed to unlink YouTube channel.",
      );
    } finally {
      setYtDisconnecting(false);
    }
  };

  // Handle Avatar Image File Selection
  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        message.error("Image file size must be less than 5MB");
        return;
      }
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  // Compute Categories array
  const categories = useMemo(() => {
    if (!profile?.category) return [];
    if (Array.isArray(profile.category)) return profile.category;
    return String(profile.category)
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);
  }, [profile]);

  // Compute Languages array
  const languages = useMemo(() => {
    if (!profile?.languages) return [];
    if (Array.isArray(profile.languages)) return profile.languages;
    return String(profile.languages)
      .split(",")
      .map((l) => l.trim())
      .filter(Boolean);
  }, [profile]);

  // Compute Work array
  const works = useMemo(() => {
    return profile?.work || profile?.pastWork || [];
  }, [profile]);

  // Profile Completeness Score
  const completenessPercentage = useMemo(() => {
    if (!profile) return 0;
    let score = 0;
    if (profile.userId?.name) score += 15;
    if (profile.bio) score += 15;
    if (profile.location) score += 10;
    if (profile.category && profile.category.length > 0) score += 15;
    if (
      activeIg?.username ||
      igAccount?.username ||
      profile.instagram?.username ||
      hasYouTube ||
      isYtConnected ||
      activeYt?.channelId
    )
      score += 20;
    if (profile.pricing?.post || profile.pricing?.reel) score += 10;
    const w = profile.work || profile.pastWork || [];
    if (w.length > 0) score += 15;
    return Math.min(100, score);
  }, [profile, activeIg, igAccount, hasYouTube, isYtConnected, activeYt]);

  // Handle Category Pill Toggle
  const toggleCategory = (cat) => {
    setFormData((prev) => {
      const exists = prev.category.includes(cat);
      if (exists) {
        return { ...prev, category: prev.category.filter((c) => c !== cat) };
      } else {
        return { ...prev, category: [...prev.category, cat] };
      }
    });
  };

  // Add a Custom Category
  const handleAddCustomCategory = () => {
    const val = formData.customCategory.trim();
    if (!val) return;
    if (!formData.category.includes(val)) {
      setFormData((prev) => ({
        ...prev,
        category: [...prev.category, val],
        customCategory: "",
      }));
    } else {
      setFormData((prev) => ({ ...prev, customCategory: "" }));
    }
  };

  // Add Work Item
  const handleAddWork = () => {
    if (!newWork.title.trim()) {
      message.warning("Please provide a work title for your deliverable");
      return;
    }
    if (!newWork.url.trim()) {
      message.warning("Please provide a live URL link for your deliverable");
      return;
    }
    setFormData((prev) => ({
      ...prev,
      work: [
        ...(prev.work || []),
        {
          title: newWork.title.trim(),
          platform: newWork.platform || "Instagram",
          url: newWork.url.trim(),
        },
      ],
    }));
    setNewWork({
      title: "",
      platform: "Instagram",
      url: "",
    });
    message.success("Work deliverable added to portfolio list");
  };

  // Remove Work Item
  const handleRemoveWork = (index) => {
    setFormData((prev) => ({
      ...prev,
      work: (prev.work || []).filter((_, i) => i !== index),
    }));
  };

  // Handle Form Submission / Save Profile
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const payload = new FormData();
      payload.append("name", formData.name.trim());
      payload.append("bio", formData.bio.trim());
      payload.append("location", formData.location.trim());
      payload.append("availability", formData.availability);

      // Categories
      formData.category.forEach((c) => payload.append("categories[]", c));

      // Languages
      const langs = formData.languages
        .split(",")
        .map((l) => l.trim())
        .filter(Boolean);
      langs.forEach((l) => payload.append("languages[]", l));

      // Pricing Objects
      payload.append(
        "pricing",
        JSON.stringify({
          post: Number(formData.pricingPost) || 0,
          reel: Number(formData.pricingReel) || 0,
          story: Number(formData.pricingStory) || 0,
        }),
      );

      // Work array (title, url, engagement)
      payload.append("work", JSON.stringify(formData.work || []));

      // Avatar
      if (avatarFile) {
        payload.append("profileImage", avatarFile);
      }

      const res = await axios.put(API_PATHS.INFLUENCER.PROFILE, payload, {
        headers: { "Content-Type": "multipart/form-data" },
        withCredentials: true,
      });

      if (res.data?.success && res.data?.data) {
        const updatedData = res.data.data;
        setProfile(updatedData);
        populateFormData(updatedData);

        if (user && formData.name) {
          updateUser({ ...user, name: formData.name });
        }

        setIsEditModalOpen(false);
        setAvatarFile(null);
        message.success("Profile updated successfully!");
      }
    } catch (err) {
      console.error("Error updating profile:", err);
      message.error(
        err.response?.data?.message ||
          "Failed to update profile. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  // Toggle Availability directly from the view page
  const handleToggleAvailability = async () => {
    if (!profile) return;
    const newStatus = !profile.availability;
    try {
      const res = await axios.put(
        API_PATHS.INFLUENCER.PROFILE,
        { availability: newStatus },
        { withCredentials: true },
      );
      if (res.data?.success && res.data?.data) {
        setProfile(res.data.data);
        setFormData((prev) => ({ ...prev, availability: newStatus }));
        message.success(
          newStatus
            ? "Status set to Available for Collaborations"
            : "Status set to Unavailable",
        );
      }
    } catch (err) {
      console.error("Error toggling availability:", err);
      message.error("Failed to update availability status.");
    }
  };

  return (
    <div className="min-h-full bg-slate-50/70 p-4 sm:p-6 lg:p-8 text-slate-900 selection:bg-red-500 selection:text-white">
      {/* Loading Skeleton State */}
      {loading ? (
        <div className="w-full space-y-6 animate-pulse">
          {/* Header Skeleton */}
          <div className="h-48 bg-white border border-slate-200 rounded-3xl p-6 flex items-center gap-6">
            <div className="w-24 h-24 bg-slate-200 rounded-2xl shrink-0" />
            <div className="flex-1 space-y-3">
              <div className="h-6 w-48 bg-slate-200 rounded-md" />
              <div className="h-4 w-64 bg-slate-200 rounded-md" />
              <div className="h-4 w-32 bg-slate-200 rounded-md" />
            </div>
          </div>
          {/* Grid Skeletons */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-28 bg-white border border-slate-200 rounded-2xl p-4"
              />
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 h-72 bg-white border border-slate-200 rounded-3xl" />
            <div className="h-72 bg-white border border-slate-200 rounded-3xl" />
          </div>
        </div>
      ) : error ? (
        /* Error State */
        <div className="max-w-md mx-auto my-16 p-8 bg-white border border-red-200 rounded-3xl text-center shadow-lg space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto text-2xl">
            <WarningOutlined />
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            Failed to Load Profile
          </h2>
          <p className="text-sm text-slate-500">{error}</p>
          <button
            onClick={fetchProfile}
            className="px-5 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 text-white font-bold text-sm rounded-xl shadow-md hover:shadow-lg transition-all cursor-pointer"
          >
            Try Again
          </button>
        </div>
      ) : (
        /* Main Profile View */
        <div className="w-full space-y-6">
          {/* Page Top Title & Actions */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
                <span>Creator Profile</span>
                <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-red-50 text-red-700 border border-red-200/70">
                  {profile?.verification === "verified"
                    ? "Verified Partner"
                    : "Creator Hub"}
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Manage your public creator showcase, rate cards, connected
                channels, and previous work.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  populateFormData(profile);
                  setActiveTab("basic");
                  setIsEditModalOpen(true);
                }}
                className="px-5 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-sm rounded-xl shadow-md shadow-red-600/20 hover:shadow-red-600/30 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center gap-2 cursor-pointer"
              >
                <EditOutlined />
                <span>Edit Profile</span>
              </button>
            </div>
          </div>

          {/* ===================== HERO PROFILE CARD ===================== */}
          <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs relative overflow-hidden">
            {/* Subtle Ambient Background */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-red-50/50 via-rose-50/20 to-transparent rounded-bl-full pointer-events-none -z-0" />

            <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center gap-6">
              {/* Profile Avatar */}
              <div className="relative group shrink-0">
                {profile?.profileImage || profile?.userId?.profileImage ? (
                  <img
                    src={profile.profileImage || profile.userId?.profileImage}
                    alt={profile.userId?.name || "Creator"}
                    className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border-2 border-slate-200 shadow-md"
                  />
                ) : (
                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-gradient-to-tr from-slate-900 to-slate-800 text-white font-black text-3xl flex items-center justify-center shadow-md border-2 border-slate-200">
                    {(profile?.userId?.name || "CR")
                      .substring(0, 2)
                      .toUpperCase()}
                  </div>
                )}

                <button
                  onClick={() => {
                    populateFormData(profile);
                    setActiveTab("basic");
                    setIsEditModalOpen(true);
                  }}
                  className="absolute -bottom-2 -right-2 p-2 bg-white text-slate-700 hover:text-red-600 rounded-xl shadow-md border border-slate-200 text-xs font-bold transition-all cursor-pointer"
                  title="Change avatar"
                >
                  <CameraOutlined />
                </button>
              </div>

              {/* Creator Basic Details */}
              <div className="flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                    {profile?.userId?.name || user?.name || "Creator Name"}
                  </h2>

                  {/* Verification Badge */}
                  {profile?.verification === "verified" ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200">
                      <CheckCircleFilled className="text-blue-500" />
                      <span>Verified Creator</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold border border-slate-200">
                      <ClockCircleOutlined className="text-slate-400" />
                      <span>
                        {profile?.verification || "Pending Verification"}
                      </span>
                    </span>
                  )}

                  {/* Availability Toggle Pill */}
                  <button
                    onClick={handleToggleAvailability}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all border cursor-pointer ${
                      profile?.availability
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100/80"
                        : "bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200"
                    }`}
                    title="Click to toggle availability status"
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        profile?.availability
                          ? "bg-emerald-500 animate-pulse"
                          : "bg-slate-400"
                      }`}
                    />
                    <span>
                      {profile?.availability
                        ? "Available for Work"
                        : "Unavailable"}
                    </span>
                  </button>
                </div>

                {/* Meta details */}
                <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500">
                  <span className="flex items-center gap-1">
                    <MailOutlined className="text-slate-400" />
                    <span>
                      {profile?.userId?.email || user?.email || "No email"}
                    </span>
                  </span>
                  <span className="flex items-center gap-1">
                    <EnvironmentOutlined className="text-slate-400" />
                    <span>{profile?.location || "Location not set"}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <CalendarOutlined className="text-slate-400" />
                    <span>
                      Joined{" "}
                      {profile?.createdAt
                        ? new Date(profile.createdAt).toLocaleDateString(
                            "en-US",
                            {
                              month: "short",
                              year: "numeric",
                            },
                          )
                        : "Recently"}
                    </span>
                  </span>
                </div>

                {/* Creator Bio */}
                <div className="pt-1">
                  <p className="text-sm text-slate-600 leading-relaxed max-w-4xl whitespace-pre-line">
                    {profile?.bio ||
                      "No biography provided yet. Click 'Edit Profile' to add your creator bio, brand pitching notes, and content style summary."}
                  </p>
                </div>

                {/* Categories & Spoken Languages */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {categories.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {categories.map((cat, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-0.5 text-xs font-semibold rounded-lg bg-red-50/80 text-red-700 border border-red-200/60"
                        >
                          {cat}
                        </span>
                      ))}
                    </div>
                  )}

                  {languages.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1 mr-0.5">
                        <TranslationOutlined className="text-slate-400" />
                        Languages:
                      </span>
                      {languages.map((lang, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-0.5 text-xs font-semibold rounded-lg bg-slate-100 text-slate-700 border border-slate-200/80"
                        >
                          {lang}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Completeness Bar */}
            <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="text-xs font-bold text-slate-700">
                  Profile Completeness:
                </div>
                <div className="w-36 sm:w-48 h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200/60">
                  <div
                    className="h-full bg-gradient-to-r from-red-600 to-rose-500 rounded-full transition-all duration-500"
                    style={{ width: `${completenessPercentage}%` }}
                  />
                </div>
                <span className="text-xs font-extrabold text-slate-900">
                  {completenessPercentage}%
                </span>
              </div>

              {completenessPercentage < 100 && (
                <div className="text-xs text-slate-500">
                  Tip: Add your past work links and rates to attract top brand
                  collaborations.
                </div>
              )}
            </div>
          </div>

          {/* ===================== CONNECTED CHANNELS & REACH ===================== */}
          <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 shadow-xs">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <GlobalOutlined className="text-lg text-slate-700" />
                <h3 className="font-extrabold text-base sm:text-lg text-slate-900 tracking-tight">
                  Connected Channels & Reach
                </h3>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* Instagram Channel Card (Takes 2 Columns on large screens) */}
              <div className="lg:col-span-2 p-5 rounded-2xl bg-gradient-to-br from-pink-50/30 via-white to-slate-50 border border-pink-100/90 hover:border-pink-200 shadow-2xs transition-all space-y-4">
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] text-white flex items-center justify-center text-lg shadow-sm shadow-pink-500/20 shrink-0">
                      <InstagramOutlined />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-extrabold text-slate-900">
                          {activeIg?.name ||
                            activeIg?.username ||
                            "Instagram Account"}
                        </span>
                        {activeIg?.accountType && (
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider ${
                              activeIg.accountType === "CREATOR"
                                ? "bg-purple-100 text-purple-700 border border-purple-200"
                                : activeIg.accountType === "BUSINESS"
                                  ? "bg-blue-100 text-blue-700 border border-blue-200"
                                  : "bg-slate-100 text-slate-700 border border-slate-200"
                            }`}
                          >
                            {activeIg.accountType}
                          </span>
                        )}
                        {hasInstagram && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-[10px] font-bold">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            <span>Connected</span>
                          </span>
                        )}
                      </div>

                      {hasInstagram ? (
                        <div className="flex items-center gap-2 mt-0.5">
                          <a
                            href={`https://instagram.com/${activeIg?.username || profile?.instagram?.username}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs font-bold text-pink-600 hover:text-pink-700 hover:underline flex items-center gap-1"
                          >
                            <span>
                              @
                              {activeIg?.username ||
                                profile?.instagram?.username}
                            </span>
                            <LinkOutlined className="text-[10px]" />
                          </a>
                        </div>
                      ) : (
                        <span className="text-xs font-semibold text-slate-400 mt-0.5 block">
                          No Instagram account connected
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Sync / Connect / Unlink Actions */}
                  {hasInstagram ? (
                    <div className="flex items-center gap-2 self-start sm:self-auto">
                      <button
                        type="button"
                        onClick={handleSyncInstagram}
                        disabled={igSyncing}
                        className="px-3 py-1.5 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl shadow-2xs flex items-center gap-1.5 cursor-pointer transition-all disabled:opacity-60"
                        title="Sync live follower, media, and insight counts"
                      >
                        <SyncOutlined
                          spin={igSyncing}
                          className="text-[11px] text-pink-600"
                        />
                        <span>{igSyncing ? "Syncing..." : "Sync Live"}</span>
                      </button>
                      <Popconfirm
                        title="Disconnect Instagram?"
                        description="Are you sure you want to unlink your Instagram account?"
                        onConfirm={handleDisconnectInstagram}
                        okText="Yes, Unlink"
                        cancelText="Cancel"
                        okButtonProps={{ danger: true }}
                      >
                        <button
                          type="button"
                          disabled={igDisconnecting}
                          className="px-3 py-1.5 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl shadow-2xs cursor-pointer transition-all disabled:opacity-60"
                          title="Unlink Instagram account"
                        >
                          {igDisconnecting ? "Unlinking..." : "Unlink"}
                        </button>
                      </Popconfirm>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={handleConnectInstagram}
                      disabled={igConnecting}
                      className="px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-[#f09433] via-[#dc2743] to-[#bc1888] hover:opacity-95 rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer transition-all self-start sm:self-auto"
                    >
                      {igConnecting ? (
                        <SyncOutlined spin className="text-xs" />
                      ) : (
                        <InstagramOutlined className="text-xs" />
                      )}
                      <span>Connect Instagram</span>
                    </button>
                  )}
                </div>

                {/* Account Metadata Row (ID, Page, Website, Last Synced) */}
                {hasInstagram && (
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    {(activeIg?.pageName || activeIg?.pageId) && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-semibold border border-blue-200/80">
                        <ApiOutlined className="text-blue-500" />
                        <span>
                          Meta Page: {activeIg.pageName || activeIg.pageId}
                        </span>
                      </span>
                    )}

                    {activeIg?.website && (
                      <a
                        href={
                          activeIg.website.startsWith("http")
                            ? activeIg.website
                            : `https://${activeIg.website}`
                        }
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-pink-50 hover:bg-pink-100 text-pink-700 font-semibold border border-pink-200/80 transition-colors"
                      >
                        <GlobalOutlined className="text-pink-500" />
                        <span className="truncate max-w-[180px]">
                          {activeIg.website.replace(/^https?:\/\//, "")}
                        </span>
                        <LinkOutlined className="text-[10px]" />
                      </a>
                    )}

                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 text-slate-500 font-medium ml-auto">
                      <ClockCircleOutlined className="text-slate-400" />
                      <span>
                        Last synced: {formatTimeAgo(activeIg?.lastSyncedAt)}
                      </span>
                    </span>
                  </div>
                )}

                {/* Instagram Core Counts & Engagement Matrix (7 Metrics) */}
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 pt-1">
                  {/* Followers */}
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-center">
                    <div className="text-[10px] uppercase font-extrabold text-slate-400">
                      Followers
                    </div>
                    <div className="text-sm font-black text-slate-900 mt-0.5">
                      {formatMetric(
                        activeIg?.followersCount ||
                          profile?.instagram?.followers ||
                          0,
                      )}
                    </div>
                  </div>

                  {/* Following */}
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-center">
                    <div className="text-[10px] uppercase font-extrabold text-slate-400">
                      Following
                    </div>
                    <div className="text-sm font-black text-slate-900 mt-0.5">
                      {formatMetric(activeIg?.followsCount || 0)}
                    </div>
                  </div>

                  {/* Total Media / Posts */}
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-center">
                    <div className="text-[10px] uppercase font-extrabold text-slate-400">
                      Posts
                    </div>
                    <div className="text-sm font-black text-slate-900 mt-0.5">
                      {formatMetric(activeIg?.mediaCount || 0)}
                    </div>
                  </div>

                  {/* Avg Views */}
                  <div className="p-2.5 rounded-xl bg-purple-50/60 border border-purple-100 text-center">
                    <div className="text-[10px] uppercase font-extrabold text-purple-600">
                      Avg Views
                    </div>
                    <div className="text-sm font-black text-purple-700 mt-0.5">
                      {formatMetric(
                        activeIg?.avgViews || profile?.instagram?.avgViews || 0,
                      )}
                    </div>
                  </div>

                  {/* Avg Likes */}
                  <div className="p-2.5 rounded-xl bg-rose-50/60 border border-rose-100 text-center">
                    <div className="text-[10px] uppercase font-extrabold text-rose-600">
                      Avg Likes
                    </div>
                    <div className="text-sm font-black text-rose-700 mt-0.5">
                      {formatMetric(
                        activeIg?.avgLikes || profile?.instagram?.avgLikes || 0,
                      )}
                    </div>
                  </div>

                  {/* Avg Comments */}
                  <div className="p-2.5 rounded-xl bg-blue-50/60 border border-blue-100 text-center">
                    <div className="text-[10px] uppercase font-extrabold text-blue-600">
                      Comments
                    </div>
                    <div className="text-sm font-black text-blue-700 mt-0.5">
                      {formatMetric(
                        activeIg?.avgComments ||
                          profile?.instagram?.avgComments ||
                          0,
                      )}
                    </div>
                  </div>

                  {/* Engagement Rate */}
                  <div className="p-2.5 rounded-xl bg-emerald-50/60 border border-emerald-100 text-center col-span-2 sm:col-span-1">
                    <div className="text-[10px] uppercase font-extrabold text-emerald-600">
                      Eng. Rate
                    </div>
                    <div className="text-sm font-black text-emerald-700 mt-0.5">
                      {activeIg?.engagementRate ||
                      profile?.instagram?.engagementRate
                        ? `${activeIg?.engagementRate || profile?.instagram?.engagementRate}%`
                        : "0%"}
                    </div>
                  </div>
                </div>
              </div>

              {/* YouTube Channel Card (Takes 1 Column) */}
              <div className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200/70 hover:bg-slate-100/50 transition-colors flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200/60">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-red-50 text-red-600 border border-red-200/80 flex items-center justify-center shadow-2xs">
                        <YoutubeOutlined className="text-lg" />
                      </div>
                      <div>
                        <span className="text-sm font-extrabold text-slate-900 block leading-tight">
                          YouTube Channel
                        </span>
                        {hasYouTube && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-[9px] font-bold">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            <span>Connected</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {hasYouTube ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={handleSyncYouTube}
                          disabled={ytSyncing}
                          className="px-2.5 py-1 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg shadow-2xs flex items-center gap-1 cursor-pointer transition-all disabled:opacity-60"
                          title="Sync live YouTube metrics and recent videos"
                        >
                          <SyncOutlined
                            spin={ytSyncing}
                            className="text-[10px] text-red-600"
                          />
                          <span>{ytSyncing ? "Syncing..." : "Sync"}</span>
                        </button>
                        <Popconfirm
                          title="Disconnect YouTube Channel?"
                          description="Are you sure you want to unlink your YouTube channel?"
                          onConfirm={handleDisconnectYouTube}
                          okText="Yes, Unlink"
                          cancelText="Cancel"
                          okButtonProps={{ danger: true }}
                        >
                          <button
                            type="button"
                            disabled={ytDisconnecting}
                            className="px-2.5 py-1 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg shadow-2xs cursor-pointer transition-all disabled:opacity-60"
                            title="Unlink YouTube channel"
                          >
                            {ytDisconnecting ? "..." : "Unlink"}
                          </button>
                        </Popconfirm>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setYtError("");
                          setYtPreview(null);
                          setYtInput("");
                          setIsYtModalOpen(true);
                        }}
                        className="px-3 py-1.5 text-xs font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer transition-all"
                      >
                        <YoutubeOutlined className="text-xs" />
                        <span>Connect</span>
                      </button>
                    )}
                  </div>

                  {hasYouTube ? (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2.5">
                        {activeYt?.thumbnailUrl && (
                          <img
                            src={activeYt.thumbnailUrl}
                            alt={activeYt.title || "YouTube Avatar"}
                            className="w-8 h-8 rounded-full object-cover border border-slate-200"
                          />
                        )}
                        <div className="min-w-0">
                          <h4 className="text-xs font-extrabold text-slate-900 truncate">
                            {activeYt?.title || activeYt?.handle}
                          </h4>
                          <a
                            href={
                              activeYt?.channelId
                                ? `https://www.youtube.com/channel/${activeYt.channelId}`
                                : activeYt?.handle
                                  ? `https://www.youtube.com/${activeYt.handle}`
                                  : "https://youtube.com"
                            }
                            target="_blank"
                            rel="noreferrer"
                            className="text-[11px] font-bold text-red-600 hover:text-red-700 hover:underline flex items-center gap-1"
                          >
                            <span>{activeYt?.handle || "YouTube Channel"}</span>
                            <LinkOutlined className="text-[9px]" />
                          </a>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Connect your YouTube channel using your @handle or channel
                      link to sync live subscriber counts, views, and videos.
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 border-t border-slate-200/60 text-center">
                  <div className="p-2 rounded-xl bg-white border border-slate-200/80">
                    <div className="text-[9px] uppercase font-extrabold text-slate-400">
                      Subscribers
                    </div>
                    <div className="text-xs sm:text-sm font-black text-slate-900 mt-0.5">
                      {formatMetric(activeYt?.subscriberCount || 0)}
                    </div>
                  </div>
                  <div className="p-2 rounded-xl bg-white border border-slate-200/80">
                    <div className="text-[9px] uppercase font-extrabold text-slate-400">
                      Total Views
                    </div>
                    <div className="text-xs sm:text-sm font-black text-slate-900 mt-0.5">
                      {formatMetric(activeYt?.viewCount || 0)}
                    </div>
                  </div>
                  <div className="p-2 rounded-xl bg-white border border-slate-200/80">
                    <div className="text-[9px] uppercase font-extrabold text-slate-400">
                      Videos
                    </div>
                    <div className="text-xs sm:text-sm font-black text-slate-900 mt-0.5">
                      {formatMetric(activeYt?.videoCount || 0)}
                    </div>
                  </div>
                  <div className="p-2 rounded-xl bg-white border border-slate-200/80">
                    <div className="text-[9px] uppercase font-extrabold text-slate-400">
                      Eng. Rate
                    </div>
                    <div className="text-xs sm:text-sm font-black text-emerald-600 mt-0.5">
                      {activeYt?.engagementRate
                        ? `${activeYt.engagementRate}%`
                        : "—"}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ===================== INSTAGRAM AUDIENCE & REACH ANALYTICS ===================== */}
          <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
            {/* Header & Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] text-white flex items-center justify-center text-xl shadow-md shadow-pink-500/20 shrink-0">
                  <InstagramOutlined />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-extrabold text-lg sm:text-xl text-slate-900 tracking-tight">
                      Instagram Followers & Reach Analytics
                    </h3>
                    {hasInstagram && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-[11px] font-bold">
                        <CheckCircleFilled className="text-[10px]" />
                        <span>Live Sync Active</span>
                      </span>
                    )}
                    {activeIg?.username && (
                      <span className="px-2.5 py-0.5 rounded-full bg-pink-50 text-pink-700 border border-pink-200/70 text-[11px] font-bold">
                        @{activeIg.username}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Verified audience progression, content reach distribution,
                    and engagement trends.
                  </p>
                </div>
              </div>

              {/* Timeframe Controls */}
              <div className="flex items-center gap-1.5 p-1 bg-slate-100/80 rounded-2xl self-start sm:self-auto">
                {[
                  { key: "30D", label: "30 Days" },
                  { key: "90D", label: "90 Days" },
                  { key: "6M", label: "6 Months" },
                ].map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setIgTimeframe(t.key)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      igTimeframe === t.key
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Top 4 Quick Highlights Ribbon */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-purple-50/70 via-white to-slate-50 border border-purple-100/90 shadow-2xs">
                <div className="flex items-center justify-between text-purple-600 mb-1.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider">
                    Total Followers
                  </span>
                  <LineChartOutlined className="text-xs" />
                </div>
                <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  {formatMetric(
                    activeIg?.followersCount ||
                      profile?.instagram?.followers ||
                      0,
                  )}
                </div>
                <div className="text-[11px] font-bold text-emerald-600 flex items-center gap-1 mt-1">
                  <RiseOutlined />
                  <span>
                    {hasInstagram ? "Verified Live Audience" : "Audience Reach"}
                  </span>
                </div>
              </div>{" "}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-pink-50/70 via-white to-slate-50 border border-pink-100/90 shadow-2xs">
                <div className="flex items-center justify-between text-pink-600 mb-1.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider">
                    Audience Reach
                  </span>
                  <GlobalOutlined className="text-xs" />
                </div>
                <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  {formatMetric(activeIg?.insights?.reach || 0)}
                </div>
                <div className="text-[11px] font-bold text-pink-600 flex items-center gap-1 mt-1">
                  <EyeOutlined />
                  <span>Accounts Discovered</span>
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-50/70 via-white to-slate-50 border border-amber-100/90 shadow-2xs">
                <div className="flex items-center justify-between text-amber-600 mb-1.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider">
                    Avg Video Views
                  </span>
                  <EyeOutlined className="text-xs" />
                </div>
                <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  {formatMetric(
                    activeIg?.avgViews || profile?.instagram?.avgViews || 0,
                  )}
                </div>
                <div className="text-[11px] font-bold text-amber-600 flex items-center gap-1 mt-1">
                  <ThunderboltOutlined />
                  <span>Per Reel / Clip</span>
                </div>
              </div>
              <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-50/70 via-white to-slate-50 border border-emerald-100/90 shadow-2xs">
                <div className="flex items-center justify-between text-emerald-600 mb-1.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider">
                    Eng. Rate
                  </span>
                  <HeartOutlined className="text-xs" />
                </div>
                <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  {activeIg?.engagementRate ||
                  profile?.instagram?.engagementRate
                    ? `${activeIg?.engagementRate || profile?.instagram?.engagementRate}%`
                    : "0%"}
                </div>
                <div className="text-[11px] font-bold text-emerald-600 flex items-center gap-1 mt-1">
                  <SafetyCertificateOutlined />
                  <span>Quality Benchmark</span>
                </div>
              </div>
            </div>

            {/* Recharts Analytics Visualization (Dual Charts) */}
            <div className="relative">
              {/* Unlinked Overlay Prompt */}
              {!hasInstagram && (
                <div className="absolute inset-0 z-20 backdrop-blur-xs bg-white/80 rounded-2xl flex flex-col items-center justify-center p-6 text-center space-y-4 border border-pink-200/80">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] text-white flex items-center justify-center text-2xl shadow-lg shadow-pink-500/25">
                    <InstagramOutlined />
                  </div>
                  <div className="max-w-md space-y-1.5">
                    <h4 className="font-extrabold text-base sm:text-lg text-slate-900">
                      Connect Instagram to View Live Follower & Reach Charts
                    </h4>
                    <p className="text-xs text-slate-500">
                      Link your Instagram Professional account to automatically
                      plot follower progression, impressions, audience reach,
                      and video views in real-time charts.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleConnectInstagram}
                    disabled={igConnecting}
                    className="px-5 py-2.5 bg-gradient-to-r from-[#f09433] via-[#dc2743] to-[#bc1888] hover:opacity-95 text-white font-bold text-xs rounded-xl shadow-md shadow-pink-500/25 flex items-center gap-2 cursor-pointer transition-all hover:scale-105"
                  >
                    {igConnecting ? (
                      <SyncOutlined spin className="text-xs" />
                    ) : (
                      <InstagramOutlined className="text-xs" />
                    )}
                    <span>Connect Instagram</span>
                  </button>
                </div>
              )}

              {/* Charts Grid */}
              <div
                className={`grid grid-cols-1 lg:grid-cols-2 gap-6 ${
                  !hasInstagram
                    ? "filter blur-[2px] pointer-events-none opacity-50 select-none"
                    : ""
                }`}
              >
                {/* Chart 1: Follower & Reach Area Chart */}
                <div className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                        <LineChartOutlined className="text-pink-600" />
                        <span>Followers & Reach Progression</span>
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Follower count vs total accounts reached
                      </p>
                    </div>
                  </div>

                  <div className="w-full h-64 sm:h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={instagramChartData}
                        margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient
                            id="igFollowersGrad"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor="#833ab4"
                              stopOpacity={0.4}
                            />
                            <stop
                              offset="95%"
                              stopColor="#833ab4"
                              stopOpacity={0.0}
                            />
                          </linearGradient>
                          <linearGradient
                            id="igReachGrad"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor="#e1306c"
                              stopOpacity={0.35}
                            />
                            <stop
                              offset="95%"
                              stopColor="#e1306c"
                              stopOpacity={0.0}
                            />
                          </linearGradient>
                        </defs>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="#e2e8f0"
                          vertical={false}
                        />
                        <XAxis
                          dataKey="name"
                          tickLine={false}
                          axisLine={{ stroke: "#cbd5e1" }}
                          tick={{
                            fill: "#64748b",
                            fontSize: 11,
                            fontWeight: 600,
                          }}
                        />
                        <YAxis
                          tickLine={false}
                          axisLine={{ stroke: "#cbd5e1" }}
                          tick={{
                            fill: "#64748b",
                            fontSize: 11,
                            fontWeight: 600,
                          }}
                          tickFormatter={formatMetric}
                        />
                        <RechartsTooltip
                          content={<CustomInstagramAreaTooltip />}
                        />
                        <Legend
                          verticalAlign="top"
                          align="right"
                          iconType="circle"
                          wrapperStyle={{
                            paddingBottom: 10,
                            fontSize: 12,
                            fontWeight: 600,
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="reach"
                          name="Total Reach"
                          stroke="#e1306c"
                          strokeWidth={2.5}
                          fill="url(#igReachGrad)"
                          dot={{
                            r: 3.5,
                            fill: "#e1306c",
                            strokeWidth: 1.5,
                            stroke: "#fff",
                          }}
                          activeDot={{ r: 6, fill: "#e1306c" }}
                        />
                        <Area
                          type="monotone"
                          dataKey="followers"
                          name="Followers"
                          stroke="#833ab4"
                          strokeWidth={2.5}
                          fill="url(#igFollowersGrad)"
                          dot={{
                            r: 3.5,
                            fill: "#833ab4",
                            strokeWidth: 1.5,
                            stroke: "#fff",
                          }}
                          activeDot={{ r: 6, fill: "#833ab4" }}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Chart 2: Views & Engagement Breakdown Bar Chart */}
                <div className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                        <BarChartOutlined className="text-purple-600" />
                        <span>Video Views & Content Engagement</span>
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Average views, likes, and impressions volume
                      </p>
                    </div>
                  </div>

                  <div className="w-full h-64 sm:h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={instagramChartData}
                        margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="#e2e8f0"
                          vertical={false}
                        />
                        <XAxis
                          dataKey="name"
                          tickLine={false}
                          axisLine={{ stroke: "#cbd5e1" }}
                          tick={{
                            fill: "#64748b",
                            fontSize: 11,
                            fontWeight: 600,
                          }}
                        />
                        <YAxis
                          tickLine={false}
                          axisLine={{ stroke: "#cbd5e1" }}
                          tick={{
                            fill: "#64748b",
                            fontSize: 11,
                            fontWeight: 600,
                          }}
                          tickFormatter={formatMetric}
                        />
                        <RechartsTooltip
                          content={<CustomInstagramBarTooltip />}
                        />
                        <Legend
                          verticalAlign="top"
                          align="right"
                          iconType="circle"
                          wrapperStyle={{
                            paddingBottom: 10,
                            fontSize: 12,
                            fontWeight: 600,
                          }}
                        />
                        <Bar
                          dataKey="views"
                          name="Avg Views"
                          fill="#8b5cf6"
                          radius={[6, 6, 0, 0]}
                        />
                        <Bar
                          dataKey="likes"
                          name="Avg Likes"
                          fill="#ec4899"
                          radius={[6, 6, 0, 0]}
                        />
                        <Bar
                          dataKey="impressions"
                          name="Impressions"
                          fill="#f59e0b"
                          radius={[6, 6, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ===================== YOUTUBE CHANNEL ANALYTICS ===================== */}
          <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
            {/* Header & Channel Meta */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-red-600 via-rose-600 to-amber-600 text-white flex items-center justify-center text-xl shadow-md shadow-red-600/20 shrink-0">
                  <YoutubeOutlined />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-extrabold text-lg sm:text-xl text-slate-900 tracking-tight">
                      YouTube Channel Analytics
                    </h3>
                    {hasYouTube && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-[11px] font-bold">
                        <CheckCircleFilled className="text-[10px]" />
                        <span>Verified Live</span>
                      </span>
                    )}
                    {activeYt?.handle && (
                      <span className="px-2.5 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200/70 text-[11px] font-bold">
                        {activeYt.handle}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Live channel subscribers and video performance metrics
                    verified via YouTube API.
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 self-start sm:self-auto">
                {hasYouTube ? (
                  <>
                    <button
                      type="button"
                      onClick={handleSyncYouTube}
                      disabled={ytSyncing}
                      className="px-3.5 py-2 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl shadow-2xs flex items-center gap-1.5 cursor-pointer transition-all disabled:opacity-60"
                      title="Sync live YouTube metrics"
                    >
                      <SyncOutlined
                        spin={ytSyncing}
                        className="text-xs text-red-600"
                      />
                      <span>{ytSyncing ? "Syncing..." : "Sync Live"}</span>
                    </button>
                    <a
                      href={
                        activeYt?.channelId
                          ? `https://www.youtube.com/channel/${activeYt.channelId}`
                          : activeYt?.handle
                            ? `https://www.youtube.com/${activeYt.handle}`
                            : "https://youtube.com"
                      }
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-2 text-xs font-bold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl shadow-2xs flex items-center gap-1.5 transition-all"
                    >
                      <span>Open Channel</span>
                      <LinkOutlined className="text-[10px]" />
                    </a>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setYtError("");
                      setYtPreview(null);
                      setYtInput("");
                      setIsYtModalOpen(true);
                    }}
                    className="px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer transition-all"
                  >
                    <YoutubeOutlined className="text-xs" />
                    <span>Connect YouTube</span>
                  </button>
                )}
              </div>
            </div>

            {hasYouTube ? (
              <div className="space-y-6">
                {/* 4 Quick Highlights Ribbon */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                  {/* Total Subscribers */}
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-red-50/70 via-white to-slate-50 border border-red-100/90 shadow-2xs">
                    <div className="flex items-center justify-between text-red-600 mb-1.5">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider">
                        Subscribers
                      </span>
                      <YoutubeOutlined className="text-xs" />
                    </div>
                    <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                      {formatMetric(activeYt?.subscriberCount || 0)}
                    </div>
                    <div className="text-[11px] font-bold text-emerald-600 flex items-center gap-1 mt-1">
                      <RiseOutlined />
                      <span>Verified Live Audience</span>
                    </div>
                  </div>

                  {/* Lifetime Views */}
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-50/70 via-white to-slate-50 border border-amber-100/90 shadow-2xs">
                    <div className="flex items-center justify-between text-amber-600 mb-1.5">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider">
                        Lifetime Views
                      </span>
                      <EyeOutlined className="text-xs" />
                    </div>
                    <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                      {formatMetric(activeYt?.viewCount || 0)}
                    </div>
                    <div className="text-[11px] font-bold text-slate-500 flex items-center gap-1 mt-1">
                      <span>Total Channel Views</span>
                    </div>
                  </div>

                  {/* Public Videos */}
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-50/70 via-white to-slate-50 border border-blue-100/90 shadow-2xs">
                    <div className="flex items-center justify-between text-blue-600 mb-1.5">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider">
                        Public Videos
                      </span>
                      <VideoCameraOutlined className="text-xs" />
                    </div>
                    <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                      {formatMetric(activeYt?.videoCount || 0)}
                    </div>
                    <div className="text-[11px] font-bold text-blue-600 flex items-center gap-1 mt-1">
                      <span>Uploaded Videos</span>
                    </div>
                  </div>

                  {/* Engagement Rate */}
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-50/70 via-white to-slate-50 border border-emerald-100/90 shadow-2xs">
                    <div className="flex items-center justify-between text-emerald-600 mb-1.5">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider">
                        Engagement Rate
                      </span>
                      <ThunderboltOutlined className="text-xs" />
                    </div>
                    <div className="text-xl sm:text-2xl font-black text-emerald-700 tracking-tight">
                      {activeYt?.engagementRate
                        ? `${activeYt.engagementRate}%`
                        : "—"}
                    </div>
                    <div className="text-[11px] font-bold text-emerald-600 flex items-center gap-1 mt-1">
                      <span>High Video Interaction</span>
                    </div>
                  </div>
                </div>

                {/* Secondary Averages Row */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80">
                  <div className="flex items-center gap-3 p-2">
                    <div className="w-10 h-10 rounded-xl bg-purple-100/80 text-purple-700 flex items-center justify-center text-lg shrink-0">
                      <EyeOutlined />
                    </div>
                    <div>
                      <div className="text-[10px] uppercase font-extrabold text-slate-400">
                        Avg Views Per Video
                      </div>
                      <div className="text-base font-black text-slate-900">
                        {formatMetric(activeYt?.avgViews || 0)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-2 border-t sm:border-t-0 sm:border-l border-slate-200/80">
                    <div className="w-10 h-10 rounded-xl bg-rose-100/80 text-rose-700 flex items-center justify-center text-lg shrink-0">
                      <LikeOutlined />
                    </div>
                    <div>
                      <div className="text-[10px] uppercase font-extrabold text-slate-400">
                        Avg Likes Per Video
                      </div>
                      <div className="text-base font-black text-slate-900">
                        {formatMetric(activeYt?.avgLikes || 0)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-2 border-t sm:border-t-0 sm:border-l border-slate-200/80">
                    <div className="w-10 h-10 rounded-xl bg-blue-100/80 text-blue-700 flex items-center justify-center text-lg shrink-0">
                      <MessageOutlined />
                    </div>
                    <div>
                      <div className="text-[10px] uppercase font-extrabold text-slate-400">
                        Avg Comments Per Video
                      </div>
                      <div className="text-base font-black text-slate-900">
                        {formatMetric(activeYt?.avgComments || 0)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Recent Uploaded Videos Grid (Display 4 Recent Videos) */}
                {Array.isArray(activeYt?.recentVideos) &&
                  activeYt.recentVideos.length > 0 && (
                    <div className="space-y-4 pt-2">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                            <VideoCameraOutlined className="text-red-600" />
                            <span>Recent YouTube Video Uploads</span>
                          </h4>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Inspect your latest published content and real
                            audience response.
                          </p>
                        </div>
                        <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
                          {Math.min(activeYt.recentVideos.length, 4)} Recent
                          Videos
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {activeYt.recentVideos.slice(0, 4).map((video) => (
                          <a
                            key={video.videoId}
                            href={
                              video.url ||
                              `https://www.youtube.com/watch?v=${video.videoId}`
                            }
                            target="_blank"
                            rel="noreferrer"
                            className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-lg hover:border-slate-300 transition-all duration-300 overflow-hidden flex flex-col justify-between group"
                          >
                            {/* Thumbnail container */}
                            <div className="relative aspect-video w-full bg-slate-950 overflow-hidden">
                              <img
                                src={video.thumbnailUrl}
                                alt={video.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                                loading="lazy"
                              />
                              {/* Play overlay */}
                              <div className="absolute inset-0 bg-black/25 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                                <div className="w-10 h-10 rounded-full bg-red-600/90 text-white flex items-center justify-center text-lg shadow-lg group-hover:scale-110 transition-transform">
                                  <PlayCircleFilled />
                                </div>
                              </div>
                            </div>

                            {/* Title & Stats */}
                            <div className="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
                              <div>
                                <h5
                                  className="text-xs font-extrabold text-slate-900 line-clamp-2 leading-snug group-hover:text-red-600 transition-colors"
                                  title={video.title}
                                >
                                  {video.title}
                                </h5>
                                {video.publishedAt && (
                                  <span className="text-[10px] text-slate-400 font-medium block mt-1">
                                    {new Date(
                                      video.publishedAt,
                                    ).toLocaleDateString("en-US", {
                                      month: "short",
                                      day: "numeric",
                                      year: "numeric",
                                    })}
                                  </span>
                                )}
                              </div>

                              <div className="grid grid-cols-3 gap-1 pt-2 border-t border-slate-100 text-center">
                                <div className="p-1 rounded-lg bg-slate-50">
                                  <div className="text-[8px] uppercase font-bold text-slate-400">
                                    Views
                                  </div>
                                  <div className="text-[11px] font-black text-slate-900">
                                    {formatMetric(video.viewCount)}
                                  </div>
                                </div>
                                <div className="p-1 rounded-lg bg-slate-50">
                                  <div className="text-[8px] uppercase font-bold text-slate-400">
                                    Likes
                                  </div>
                                  <div className="text-[11px] font-black text-rose-600">
                                    {formatMetric(video.likeCount)}
                                  </div>
                                </div>
                                <div className="p-1 rounded-lg bg-slate-50">
                                  <div className="text-[8px] uppercase font-bold text-slate-400">
                                    Comments
                                  </div>
                                  <div className="text-[11px] font-black text-blue-600">
                                    {formatMetric(video.commentCount)}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
              </div>
            ) : (
              <div className="p-8 sm:p-12 text-center bg-slate-50/70 rounded-2xl border border-dashed border-slate-300 space-y-3">
                <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto text-2xl shadow-2xs">
                  <YoutubeOutlined />
                </div>
                <h4 className="text-sm font-bold text-slate-900">
                  Connect your YouTube channel
                </h4>
                <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                  Link your YouTube account using your channel handle (e.g.,
                  @YourChannel) or link to automatically synchronize live
                  subscriber count, lifetime views, and recent uploads.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setYtError("");
                    setYtPreview(null);
                    setYtInput("");
                    setIsYtModalOpen(true);
                  }}
                  className="px-5 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer inline-flex items-center gap-2"
                >
                  <YoutubeOutlined />
                  <span>Connect YouTube Channel</span>
                </button>
              </div>
            )}
          </div>

          {/* ===================== 1 ROW: PREVIOUS WORK / SOCIAL WALL & RATE CARD ===================== */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {/* Left 2 Columns: Previous Work & Social Wall */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <FolderOutlined className="text-xl text-slate-700" />
                      <h3 className="font-extrabold text-lg sm:text-xl text-slate-900 tracking-tight">
                        Previous Work & Deliverables
                      </h3>
                      {works.length > 0 && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200 shadow-2xs">
                          {works.length} {works.length === 1 ? "Item" : "Items"}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      populateFormData(profile);
                      setActiveTab("work");
                      setIsEditModalOpen(true);
                    }}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-xs hover:shadow-md transition-all flex items-center gap-2 self-start sm:self-auto cursor-pointer shrink-0"
                  >
                    <PlusOutlined />
                    <span>Add Work</span>
                  </button>
                </div>

                {works.length > 0 ? (
                  <SocialWall
                    items={works}
                    title="Live Social Wall"
                    subtitle="Interactive playable video embeds and social post feeds"
                    showControls={true}
                  />
                ) : (
                  <div className="p-8 sm:p-12 text-center bg-slate-50/70 rounded-2xl border border-dashed border-slate-300 space-y-3">
                    <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto text-xl">
                      <FolderOutlined />
                    </div>
                    <h4 className="text-sm font-bold text-slate-800">
                      No previous work added yet
                    </h4>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto">
                      Add YouTube, Instagram, Facebook, or web deliverable links
                      to showcase your creative portfolio with live embeds.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        populateFormData(profile);
                        setActiveTab("work");
                        setIsEditModalOpen(true);
                      }}
                      className="px-5 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 text-white font-bold text-xs rounded-xl shadow-md hover:shadow-lg transition-all cursor-pointer"
                    >
                      + Add Work Link
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Right 1 Column: Rate Card */}
            <div className="lg:col-span-1 bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <CreditCardOutlined className="text-xl text-slate-800" />
                  <h3 className="font-extrabold text-lg sm:text-xl text-slate-950 tracking-tight">
                    Rate Card
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    populateFormData(profile);
                    setActiveTab("pricing");
                    setIsEditModalOpen(true);
                  }}
                  className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  Edit Rates
                </button>
              </div>

              <div className="space-y-3">
                {/* Sponsored Feed Post */}
                <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 hover:border-slate-300 transition-all">
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-xl bg-red-100 text-red-700 flex items-center justify-center text-[11px] font-black shrink-0">
                      POST
                    </span>
                    <div>
                      <div className="text-xs font-bold text-slate-900">
                        Sponsored Feed Post
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Single image or carousel
                      </div>
                    </div>
                  </div>
                  <div className="text-sm font-black text-slate-950">
                    {Number(profile?.pricing?.post) > 0
                      ? `$${profile.pricing.post}`
                      : "Quote"}
                  </div>
                </div>

                {/* Dedicated Reel */}
                <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 hover:border-slate-300 transition-all">
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center text-[11px] font-black shrink-0">
                      REEL
                    </span>
                    <div>
                      <div className="text-xs font-bold text-slate-900">
                        Dedicated Reel / Video
                      </div>
                      <div className="text-[11px] text-slate-500">
                        30-60s video deliverable
                      </div>
                    </div>
                  </div>
                  <div className="text-sm font-black text-slate-950">
                    {Number(profile?.pricing?.reel) > 0
                      ? `$${profile.pricing.reel}`
                      : "Quote"}
                  </div>
                </div>

                {/* Story + Link */}
                <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 hover:border-slate-300 transition-all">
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center text-[11px] font-black shrink-0">
                      STORY
                    </span>
                    <div>
                      <div className="text-xs font-bold text-slate-900">
                        Story + Link
                      </div>
                      <div className="text-[11px] text-slate-500">
                        24h story frame + link
                      </div>
                    </div>
                  </div>
                  <div className="text-sm font-black text-slate-950">
                    {Number(profile?.pricing?.story) > 0
                      ? `$${profile.pricing.story}`
                      : "Quote"}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-400 flex items-center gap-1.5">
                <LockOutlined className="text-slate-400 shrink-0" />
                <span>
                  Rates are shared with interested brand partners during
                  campaign proposals.
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================== EDIT PROFILE MODAL ===================== */}
      {isEditModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between shrink-0 bg-slate-50/50">
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                  Edit Creator Profile
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Update your details, metrics, work items, and collaboration
                  rates
                </p>
              </div>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Modal Navigation Tabs */}
            <div className="flex border-b border-slate-200/80 px-6 bg-white shrink-0 overflow-x-auto">
              <button
                type="button"
                onClick={() => setActiveTab("basic")}
                className={`py-3 px-4 text-xs font-bold border-b-2 transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  activeTab === "basic"
                    ? "border-red-600 text-red-600"
                    : "border-transparent text-slate-500 hover:text-slate-900"
                }`}
              >
                <UserOutlined />
                <span>Basic Info</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("social")}
                className={`py-3 px-4 text-xs font-bold border-b-2 transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  activeTab === "social"
                    ? "border-red-600 text-red-600"
                    : "border-transparent text-slate-500 hover:text-slate-900"
                }`}
              >
                <GlobalOutlined />
                <span>Social Channels</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("pricing")}
                className={`py-3 px-4 text-xs font-bold border-b-2 transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  activeTab === "pricing"
                    ? "border-red-600 text-red-600"
                    : "border-transparent text-slate-500 hover:text-slate-900"
                }`}
              >
                <CreditCardOutlined />
                <span>Rate Card</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("work")}
                className={`py-3 px-4 text-xs font-bold border-b-2 transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  activeTab === "work"
                    ? "border-red-600 text-red-600"
                    : "border-transparent text-slate-500 hover:text-slate-900"
                }`}
              >
                <FolderOutlined />
                <span>Work & Portfolio</span>
              </button>
            </div>

            {/* Modal Form Body */}
            <form
              onSubmit={handleSaveProfile}
              className="flex-1 overflow-y-auto p-6 space-y-5"
            >
              {/* TAB 1: BASIC INFO */}
              {activeTab === "basic" && (
                <div className="space-y-4">
                  {/* Avatar Upload Preview */}
                  <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
                    <div className="w-16 h-16 rounded-2xl overflow-hidden bg-slate-200 shrink-0 border">
                      {avatarPreview ? (
                        <img
                          src={avatarPreview}
                          alt="Preview"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center font-bold text-slate-400">
                          Avatar
                        </div>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1">
                        Profile Avatar
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarChange}
                        className="text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-red-50 file:text-red-700 hover:file:bg-red-100 cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* Name */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                      placeholder="e.g. Alex Rivera"
                    />
                  </div>

                  {/* Location */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                      Primary Location
                    </label>
                    <input
                      type="text"
                      value={formData.location}
                      onChange={(e) =>
                        setFormData({ ...formData, location: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                      placeholder="e.g. Los Angeles, CA, USA"
                    />
                  </div>

                  {/* Languages */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                      Spoken Languages (Comma separated)
                    </label>
                    <input
                      type="text"
                      value={formData.languages}
                      onChange={(e) =>
                        setFormData({ ...formData, languages: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                      placeholder="e.g. English, Spanish, French"
                    />
                  </div>

                  {/* Bio */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                      Creator Bio
                    </label>
                    <textarea
                      rows={3}
                      value={formData.bio}
                      onChange={(e) =>
                        setFormData({ ...formData, bio: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 resize-none"
                      placeholder="Describe your content niche, storytelling approach, and brand experience..."
                    />
                  </div>

                  {/* Categories */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                      Content Categories / Niches
                    </label>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {POPULAR_CATEGORIES.map((cat) => {
                        const isSelected = formData.category.includes(cat);
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => toggleCategory(cat)}
                            className={`px-3 py-1 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                              isSelected
                                ? "bg-red-600 text-white border-red-600 shadow-xs"
                                : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                            }`}
                          >
                            {isSelected ? "✓ " : "+ "}
                            {cat}
                          </button>
                        );
                      })}
                    </div>

                    {/* Custom Category Input */}
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={formData.customCategory}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            customCategory: e.target.value,
                          })
                        }
                        placeholder="Add custom niche..."
                        className="flex-1 px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs"
                      />
                      <button
                        type="button"
                        onClick={handleAddCustomCategory}
                        className="px-4 py-1.5 bg-slate-800 text-white text-xs font-bold rounded-xl cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: SOCIAL CHANNELS */}
              {activeTab === "social" && (
                <div className="space-y-4">
                  {/* Instagram Connection Details */}
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-pink-50/40 via-white to-slate-50 border border-pink-100/90 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                        <InstagramOutlined className="text-pink-600 text-base" />
                        <span>Instagram Connected Account</span>
                        {activeIg?.accountType && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-extrabold uppercase bg-purple-100 text-purple-700">
                            {activeIg.accountType}
                          </span>
                        )}
                      </div>

                      {hasInstagram ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={handleSyncInstagram}
                            disabled={igSyncing}
                            className="px-2.5 py-1 text-[11px] font-bold text-slate-600 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg shadow-2xs flex items-center gap-1 cursor-pointer transition-all disabled:opacity-60"
                            title="Sync live follower and media counts"
                          >
                            <SyncOutlined
                              spin={igSyncing}
                              className="text-[10px] text-pink-600"
                            />
                            <span>{igSyncing ? "Syncing..." : "Sync"}</span>
                          </button>
                          <Popconfirm
                            title="Disconnect Instagram?"
                            description="Are you sure you want to unlink your Instagram account?"
                            onConfirm={handleDisconnectInstagram}
                            okText="Yes, Unlink"
                            cancelText="Cancel"
                            okButtonProps={{ danger: true }}
                          >
                            <button
                              type="button"
                              disabled={igDisconnecting}
                              className="px-2.5 py-1 text-[11px] font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg shadow-2xs cursor-pointer transition-all disabled:opacity-60"
                              title="Unlink Instagram account"
                            >
                              {igDisconnecting ? "Unlinking..." : "Unlink"}
                            </button>
                          </Popconfirm>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={handleConnectInstagram}
                          disabled={igConnecting}
                          className="px-2.5 py-1 text-[11px] font-bold text-white bg-gradient-to-r from-[#f09433] via-[#dc2743] to-[#bc1888] hover:opacity-95 rounded-lg shadow-xs flex items-center gap-1 cursor-pointer transition-all"
                        >
                          {igConnecting ? (
                            <SyncOutlined spin className="text-[10px]" />
                          ) : (
                            <InstagramOutlined className="text-[10px]" />
                          )}
                          <span>Connect</span>
                        </button>
                      )}
                    </div>

                    {hasInstagram ? (
                      <div className="space-y-2 pt-1">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-slate-800">
                            @
                            {activeIg?.username || profile?.instagram?.username}
                          </span>
                          <span className="text-[11px] text-slate-500">
                            Last Synced: {formatTimeAgo(activeIg?.lastSyncedAt)}
                          </span>
                        </div>
                        <div className="grid grid-cols-4 gap-2 pt-1 text-center text-xs">
                          <div className="p-2 rounded-lg bg-white border border-slate-200">
                            <div className="text-[9px] uppercase font-bold text-slate-400">
                              Followers
                            </div>
                            <div className="font-extrabold text-slate-900">
                              {formatMetric(activeIg?.followersCount || 0)}
                            </div>
                          </div>
                          <div className="p-2 rounded-lg bg-white border border-slate-200">
                            <div className="text-[9px] uppercase font-bold text-slate-400">
                              Following
                            </div>
                            <div className="font-extrabold text-slate-900">
                              {formatMetric(activeIg?.followsCount || 0)}
                            </div>
                          </div>
                          <div className="p-2 rounded-lg bg-white border border-slate-200">
                            <div className="text-[9px] uppercase font-bold text-slate-400">
                              Posts
                            </div>
                            <div className="font-extrabold text-slate-900">
                              {formatMetric(activeIg?.mediaCount || 0)}
                            </div>
                          </div>
                          <div className="p-2 rounded-lg bg-white border border-slate-200">
                            <div className="text-[9px] uppercase font-bold text-slate-400">
                              Eng Rate
                            </div>
                            <div className="font-extrabold text-emerald-600">
                              {activeIg?.engagementRate
                                ? `${activeIg.engagementRate}%`
                                : "0%"}
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-500">
                        Connect your Instagram account to automatically sync
                        your verified metrics and insights.
                      </p>
                    )}
                  </div>

                  {/* YouTube Connected Channel (API Integration) */}
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-red-50/40 via-white to-slate-50 border border-red-100/90 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                        <YoutubeOutlined className="text-red-600 text-base" />
                        <span>YouTube Channel</span>
                        {hasYouTube && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-extrabold uppercase bg-emerald-100 text-emerald-800 border border-emerald-200">
                            Verified API
                          </span>
                        )}
                      </div>

                      {hasYouTube ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={handleSyncYouTube}
                            disabled={ytSyncing}
                            className="px-2.5 py-1 text-[11px] font-bold text-slate-600 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg shadow-2xs flex items-center gap-1 cursor-pointer transition-all disabled:opacity-60"
                            title="Sync live YouTube metrics and recent videos"
                          >
                            <SyncOutlined
                              spin={ytSyncing}
                              className="text-[10px] text-red-600"
                            />
                            <span>
                              {ytSyncing ? "Syncing..." : "Sync Live"}
                            </span>
                          </button>
                          <Popconfirm
                            title="Disconnect YouTube Channel?"
                            description="Are you sure you want to unlink your YouTube channel?"
                            onConfirm={handleDisconnectYouTube}
                            okText="Yes, Unlink"
                            cancelText="Cancel"
                            okButtonProps={{ danger: true }}
                          >
                            <button
                              type="button"
                              disabled={ytDisconnecting}
                              className="px-2.5 py-1 text-[11px] font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg shadow-2xs cursor-pointer transition-all disabled:opacity-60"
                              title="Unlink YouTube channel"
                            >
                              {ytDisconnecting ? "..." : "Unlink"}
                            </button>
                          </Popconfirm>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setYtError("");
                            setYtPreview(null);
                            setYtInput("");
                            setIsYtModalOpen(true);
                          }}
                          className="px-3 py-1 text-[11px] font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 rounded-lg shadow-xs flex items-center gap-1 cursor-pointer transition-all"
                        >
                          <YoutubeOutlined className="text-[10px]" />
                          <span>Connect Channel</span>
                        </button>
                      )}
                    </div>

                    {hasYouTube ? (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2.5">
                          {activeYt?.thumbnailUrl && (
                            <img
                              src={activeYt.thumbnailUrl}
                              alt={activeYt.title || "YouTube"}
                              className="w-7 h-7 rounded-full object-cover border border-slate-200"
                            />
                          )}
                          <div className="min-w-0">
                            <span className="font-extrabold text-slate-900 text-xs truncate block">
                              {activeYt?.title || activeYt?.handle}
                            </span>
                            <span className="text-[11px] text-red-600 font-semibold block">
                              {activeYt?.handle || activeYt?.channelId}
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2 pt-1 text-center text-xs">
                          <div className="p-2 rounded-lg bg-white border border-slate-200">
                            <div className="text-[9px] uppercase font-bold text-slate-400">
                              Subscribers
                            </div>
                            <div className="font-extrabold text-slate-900">
                              {formatMetric(activeYt?.subscriberCount || 0)}
                            </div>
                          </div>
                          <div className="p-2 rounded-lg bg-white border border-slate-200">
                            <div className="text-[9px] uppercase font-bold text-slate-400">
                              Total Views
                            </div>
                            <div className="font-extrabold text-slate-900">
                              {formatMetric(activeYt?.viewCount || 0)}
                            </div>
                          </div>
                          <div className="p-2 rounded-lg bg-white border border-slate-200">
                            <div className="text-[9px] uppercase font-bold text-slate-400">
                              Videos
                            </div>
                            <div className="font-extrabold text-slate-900">
                              {formatMetric(activeYt?.videoCount || 0)}
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-500">
                        Connect your YouTube channel using your @handle or URL
                        to automatically fetch and verify live subscribers,
                        video reach, and engagement metrics via the official
                        YouTube API.
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 3: PRICING & AVAILABILITY */}
              {activeTab === "pricing" && (
                <div className="space-y-4">
                  {/* Availability Toggle */}
                  <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                    <div>
                      <div className="text-xs font-bold text-slate-900">
                        Available for Collaborations
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Allow brands to discover and send campaign invites to
                        you
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.availability}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            availability: e.target.checked,
                          })
                        }
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
                    </label>
                  </div>

                  {/* Rate Card Inputs */}
                  <div className="space-y-3">
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-4">
                      <div>
                        <div className="text-xs font-bold text-slate-900">
                          Sponsored Feed Post ($)
                        </div>
                        <div className="text-[11px] text-slate-400">
                          Standard single post rate
                        </div>
                      </div>
                      <div className="relative w-32">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">
                          $
                        </span>
                        <input
                          type="number"
                          min="0"
                          value={formData.pricingPost}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              pricingPost: e.target.value,
                            })
                          }
                          className="w-full pl-7 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-black text-right"
                        />
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-4">
                      <div>
                        <div className="text-xs font-bold text-slate-900">
                          Dedicated Reel / Video ($)
                        </div>
                        <div className="text-[11px] text-slate-400">
                          Short video deliverable rate
                        </div>
                      </div>
                      <div className="relative w-32">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">
                          $
                        </span>
                        <input
                          type="number"
                          min="0"
                          value={formData.pricingReel}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              pricingReel: e.target.value,
                            })
                          }
                          className="w-full pl-7 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-black text-right"
                        />
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-4">
                      <div>
                        <div className="text-xs font-bold text-slate-900">
                          Story + Link ($)
                        </div>
                        <div className="text-[11px] text-slate-400">
                          24h story frame rate
                        </div>
                      </div>
                      <div className="relative w-32">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">
                          $
                        </span>
                        <input
                          type="number"
                          min="0"
                          value={formData.pricingStory}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              pricingStory: e.target.value,
                            })
                          }
                          className="w-full pl-7 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-black text-right"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: WORK (workTitle, platform choose, url add) */}
              {activeTab === "work" && (
                <div className="space-y-6">
                  {/* Form to Add Work */}
                  <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="font-extrabold text-xs text-slate-900 flex items-center gap-1.5">
                        <PlusOutlined className="text-red-500" />
                        <span>Add Work Deliverable</span>
                      </div>
                      <span className="text-[10px] text-slate-400">
                        Choose platform & add live work details
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {/* Work Title */}
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Work Title *
                        </label>
                        <input
                          type="text"
                          value={newWork.title}
                          onChange={(e) =>
                            setNewWork({ ...newWork, title: e.target.value })
                          }
                          placeholder="e.g. Wireless Headphone Unboxing & Review Campaign"
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all"
                        />
                      </div>

                      {/* Platform Choose */}
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Platform *
                        </label>
                        <select
                          value={newWork.platform}
                          onChange={(e) =>
                            setNewWork({ ...newWork, platform: e.target.value })
                          }
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all cursor-pointer"
                        >
                          {WORK_PLATFORMS.map((plat) => (
                            <option key={plat} value={plat}>
                              {plat}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* URL / Live Link */}
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Work URL / Live Link *
                        </label>
                        <input
                          type="url"
                          value={newWork.url}
                          onChange={(e) =>
                            setNewWork({ ...newWork, url: e.target.value })
                          }
                          placeholder={
                            newWork.platform === "YouTube"
                              ? "https://youtube.com/watch?v=..."
                              : "https://instagram.com/reel/..."
                          }
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleAddWork}
                      className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 active:scale-[0.99] text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <PlusOutlined />
                      <span>Add Work to Portfolio List</span>
                    </button>
                  </div>

                  {/* List of Added Works */}
                  <div className="space-y-3">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Work Deliverables ({formData.work?.length || 0})
                    </div>

                    {formData.work && formData.work.length > 0 ? (
                      <div className="space-y-2.5">
                        {formData.work.map((item, idx) => {
                          const badge = getWorkPlatformBadge(item.platform);
                          return (
                            <div
                              key={idx}
                              className="p-3.5 rounded-2xl bg-white border border-slate-200 flex items-center justify-between gap-3 hover:border-slate-300 transition-all"
                            >
                              <div className="space-y-1.5 flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span
                                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border ${badge.color}`}
                                  >
                                    {badge.icon}
                                    <span>{item.platform || badge.label}</span>
                                  </span>
                                  <span className="font-extrabold text-xs text-slate-900 truncate">
                                    {item.title}
                                  </span>
                                </div>
                                <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                                  {item.url && (
                                    <a
                                      href={
                                        item.url.startsWith("http")
                                          ? item.url
                                          : `https://${item.url}`
                                      }
                                      target="_blank"
                                      rel="noreferrer"
                                      className="text-red-600 hover:underline truncate max-w-[260px] inline-flex items-center gap-1 font-semibold"
                                    >
                                      <LinkOutlined className="text-[10px]" />
                                      <span className="truncate">
                                        {item.url}
                                      </span>
                                    </a>
                                  )}
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleRemoveWork(idx)}
                                className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 text-xs font-bold cursor-pointer transition-colors"
                                title="Remove work"
                              >
                                <DeleteOutlined />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic">
                        No work items added yet. Fill out the form above to add
                        your previous work.
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Modal Footer Controls */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 active:from-red-700 active:to-rose-700 text-white font-bold text-xs rounded-xl shadow-md shadow-red-600/25 hover:shadow-red-600/35 transition-all disabled:opacity-50 flex items-center gap-2 cursor-pointer"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================== YOUTUBE CONNECT & LIVE PREVIEW MODAL ===================== */}
      {isYtModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between shrink-0 bg-gradient-to-r from-red-50/70 via-rose-50/40 to-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-red-600 text-white flex items-center justify-center text-xl shadow-md shadow-red-600/25 shrink-0">
                  <YoutubeOutlined />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
                    Connect YouTube Channel
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Search and verify your channel via YouTube Data API
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsYtModalOpen(false);
                  setYtPreview(null);
                  setYtError("");
                }}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-4 flex-1">
              {/* Input Form */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  YouTube Handle, Channel ID, or URL
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={ytInput}
                    onChange={(e) => {
                      setYtInput(e.target.value);
                      setYtError("");
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handlePreviewYouTube();
                      }
                    }}
                    placeholder="e.g. @MrBeast or https://youtube.com/@..."
                    className="flex-1 px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                  />
                  <button
                    type="button"
                    onClick={() => handlePreviewYouTube()}
                    disabled={ytPreviewLoading || !ytInput.trim()}
                    className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-xs transition-all disabled:opacity-50 flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    {ytPreviewLoading ? (
                      <SyncOutlined spin className="text-xs" />
                    ) : (
                      <SearchOutlined className="text-xs" />
                    )}
                    <span>{ytPreviewLoading ? "Searching..." : "Preview"}</span>
                  </button>
                </div>
                <p className="text-[11px] text-slate-400 mt-1.5">
                  Supports YouTube handle (e.g.{" "}
                  <span className="font-semibold text-slate-600">@Handle</span>
                  ), channel ID (
                  <span className="font-semibold text-slate-600">UC...</span>),
                  or any direct YouTube link.
                </p>
              </div>

              {/* Error Message Alert */}
              {ytError && (
                <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200/80 text-rose-700 text-xs font-semibold flex items-center gap-2">
                  <WarningOutlined className="text-rose-500 text-base shrink-0" />
                  <span>{ytError}</span>
                </div>
              )}

              {/* Live Channel Preview Card */}
              {ytPreview && (
                <div className="bg-slate-50/80 rounded-2xl border border-slate-200/90 overflow-hidden space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                  {/* Channel Banner & Header */}
                  <div className="relative">
                    {ytPreview.bannerUrl ? (
                      <img
                        src={ytPreview.bannerUrl}
                        alt={ytPreview.title}
                        className="w-full h-24 sm:h-28 object-cover"
                      />
                    ) : (
                      <div className="w-full h-20 bg-gradient-to-r from-red-600 via-rose-600 to-amber-500" />
                    )}

                    {/* Channel Avatar */}
                    <div className="p-4 pt-0 flex items-end gap-3.5 -mt-6">
                      {ytPreview.thumbnailUrl ? (
                        <img
                          src={ytPreview.thumbnailUrl}
                          alt={ytPreview.title}
                          className="w-14 h-14 rounded-2xl object-cover border-2 border-white shadow-md bg-white shrink-0"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-2xl bg-red-600 text-white flex items-center justify-center text-2xl border-2 border-white shadow-md shrink-0">
                          <YoutubeOutlined />
                        </div>
                      )}
                      <div className="min-w-0 pb-1">
                        <h4 className="text-sm font-black text-slate-900 truncate flex items-center gap-1.5">
                          <span>{ytPreview.title}</span>
                          <CheckCircleFilled className="text-red-600 text-xs" />
                        </h4>
                        <p className="text-[11px] font-bold text-red-600 truncate">
                          {ytPreview.handle || ytPreview.customUrl}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Channel Statistics Grid */}
                  <div className="px-4 pb-4 space-y-3">
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="p-2 rounded-xl bg-white border border-slate-200/80">
                        <div className="text-[9px] uppercase font-extrabold text-slate-400">
                          Subscribers
                        </div>
                        <div className="text-sm font-black text-slate-900 mt-0.5">
                          {formatMetric(ytPreview.subscriberCount)}
                        </div>
                      </div>
                      <div className="p-2 rounded-xl bg-white border border-slate-200/80">
                        <div className="text-[9px] uppercase font-extrabold text-slate-400">
                          Total Views
                        </div>
                        <div className="text-sm font-black text-slate-900 mt-0.5">
                          {formatMetric(ytPreview.viewCount)}
                        </div>
                      </div>
                      <div className="p-2 rounded-xl bg-white border border-slate-200/80">
                        <div className="text-[9px] uppercase font-extrabold text-slate-400">
                          Videos
                        </div>
                        <div className="text-sm font-black text-slate-900 mt-0.5">
                          {formatMetric(ytPreview.videoCount)}
                        </div>
                      </div>
                    </div>

                    {/* Recent Uploads Peek */}
                    {Array.isArray(ytPreview.recentVideos) &&
                      ytPreview.recentVideos.length > 0 && (
                        <div>
                          <div className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider mb-2">
                            Latest Videos Found ({ytPreview.recentVideos.length}
                            )
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            {ytPreview.recentVideos.slice(0, 3).map((v) => (
                              <div
                                key={v.videoId}
                                className="rounded-lg overflow-hidden border border-slate-200 bg-white"
                              >
                                <img
                                  src={v.thumbnailUrl}
                                  alt={v.title}
                                  className="w-full aspect-video object-cover"
                                />
                                <p className="text-[10px] font-bold text-slate-800 p-1 truncate">
                                  {v.title}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer Controls */}
            <div className="p-4 sm:p-5 border-t border-slate-100 flex items-center justify-end gap-2.5 bg-slate-50/50 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setIsYtModalOpen(false);
                  setYtPreview(null);
                  setYtError("");
                }}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 rounded-xl transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConnectYouTube}
                disabled={ytConnecting || (!ytPreview && !ytInput.trim())}
                className="px-5 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-xs rounded-xl shadow-md shadow-red-600/25 transition-all disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
              >
                {ytConnecting ? (
                  <SyncOutlined spin className="text-xs" />
                ) : (
                  <YoutubeOutlined className="text-xs" />
                )}
                <span>
                  {ytConnecting
                    ? "Connecting..."
                    : ytPreview
                      ? `Connect "${ytPreview.title}"`
                      : "Connect Channel"}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
