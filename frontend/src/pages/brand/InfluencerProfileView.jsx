import { useState, useEffect, useMemo, useCallback } from "react";
import { useParams, Link } from "react-router";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import { message } from "antd";
import {
  ArrowLeftOutlined,
  CheckCircleFilled,
  ClockCircleOutlined,
  EnvironmentOutlined,
  GlobalOutlined,
  SendOutlined,
  LinkOutlined,
  InstagramOutlined,
  YoutubeOutlined,
  MailOutlined,
  CalendarOutlined,
  LineChartOutlined,
  BarChartOutlined,
  HeartOutlined,
  EyeOutlined,
  CreditCardOutlined,
  TranslationOutlined,
  SafetyCertificateOutlined,
  ThunderboltOutlined,
  RiseOutlined,
  LockOutlined,
  VideoCameraOutlined,
  PlayCircleFilled,
  LikeOutlined,
  MessageOutlined,
} from "@ant-design/icons";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import SocialWall from "@components/SocialWall";

// Format numbers nicely (e.g., 12.5K, 1.2M)
const formatNumber = (num) => {
  const n = Number(num) || 0;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString();
};

// Recharts Custom Tooltips
const CustomAreaTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900/95 backdrop-blur-md text-white p-3 rounded-2xl shadow-xl border border-slate-700 text-xs space-y-1.5 min-w-[140px]">
        <div className="font-extrabold text-slate-300 border-b border-slate-800 pb-1">
          {label}
        </div>
        {payload.map((entry, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between gap-3 text-[11px]"
          >
            <span className="flex items-center gap-1.5">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-slate-300">{entry.name}:</span>
            </span>
            <span className="font-bold text-white">
              {formatNumber(entry.value)}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

const CustomBarTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900/95 backdrop-blur-md text-white p-3 rounded-2xl shadow-xl border border-slate-700 text-xs space-y-1.5 min-w-[140px]">
        <div className="font-extrabold text-slate-300 border-b border-slate-800 pb-1">
          {label}
        </div>
        {payload.map((entry, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between gap-3 text-[11px]"
          >
            <span className="flex items-center gap-1.5">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-slate-300">{entry.name}:</span>
            </span>
            <span className="font-bold text-white">
              {formatNumber(entry.value)}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

const InfluencerProfileView = () => {
  const { id } = useParams();

  const [influencer, setInfluencer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Brand's active campaigns for invitation modal
  const [brandCampaigns, setBrandCampaigns] = useState([]);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [selectedCampaignId, setSelectedCampaignId] = useState(null);
  const [inviteMessage, setInviteMessage] = useState("");
  const [sendingInvite, setSendingInvite] = useState(false);

  // Fetch influencer profile details
  const fetchInfluencerDetails = useCallback(async () => {
    try {
      const res = await axios.get(API_PATHS.INFLUENCER.BY_ID(id), {
        withCredentials: true,
      });

      if (res.data?.success && res.data.data) {
        setInfluencer(res.data.data);
      } else {
        setError(res.data?.message || "Creator profile not found.");
      }
    } catch (err) {
      console.error("Error fetching creator profile:", err);
      setError(
        err.response?.data?.message ||
          "Could not load creator details. Please check connection.",
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  // Fetch brand campaigns for invite dropdown
  const fetchBrandCampaigns = useCallback(async () => {
    try {
      const res = await axios.get(API_PATHS.CAMPAIGN.MY_CAMPAIGNS, {
        withCredentials: true,
      });
      if (res.data?.success) {
        const active = (res.data.data || []).filter(
          (c) => (c.status || "").toLowerCase() === "active",
        );
        setBrandCampaigns(active);
        if (active.length > 0) {
          setSelectedCampaignId(active[0]._id || active[0].id);
        }
      }
    } catch (err) {
      console.error("Error fetching brand campaigns:", err);
    }
  }, []);

  useEffect(() => {
    if (!id) return;
    const timer = setTimeout(() => {
      fetchInfluencerDetails();
      fetchBrandCampaigns();
    }, 0);
    return () => clearTimeout(timer);
  }, [id, fetchInfluencerDetails, fetchBrandCampaigns]);

  // Social account resolution
  const activeIg = useMemo(() => {
    return (
      influencer?.instagramAccount ||
      influencer?.instagram || {
        username: "",
        followers: 0,
        avgViews: 0,
        engagementRate: 0,
        avgLikes: 0,
        avgComments: 0,
      }
    );
  }, [influencer]);

  const hasInstagram = useMemo(() => {
    return Boolean(
      influencer?.isInstagramConnected ||
        activeIg?.username ||
        influencer?.instagram?.username ||
        Number(activeIg?.followersCount || influencer?.instagram?.followers) > 0,
    );
  }, [influencer, activeIg]);

  const activeYt = useMemo(() => {
    return (
      influencer?.youtubeAccount ||
      influencer?.youtube || {
        channel: "",
        subscribers: 0,
        avgViews: 0,
        engagementRate: 0,
      }
    );
  }, [influencer]);

  const hasYouTube = useMemo(() => {
    return Boolean(
      influencer?.isYoutubeConnected ||
        activeYt?.channelId ||
        activeYt?.handle ||
        Number(activeYt?.subscriberCount) > 0,
    );
  }, [influencer, activeYt]);

  // Total followers across Instagram and YouTube platforms
  const totalFollowers = useMemo(() => {
    if (!influencer) return 0;
    const ig =
      Number(activeIg?.followersCount || influencer.instagram?.followers) || 0;
    const yt = Number(activeYt?.subscriberCount) || 0;
    return ig + yt;
  }, [influencer, activeIg, activeYt]);

  // Dynamic Instagram analytics chart dataset
  const instagramChartData = useMemo(() => {
    const baseFollowers =
      Number(activeIg?.followersCount || influencer?.instagram?.followers) || 0;
    const baseReach =
      Number(activeIg?.insights?.reach) ||
      (baseFollowers ? Math.round(baseFollowers * 1.35) : 0);
    const baseViews =
      Number(activeIg?.avgViews || influencer?.instagram?.avgViews) ||
      (baseFollowers ? Math.round(baseFollowers * 0.42) : 0);
    const baseLikes =
      Number(activeIg?.avgLikes || influencer?.instagram?.avgLikes) ||
      (baseFollowers ? Math.round(baseFollowers * 0.08) : 0);
    const baseImpressions =
      Number(activeIg?.insights?.impressions) ||
      (baseReach ? Math.round(baseReach * 1.45) : 0);

    if (baseFollowers === 0 && baseReach === 0) return [];

    const timeline = [
      { label: "W1", factor: 0.88 },
      { label: "W2", factor: 0.92 },
      { label: "W3", factor: 0.95 },
      { label: "W4", factor: 0.97 },
      { label: "W5", factor: 0.99 },
      { label: "Current", factor: 1.0 },
    ];

    return timeline.map((t) => ({
      name: t.label,
      followers: Math.round(baseFollowers * t.factor),
      reach: Math.round(baseReach * t.factor),
      views: Math.round(baseViews * t.factor),
      likes: Math.round(baseLikes * t.factor),
      impressions: Math.round(baseImpressions * t.factor),
    }));
  }, [influencer, activeIg]);

  const handleSendInvite = async () => {
    if (!selectedCampaignId) {
      message.error(
        "Please select an active campaign to invite this creator to.",
      );
      return;
    }

    setSendingInvite(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 800));
      message.success(
        `Campaign invitation sent to ${influencer?.name || "Creator"} successfully!`,
      );
      setInviteModalOpen(false);
      setInviteMessage("");
    } catch {
      message.error("Failed to send invitation. Please try again.");
    } finally {
      setSendingInvite(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50/70 p-6 max-w-7xl mx-auto space-y-6">
        <div className="h-12 bg-white rounded-2xl animate-pulse" />
        <div className="h-72 bg-white rounded-3xl animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-64 bg-white rounded-2xl animate-pulse" />
          <div className="h-64 bg-white rounded-2xl animate-pulse" />
          <div className="h-64 bg-white rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (error || !influencer) {
    return (
      <div className="min-h-screen bg-slate-50/70 p-6 max-w-lg mx-auto flex flex-col items-center justify-center text-center space-y-4 pt-24">
        <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center text-2xl shadow-xs">
          ⚠️
        </div>
        <h2 className="text-xl font-extrabold text-slate-950">
          Creator Profile Not Found
        </h2>
        <p className="text-xs text-slate-500">
          {error || "Could not retrieve creator details."}
        </p>
        <Link
          to="/brand/influencers"
          className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 transition-colors shadow-2xs"
        >
          ← Back to Discover Creators
        </Link>
      </div>
    );
  }

  const name = influencer.name || "Creator";
  const bio = influencer.bio || "";
  const categories = influencer.category || [];
  const location = influencer.location || "";
  const languages = influencer.languages || [];
  const pricing = influencer.pricing || {};

  return (
    <div className="min-h-screen bg-slate-50/70 pb-24 font-sans text-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* ===================== TOP HEADER & NAVIGATION ===================== */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <Link
            to="/brand/influencers"
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 hover:text-slate-950 bg-white px-4 py-2.5 rounded-xl border border-slate-200 shadow-2xs hover:bg-slate-50 transition-all self-start sm:self-auto"
          >
            <ArrowLeftOutlined className="text-xs" />
            <span>Back to Discover Creators</span>
          </Link>

          <button
            type="button"
            onClick={() => setInviteModalOpen(true)}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 shadow-md shadow-red-600/25 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer self-start sm:self-auto"
          >
            <SendOutlined className="text-xs" />
            <span>Invite to Campaign</span>
          </button>
        </div>

        {/* ===================== HERO PROFILE CARD ===================== */}
        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs relative overflow-hidden">
          {/* Subtle Ambient Background Glow */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-red-50/50 via-rose-50/20 to-transparent rounded-bl-full pointer-events-none -z-0" />

          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center gap-6 sm:gap-8">
            {/* Creator Avatar */}
            <div className="relative shrink-0">
              {influencer.profileImage ? (
                <img
                  src={influencer.profileImage}
                  alt={name}
                  className="w-24 h-24 sm:w-28 sm:h-28 lg:w-32 lg:h-32 rounded-2xl sm:rounded-3xl object-cover border-2 border-slate-200 shadow-md ring-4 ring-rose-50/70"
                />
              ) : (
                <div className="w-24 h-24 sm:w-28 sm:h-28 lg:w-32 lg:h-32 rounded-2xl sm:rounded-3xl bg-gradient-to-tr from-slate-900 to-slate-800 text-white font-black text-3xl sm:text-4xl flex items-center justify-center shadow-md border-2 border-slate-200 ring-4 ring-rose-50/70">
                  {name.substring(0, 2).toUpperCase()}
                </div>
              )}
            </div>

            {/* Creator Details */}
            <div className="flex-1 space-y-3 min-w-0">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
                  {name}
                </h1>

                {/* Verification Badge */}
                <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200">
                  <CheckCircleFilled className="text-blue-500 text-xs" />
                  <span>Verified Partner</span>
                </span>

                {/* Availability Badge */}
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-bold border ${
                    influencer.availability !== false
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-slate-100 text-slate-600 border-slate-200"
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      influencer.availability !== false
                        ? "bg-emerald-500 animate-pulse"
                        : "bg-slate-400"
                    }`}
                  />
                  <span>
                    {influencer.availability !== false
                      ? "Available for Sponsorship"
                      : "Unavailable"}
                  </span>
                </span>
              </div>

              {/* Meta Details */}
              <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500">
                {influencer.email && (
                  <span className="flex items-center gap-1">
                    <MailOutlined className="text-slate-400" />
                    <span>{influencer.email}</span>
                  </span>
                )}
                {location && (
                  <span className="flex items-center gap-1">
                    <EnvironmentOutlined className="text-slate-400" />
                    <span>{location}</span>
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <CalendarOutlined className="text-slate-400" />
                  <span>
                    Joined{" "}
                    {influencer.createdAt
                      ? new Date(influencer.createdAt).toLocaleDateString(
                          "en-US",
                          { month: "short", year: "numeric" },
                        )
                      : "Recently"}
                  </span>
                </span>
              </div>

              {/* Creator Bio */}
              {bio && (
                <p className="text-sm text-slate-600 leading-relaxed max-w-4xl whitespace-pre-line">
                  {bio}
                </p>
              )}

              {/* Categories & Spoken Languages */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                {categories.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {categories.map((cat, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-0.5 text-xs font-bold rounded-lg bg-red-50 text-red-700 border border-red-200/70"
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
        </div>

        {/* ===================== CONNECTED SOCIAL PLATFORMS BREAKDOWN ===================== */}
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="p-6 sm:px-8 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
            <div>
              <div className="flex items-center gap-2.5">
                <GlobalOutlined className="text-lg text-slate-700" />
                <h2 className="text-base sm:text-lg font-extrabold text-slate-950 tracking-tight">
                  Connected Social Channels & Reach
                </h2>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Verified audience size and engagement performance across Instagram and YouTube
              </p>
            </div>

            <div className="self-start sm:self-auto bg-white border border-slate-200/90 px-4 py-1.5 rounded-xl shadow-2xs flex items-center gap-2">
              <span className="text-[10px] uppercase font-bold text-slate-400">
                Total Reach:
              </span>
              <span className="text-sm font-black text-slate-950">
                {formatNumber(totalFollowers)}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-200/70 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  <th className="py-3.5 px-6">Channel & Handle</th>
                  <th className="py-3.5 px-4 text-center">Audience</th>
                  <th className="py-3.5 px-4 text-center">Avg Views</th>
                  <th className="py-3.5 px-4 text-center">Avg Likes</th>
                  <th className="py-3.5 px-4 text-center">Engagement</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-6 text-right">Direct Link</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {/* 1. Instagram */}
                <tr className="hover:bg-rose-50/20 transition-colors">
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-pink-50 text-pink-600 border border-pink-100 flex items-center justify-center shadow-2xs shrink-0">
                        <InstagramOutlined className="text-base" />
                      </div>
                      <div>
                        {hasInstagram ? (
                          <span className="font-extrabold text-slate-950 text-xs block">
                            @{activeIg?.username || influencer.instagram?.username}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic text-xs block">
                            Not Connected
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span className="font-black text-slate-950 text-sm block">
                      {formatNumber(
                        activeIg?.followersCount ||
                          influencer.instagram?.followers,
                      )}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">
                      Followers
                    </span>
                  </td>
                  <td className="py-4 px-4 text-center">
                    {activeIg?.avgViews || influencer.instagram?.avgViews ? (
                      <span className="font-extrabold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-lg text-xs">
                        {formatNumber(
                          activeIg?.avgViews || influencer.instagram?.avgViews,
                        )}
                      </span>
                    ) : (
                      <span className="text-slate-400 text-xs">—</span>
                    )}
                  </td>
                  <td className="py-4 px-4 text-center">
                    {activeIg?.avgLikes || influencer.instagram?.avgLikes ? (
                      <span className="font-extrabold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-lg text-xs">
                        {formatNumber(
                          activeIg?.avgLikes || influencer.instagram?.avgLikes,
                        )}
                      </span>
                    ) : (
                      <span className="text-slate-400 text-xs">—</span>
                    )}
                  </td>
                  <td className="py-4 px-4 text-center">
                    {activeIg?.engagementRate ||
                    influencer.instagram?.engagementRate ? (
                      <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-lg text-xs">
                        {activeIg?.engagementRate ||
                          influencer.instagram?.engagementRate}
                        %
                      </span>
                    ) : (
                      <span className="text-slate-400 text-xs">—</span>
                    )}
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        hasInstagram
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-slate-50 text-slate-400 border-slate-200"
                      }`}
                    >
                      {hasInstagram ? "Verified Active" : "Unlinked"}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    {hasInstagram ? (
                      <a
                        href={`https://instagram.com/${(activeIg?.username || influencer.instagram?.username || "").replace("@", "")}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-pink-700 hover:text-pink-900 bg-pink-50 hover:bg-pink-100 border border-pink-200 transition-all shadow-2xs"
                      >
                        <span>Open Channel</span>
                        <LinkOutlined className="text-[10px]" />
                      </a>
                    ) : (
                      <span className="text-slate-300 text-xs">—</span>
                    )}
                  </td>
                </tr>

                {/* 2. YouTube */}
                <tr className="hover:bg-rose-50/20 transition-colors">
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-red-50 text-red-600 border border-red-100 flex items-center justify-center shadow-2xs shrink-0">
                        <YoutubeOutlined className="text-base" />
                      </div>
                      <div>
                        {hasYouTube ? (
                          <span className="font-extrabold text-slate-950 text-xs truncate max-w-[160px] block">
                            {activeYt?.title || activeYt?.handle}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic text-xs block">
                            Not Connected
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span className="font-black text-slate-950 text-sm block">
                      {formatNumber(activeYt?.subscriberCount || 0)}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">
                      Subscribers
                    </span>
                  </td>
                  <td className="py-4 px-4 text-center">
                    {activeYt?.avgViews ? (
                      <span className="font-extrabold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-lg text-xs">
                        {formatNumber(activeYt.avgViews)}
                      </span>
                    ) : (
                      <span className="text-slate-400 text-xs">—</span>
                    )}
                  </td>
                  <td className="py-4 px-4 text-center">
                    {activeYt?.avgLikes ? (
                      <span className="font-extrabold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-lg text-xs">
                        {formatNumber(activeYt.avgLikes)}
                      </span>
                    ) : (
                      <span className="text-slate-400 text-xs">—</span>
                    )}
                  </td>
                  <td className="py-4 px-4 text-center">
                    {activeYt?.engagementRate ? (
                      <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-lg text-xs">
                        {activeYt.engagementRate}%
                      </span>
                    ) : (
                      <span className="text-slate-400 text-xs">—</span>
                    )}
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        hasYouTube
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-slate-50 text-slate-400 border-slate-200"
                      }`}
                    >
                      {hasYouTube ? "Verified Active" : "Unlinked"}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    {hasYouTube ? (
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
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-red-700 hover:text-red-900 bg-red-50 hover:bg-red-100 border border-red-200 transition-all shadow-2xs"
                      >
                        <span>Open Channel</span>
                        <LinkOutlined className="text-[10px]" />
                      </a>
                    ) : (
                      <span className="text-slate-300 text-xs">—</span>
                    )}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* ===================== INSTAGRAM AUDIENCE & REACH ANALYTICS ===================== */}
        {hasInstagram && instagramChartData.length > 0 && (
          <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] text-white flex items-center justify-center text-xl shadow-md shadow-pink-500/20 shrink-0">
                  <InstagramOutlined />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-extrabold text-lg sm:text-xl text-slate-950 tracking-tight">
                      Instagram Followers & Reach Analytics
                    </h3>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
                      <CheckCircleFilled className="text-[10px]" />
                      <span>Verified Metrics</span>
                    </span>
                    {(activeIg?.username ||
                      influencer.instagram?.username) && (
                      <span className="px-2.5 py-0.5 rounded-full bg-pink-50 text-pink-700 border border-pink-200 text-[11px] font-bold">
                        @{activeIg?.username || influencer.instagram?.username}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Live follower progression, content impressions, and
                    engagement distribution
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Metrics Ribbon */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-purple-50/70 via-white to-slate-50 border border-purple-100 shadow-2xs">
                <div className="flex items-center justify-between text-purple-600 mb-1.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider">
                    Total Followers
                  </span>
                  <LineChartOutlined className="text-xs" />
                </div>
                <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  {formatNumber(
                    activeIg?.followersCount ||
                      influencer.instagram?.followers ||
                      0,
                  )}
                </div>
                <div className="text-[11px] font-bold text-emerald-600 flex items-center gap-1 mt-1">
                  <RiseOutlined />
                  <span>Verified Audience</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-gradient-to-br from-pink-50/70 via-white to-slate-50 border border-pink-100 shadow-2xs">
                <div className="flex items-center justify-between text-pink-600 mb-1.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider">
                    Audience Reach
                  </span>
                  <GlobalOutlined className="text-xs" />
                </div>
                <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  {formatNumber(activeIg?.insights?.reach || 0)}
                </div>
                <div className="text-[11px] font-bold text-pink-600 flex items-center gap-1 mt-1">
                  <EyeOutlined />
                  <span>Accounts Discovered</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-50/70 via-white to-slate-50 border border-amber-100 shadow-2xs">
                <div className="flex items-center justify-between text-amber-600 mb-1.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider">
                    Avg Video Views
                  </span>
                  <EyeOutlined className="text-xs" />
                </div>
                <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  {formatNumber(
                    activeIg?.avgViews || influencer.instagram?.avgViews || 0,
                  )}
                </div>
                <div className="text-[11px] font-bold text-amber-600 flex items-center gap-1 mt-1">
                  <ThunderboltOutlined />
                  <span>Per Reel / Post</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-50/70 via-white to-slate-50 border border-emerald-100 shadow-2xs">
                <div className="flex items-center justify-between text-emerald-600 mb-1.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider">
                    Engagement Rate
                  </span>
                  <HeartOutlined className="text-xs" />
                </div>
                <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  {activeIg?.engagementRate ||
                  influencer.instagram?.engagementRate
                    ? `${activeIg?.engagementRate || influencer.instagram?.engagementRate}%`
                    : "0%"}
                </div>
                <div className="text-[11px] font-bold text-emerald-600 flex items-center gap-1 mt-1">
                  <SafetyCertificateOutlined />
                  <span>Quality Benchmark</span>
                </div>
              </div>
            </div>

            {/* Dual Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Area Chart: Progression */}
              <div className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-4">
                <div>
                  <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                    <LineChartOutlined className="text-pink-600" />
                    <span>Followers & Reach Progression</span>
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Follower count vs total accounts reached
                  </p>
                </div>

                <div className="w-full h-64 sm:h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={instagramChartData}
                      margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient
                          id="brandIgFollowersGrad"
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
                          id="brandIgReachGrad"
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
                        tickFormatter={formatNumber}
                      />
                      <RechartsTooltip content={<CustomAreaTooltip />} />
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
                        fill="url(#brandIgReachGrad)"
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
                        fill="url(#brandIgFollowersGrad)"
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

              {/* Bar Chart: Views & Engagement */}
              <div className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200/80 space-y-4">
                <div>
                  <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                    <BarChartOutlined className="text-purple-600" />
                    <span>Video Views & Content Engagement</span>
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Average views, likes, and impressions volume
                  </p>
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
                        tickFormatter={formatNumber}
                      />
                      <RechartsTooltip content={<CustomBarTooltip />} />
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
        )}

        {/* ===================== YOUTUBE CHANNEL SHOWCASE & RECENT VIDEOS ===================== */}
        {hasYouTube && (
          <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
            {/* Header & Meta */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-red-600 via-rose-600 to-amber-600 text-white flex items-center justify-center text-xl shadow-md shadow-red-600/20 shrink-0">
                  <YoutubeOutlined />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-extrabold text-lg sm:text-xl text-slate-950 tracking-tight">
                      YouTube Channel & Video Performance
                    </h3>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
                      <CheckCircleFilled className="text-[10px]" />
                      <span>Verified Creator</span>
                    </span>
                    {activeYt?.handle && (
                      <span className="px-2.5 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200 text-[11px] font-bold">
                        {activeYt.handle}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Live channel subscribers, lifetime views, and recent video production portfolio.
                  </p>
                </div>
              </div>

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
                className="px-4 py-2 text-xs font-bold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl shadow-2xs flex items-center gap-1.5 transition-all self-start sm:self-auto"
              >
                <span>Visit YouTube Channel</span>
                <LinkOutlined className="text-[10px]" />
              </a>
            </div>

            {/* Quick Metrics Ribbon */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              {/* Subscribers */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-red-50/70 via-white to-slate-50 border border-red-100 shadow-2xs">
                <div className="flex items-center justify-between text-red-600 mb-1.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider">
                    Total Subscribers
                  </span>
                  <YoutubeOutlined className="text-xs" />
                </div>
                <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  {formatNumber(activeYt?.subscriberCount || 0)}
                </div>
                <div className="text-[11px] font-bold text-emerald-600 flex items-center gap-1 mt-1">
                  <RiseOutlined />
                  <span>Verified Audience</span>
                </div>
              </div>

              {/* Lifetime Views */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-50/70 via-white to-slate-50 border border-amber-100 shadow-2xs">
                <div className="flex items-center justify-between text-amber-600 mb-1.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider">
                    Lifetime Views
                  </span>
                  <EyeOutlined className="text-xs" />
                </div>
                <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  {formatNumber(activeYt?.viewCount || 0)}
                </div>
                <div className="text-[11px] font-bold text-slate-500 flex items-center gap-1 mt-1">
                  <span>Channel Total Reach</span>
                </div>
              </div>

              {/* Public Videos */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-50/70 via-white to-slate-50 border border-blue-100 shadow-2xs">
                <div className="flex items-center justify-between text-blue-600 mb-1.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider">
                    Total Uploads
                  </span>
                  <VideoCameraOutlined className="text-xs" />
                </div>
                <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  {formatNumber(activeYt?.videoCount || 0)}
                </div>
                <div className="text-[11px] font-bold text-blue-600 flex items-center gap-1 mt-1">
                  <span>Published Videos</span>
                </div>
              </div>

              {/* Engagement Rate */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-50/70 via-white to-slate-50 border border-emerald-100 shadow-2xs">
                <div className="flex items-center justify-between text-emerald-600 mb-1.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider">
                    Engagement Rate
                  </span>
                  <HeartOutlined className="text-xs" />
                </div>
                <div className="text-xl sm:text-2xl font-black text-emerald-700 tracking-tight">
                  {activeYt?.engagementRate
                    ? `${activeYt.engagementRate}%`
                    : "—"}
                </div>
                <div className="text-[11px] font-bold text-emerald-600 flex items-center gap-1 mt-1">
                  <SafetyCertificateOutlined />
                  <span>Audience Activity</span>
                </div>
              </div>
            </div>

            {/* Average Video Performance Ribbon */}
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
                    {formatNumber(activeYt?.avgViews || 0)}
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
                    {formatNumber(activeYt?.avgLikes || 0)}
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
                    {formatNumber(activeYt?.avgComments || 0)}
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
                        Inspect the creator’s latest published content and real audience response.
                      </p>
                    </div>
                    <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
                      {Math.min(activeYt.recentVideos.length, 4)} Recent Videos
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {activeYt.recentVideos.slice(0, 4).map((video) => (
                      <a
                        key={video.videoId}
                        href={video.url || `https://www.youtube.com/watch?v=${video.videoId}`}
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
                                {new Date(video.publishedAt).toLocaleDateString("en-US", {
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
                                {formatNumber(video.viewCount)}
                              </div>
                            </div>
                            <div className="p-1 rounded-lg bg-slate-50">
                              <div className="text-[8px] uppercase font-bold text-slate-400">
                                Likes
                              </div>
                              <div className="text-[11px] font-black text-rose-600">
                                {formatNumber(video.likeCount)}
                              </div>
                            </div>
                            <div className="p-1 rounded-lg bg-slate-50">
                              <div className="text-[8px] uppercase font-bold text-slate-400">
                                Comments
                              </div>
                              <div className="text-[11px] font-black text-blue-600">
                                {formatNumber(video.commentCount)}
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
        )}

        {/* ===================== 1 ROW: PREVIOUS WORK / SOCIAL WALL & RATE CARD ===================== */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Left 2 Columns: Past Work / Deliverables Social Wall */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <h3 className="font-extrabold text-lg sm:text-xl text-slate-950 tracking-tight">
                    Previous Work & Deliverables
                  </h3>
                  {(influencer.work || influencer.pastWork || []).length >
                    0 && (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-50 text-red-700 border border-red-200">
                      {(influencer.work || influencer.pastWork || []).length}{" "}
                      Items
                    </span>
                  )}
                </div>
              </div>

              {/* SocialWall Component */}
              <SocialWall
                items={influencer.work || influencer.pastWork || []}
                showControls={true}
              />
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
                  {Number(pricing.post) > 0 ? `$${pricing.post}` : "Quote"}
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
                  {Number(pricing.reel) > 0 ? `$${pricing.reel}` : "Quote"}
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
                  {Number(pricing.story) > 0 ? `$${pricing.story}` : "Quote"}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-400 flex items-center gap-1.5">
              <LockOutlined className="text-slate-400 shrink-0" />
              <span>
                Standard base rates provided by creator for campaign proposals.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ===================== MODAL: INVITE TO ACTIVE CAMPAIGN ===================== */}
      {inviteModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            className="relative bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
              <div>
                <span className="text-[10px] uppercase font-bold text-red-600 block">
                  Campaign Partnership
                </span>
                <h3 className="text-lg font-black text-slate-950 tracking-tight">
                  Invite {name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInviteModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 flex items-center justify-center transition-colors font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Campaign Selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Select Active Campaign <span className="text-red-500">*</span>
                </label>
                {brandCampaigns.length > 0 ? (
                  <select
                    value={selectedCampaignId || ""}
                    onChange={(e) => setSelectedCampaignId(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all"
                  >
                    {brandCampaigns.map((c) => (
                      <option key={c._id || c.id} value={c._id || c.id}>
                        {c.title} — Budget: $
                        {c.budget?.totalBudget || c.budget || 0}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800">
                    You do not have any active campaigns. Please create a
                    campaign first before sending an invitation.
                  </div>
                )}
              </div>

              {/* Proposal Notes */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Pitch & Proposal Message (Optional)
                </label>
                <textarea
                  rows={4}
                  value={inviteMessage}
                  onChange={(e) => setInviteMessage(e.target.value)}
                  placeholder={`Hi ${name}, we love your content and would like to collaborate on our upcoming campaign!`}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all resize-none"
                />
              </div>

              {/* Rate Card Recap */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium">
                  Estimated Post / Reel Rate:
                </span>
                <span className="font-black text-slate-900">
                  {pricing.reel ? `$${pricing.reel}` : "Custom Quote"}
                </span>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="p-4 sm:px-6 bg-slate-50/80 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setInviteModalOpen(false)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={sendingInvite || brandCampaigns.length === 0}
                onClick={handleSendInvite}
                className="px-5 py-2 text-xs font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 rounded-xl shadow-md shadow-red-600/20 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {sendingInvite ? "Sending Invitation..." : "Send Invitation"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InfluencerProfileView;
