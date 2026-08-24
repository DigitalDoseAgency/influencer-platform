import React, { useState, useEffect, useMemo } from "react";
import { useParams, Link, useNavigate } from "react-router";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import {
  ArrowLeftOutlined,
  CheckCircleFilled,
  EnvironmentOutlined,
  MailOutlined,
  CalendarOutlined,
  InstagramOutlined,
  YoutubeOutlined,
  SafetyCertificateOutlined,
  DollarOutlined,
  RiseOutlined,
  EyeOutlined,
  HeartOutlined,
  MessageOutlined,
  VideoCameraOutlined,
  PlayCircleFilled,
  ExportOutlined,
  GlobalOutlined,
  TrophyOutlined,
  ThunderboltOutlined,
  LinkOutlined,
  UserOutlined,
  ReloadOutlined,
} from "@ant-design/icons";

// Helper to format numbers (1.2K, 3.4M)
const formatNumber = (num) => {
  const n = Number(num) || 0;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString();
};

// Currency formatter
const formatCurrency = (val) => {
  const num = Number(val) || 0;
  if (num === 0) return "Quote";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(num);
};

export default function AdminInfluencerDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [influencer, setInfluencer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCreatorDetails = async () => {
    if (!id) return;
    setLoading(true);
    setError("");

    try {
      const res = await axios.get(API_PATHS.INFLUENCER.BY_ID(id), {
        withCredentials: true,
      });

      if (res.data?.success && res.data?.data) {
        setInfluencer(res.data.data);
      } else {
        setError(res.data?.message || "Creator profile not found.");
      }
    } catch (err) {
      console.error("Error fetching admin creator details:", err);
      setError(
        err.response?.data?.message ||
          "Could not load creator details. Please check the network connection."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCreatorDetails();
  }, [id]);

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
        Number(activeIg?.followersCount || influencer?.instagram?.followers) > 0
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
        Number(activeYt?.subscriberCount || activeYt?.subscribers) > 0
    );
  }, [influencer, activeYt]);

  const totalAudience = useMemo(() => {
    if (!influencer) return 0;
    const ig =
      Number(activeIg?.followersCount || influencer?.instagram?.followers) || 0;
    const yt =
      Number(activeYt?.subscriberCount || activeYt?.subscribers) || 0;
    return ig + yt;
  }, [influencer, activeIg, activeYt]);

  if (loading) {
    return (
      <div className="min-h-[80vh] p-6 max-w-7xl mx-auto space-y-6">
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
      <div className="min-h-[70vh] p-6 max-w-lg mx-auto flex flex-col items-center justify-center text-center space-y-4 pt-20">
        <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center text-2xl shadow-xs">
          ⚠️
        </div>
        <h2 className="text-xl font-extrabold text-slate-950">
          Creator Profile Not Found
        </h2>
        <p className="text-xs text-slate-500">
          {error || "Could not retrieve creator details from the database."}
        </p>
        <Link
          to="/admin/influencers"
          className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 transition-colors shadow-2xs inline-flex items-center gap-2"
        >
          <ArrowLeftOutlined />
          <span>Back to All Creators</span>
        </Link>
      </div>
    );
  }

  const name = influencer.name || "Creator";
  const bio = influencer.bio || "";
  const categories = Array.isArray(influencer.category)
    ? influencer.category
    : typeof influencer.category === "string" && influencer.category
    ? influencer.category.split(",").map((c) => c.trim()).filter(Boolean)
    : [];
  const location =
    typeof influencer.location === "object"
      ? `${influencer.location.city || ""}, ${influencer.location.country || ""}`
      : influencer.location || "";
  const languages = Array.isArray(influencer.languages)
    ? influencer.languages
    : [];
  const pricing = influencer.pricing || {};
  const workItems = Array.isArray(influencer.work)
    ? influencer.work
    : Array.isArray(influencer.pastWork)
    ? influencer.pastWork
    : [];

  return (
    <div className="space-y-6 pb-16 font-sans">
      {/* Top Header Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Link
          to="/admin/influencers"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 hover:text-slate-950 bg-white px-4 py-2.5 rounded-xl border border-slate-200 shadow-2xs hover:bg-slate-50 transition-all self-start"
        >
          <ArrowLeftOutlined className="text-xs" />
          <span>Back to All Creators</span>
        </Link>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={fetchCreatorDetails}
            className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl shadow-2xs inline-flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <ReloadOutlined className="text-xs" />
            <span>Refresh Data</span>
          </button>
        </div>
      </div>

      {/* Hero Creator Header Card */}
      <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-red-50/50 via-rose-50/20 to-transparent rounded-bl-full pointer-events-none -z-0" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center gap-6 sm:gap-8">
          {/* Creator Profile Image */}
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

          {/* Core Info */}
          <div className="flex-1 space-y-3 min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
                {name}
              </h1>
              <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200">
                <SafetyCertificateOutlined className="text-blue-500 text-xs" />
                <span>Verified Creator</span>
              </span>

              <span
                className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-bold border ${
                  influencer.availability === false
                    ? "bg-slate-100 text-slate-600 border-slate-200"
                    : "bg-emerald-50 text-emerald-700 border-emerald-200"
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    influencer.availability === false
                      ? "bg-slate-400"
                      : "bg-emerald-500 animate-pulse"
                  }`}
                />
                <span>
                  {influencer.availability === false
                    ? "Booked Out"
                    : "Available for Sponsorships"}
                </span>
              </span>
            </div>

            {/* Sub-meta details */}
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
                  Registered{" "}
                  {influencer.createdAt
                    ? new Date(influencer.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })
                    : "Recently"}
                </span>
              </span>
            </div>

            {bio && (
              <p className="text-sm text-slate-600 leading-relaxed max-w-4xl whitespace-pre-line">
                {bio}
              </p>
            )}

            {/* Badges: Categories & Languages */}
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
                    <GlobalOutlined className="text-slate-400" /> Languages:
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

      {/* 4 Stat KPI Metric Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
            Total Combined Audience
          </span>
          <div className="text-2xl font-black text-slate-900 mt-1">
            {formatNumber(totalAudience)}
          </div>
          <div className="text-[11px] text-emerald-600 font-bold flex items-center gap-1 mt-1">
            <CheckCircleFilled className="text-xs" />
            <span>Verified Reach</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
            Starting Post Rate
          </span>
          <div className="text-2xl font-black text-slate-900 mt-1">
            {formatCurrency(pricing?.post || pricing?.reel)}
          </div>
          <div className="text-[11px] text-slate-400 font-medium mt-1">
            Rate Card Baseline
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
            Avg Engagement Rate
          </span>
          <div className="text-2xl font-black text-emerald-600 mt-1">
            {activeIg?.engagementRate || activeYt?.engagementRate
              ? `${activeIg?.engagementRate || activeYt?.engagementRate}%`
              : "—"}
          </div>
          <div className="text-[11px] text-emerald-600 font-bold flex items-center gap-1 mt-1">
            <RiseOutlined className="text-xs" />
            <span>Audience Response</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
            Portfolio Deliverables
          </span>
          <div className="text-2xl font-black text-slate-900 mt-1">
            {workItems.length}
          </div>
          <div className="text-[11px] text-blue-600 font-bold flex items-center gap-1 mt-1">
            <TrophyOutlined className="text-xs" />
            <span>Completed Work</span>
          </div>
        </div>
      </div>

      {/* Connected Channels Summary Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="p-6 sm:px-8 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-950 tracking-tight">
              Connected Social Channels & Metrics
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Verified audience size and engagement performance across Instagram and YouTube
            </p>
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
              {/* Instagram Row */}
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
                    {formatNumber(activeIg?.followersCount || influencer.instagram?.followers)}
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium">Followers</span>
                </td>
                <td className="py-4 px-4 text-center">
                  {activeIg?.avgViews || influencer.instagram?.avgViews ? (
                    <span className="font-extrabold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-lg text-xs">
                      {formatNumber(activeIg?.avgViews || influencer.instagram?.avgViews)}
                    </span>
                  ) : (
                    <span className="text-slate-400 text-xs">—</span>
                  )}
                </td>
                <td className="py-4 px-4 text-center">
                  {activeIg?.avgLikes || influencer.instagram?.avgLikes ? (
                    <span className="font-extrabold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-lg text-xs">
                      {formatNumber(activeIg?.avgLikes || influencer.instagram?.avgLikes)}
                    </span>
                  ) : (
                    <span className="text-slate-400 text-xs">—</span>
                  )}
                </td>
                <td className="py-4 px-4 text-center">
                  {activeIg?.engagementRate || influencer.instagram?.engagementRate ? (
                    <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-lg text-xs">
                      {activeIg?.engagementRate || influencer.instagram?.engagementRate}%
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
                      <ExportOutlined className="text-[10px]" />
                    </a>
                  ) : (
                    <span className="text-slate-300 text-xs">—</span>
                  )}
                </td>
              </tr>

              {/* YouTube Row */}
              <tr className="hover:bg-rose-50/20 transition-colors">
                <td className="py-4 px-6">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-red-50 text-red-600 border border-red-100 flex items-center justify-center shadow-2xs shrink-0">
                      <YoutubeOutlined className="text-base" />
                    </div>
                    <div>
                      {hasYouTube ? (
                        <span className="font-extrabold text-slate-950 text-xs truncate max-w-[160px] block">
                          {activeYt?.title || activeYt?.handle || activeYt?.channel}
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
                    {formatNumber(activeYt?.subscriberCount || activeYt?.subscribers || 0)}
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium">Subscribers</span>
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
                      <ExportOutlined className="text-[10px]" />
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

      {/* YouTube Recent Uploads Grid (if available, limited to 4) */}
      {hasYouTube && Array.isArray(activeYt?.recentVideos) && activeYt.recentVideos.length > 0 && (
        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h3 className="font-extrabold text-base sm:text-lg text-slate-950 flex items-center gap-2">
                <VideoCameraOutlined className="text-red-600" />
                <span>Recent YouTube Video Uploads</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Creator’s published content portfolio and live engagement response.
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
                <div className="relative aspect-video w-full bg-slate-950 overflow-hidden">
                  <img
                    src={video.thumbnailUrl}
                    alt={video.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-black/25 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                    <div className="w-10 h-10 rounded-full bg-red-600/90 text-white flex items-center justify-center text-lg shadow-lg group-hover:scale-110 transition-transform">
                      <PlayCircleFilled />
                    </div>
                  </div>
                </div>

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
                      <div className="text-[8px] uppercase font-bold text-slate-400">Views</div>
                      <div className="text-[11px] font-black text-slate-900">
                        {formatNumber(video.viewCount)}
                      </div>
                    </div>
                    <div className="p-1 rounded-lg bg-slate-50">
                      <div className="text-[8px] uppercase font-bold text-slate-400">Likes</div>
                      <div className="text-[11px] font-black text-rose-600">
                        {formatNumber(video.likeCount)}
                      </div>
                    </div>
                    <div className="p-1 rounded-lg bg-slate-50">
                      <div className="text-[8px] uppercase font-bold text-slate-400">Comments</div>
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

      {/* Bottom Grid: Rate Card & Previous Work Portfolio */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left: Previous Work Portfolio */}
        <div className="lg:col-span-2 bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs space-y-5">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <TrophyOutlined className="text-xl text-amber-500" />
              <h3 className="font-extrabold text-base sm:text-lg text-slate-950 tracking-tight">
                Featured Work & Deliverables
              </h3>
            </div>
            {workItems.length > 0 && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-50 text-red-700 border border-red-200">
                {workItems.length} Deliverables
              </span>
            )}
          </div>

          {workItems.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-slate-400 text-xs">
              No previous work or media assets uploaded yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {workItems.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200 hover:border-slate-300 transition-all flex flex-col justify-between gap-3"
                >
                  <div>
                    <h4 className="text-xs font-black text-slate-900 leading-snug">
                      {item.title || `Campaign Deliverable #${idx + 1}`}
                    </h4>
                    {item.description && (
                      <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                        {item.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-200/60">
                    {item.engagement && (
                      <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-1">
                        <ThunderboltOutlined />
                        <span>{item.engagement}</span>
                      </span>
                    )}
                    {item.url && (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-bold text-rose-600 hover:text-rose-700 hover:underline inline-flex items-center gap-1 ml-auto"
                      >
                        <span>View Live</span>
                        <LinkOutlined />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Rate Card Pricing */}
        <div className="lg:col-span-1 bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs space-y-5">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <DollarOutlined className="text-xl text-slate-800" />
              <h3 className="font-extrabold text-base sm:text-lg text-slate-950 tracking-tight">
                Rate Card
              </h3>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-red-100 text-red-700 flex items-center justify-center text-[11px] font-black shrink-0">
                  POST
                </span>
                <div>
                  <div className="text-xs font-bold text-slate-900">Sponsored Post</div>
                  <div className="text-[11px] text-slate-500">Feed post / carousel</div>
                </div>
              </div>
              <div className="text-sm font-black text-slate-950">
                {pricing?.post ? formatCurrency(pricing.post) : "Quote"}
              </div>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center text-[11px] font-black shrink-0">
                  REEL
                </span>
                <div>
                  <div className="text-xs font-bold text-slate-900">Dedicated Reel</div>
                  <div className="text-[11px] text-slate-500">30-60s video deliverable</div>
                </div>
              </div>
              <div className="text-sm font-black text-slate-950">
                {pricing?.reel ? formatCurrency(pricing.reel) : "Quote"}
              </div>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center text-[11px] font-black shrink-0">
                  STORY
                </span>
                <div>
                  <div className="text-xs font-bold text-slate-900">Story + Link</div>
                  <div className="text-[11px] text-slate-500">24h story frame + link</div>
                </div>
              </div>
              <div className="text-sm font-black text-slate-950">
                {pricing?.story ? formatCurrency(pricing.story) : "Quote"}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
