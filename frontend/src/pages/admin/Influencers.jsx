import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import { Tooltip } from "antd";
import {
  TeamOutlined,
  UserOutlined,
  SafetyCertificateOutlined,
  CheckCircleFilled,
  GlobalOutlined,
  ClockCircleOutlined,
  SearchOutlined,
  EnvironmentOutlined,
  EyeOutlined,
  InstagramOutlined,
  YoutubeOutlined,
  DollarOutlined,
  RiseOutlined,
  ThunderboltOutlined,
  ReloadOutlined,
  FilterOutlined,
  LinkOutlined,
  FileTextOutlined,
  TrophyOutlined,
} from "@ant-design/icons";

// Number formatter helper (e.g. 1.2K, 3.4M)
const formatNumber = (val) => {
  const num = Number(val) || 0;
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return num.toLocaleString();
};

// Date formatter
const formatDate = (dateString) => {
  if (!dateString) return "—";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

// Currency formatter
const formatCurrency = (val) => {
  const num = Number(val) || 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(num);
};

// Helper to safely parse categories
const parseCategories = (cat) => {
  if (Array.isArray(cat))
    return cat.filter(Boolean).map((c) => String(c).trim());
  if (typeof cat === "string" && cat.trim()) {
    return cat
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);
  }
  return [];
};

export default function AdminInfluencers() {
  const [influencers, setInfluencers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPlatform, setSelectedPlatform] = useState("all");
  const [verificationFilter, setVerificationFilter] = useState("all");
  const [sortBy, setSortBy] = useState("followers");

  // Fetch influencers from MongoDB
  const fetchInfluencers = async () => {
    setLoading(true);
    try {
      const res = await axios.get(API_PATHS.INFLUENCER.ALL, {
        withCredentials: true,
      });

      if (res.data?.success && Array.isArray(res.data?.data)) {
        setInfluencers(res.data.data);
      } else {
        setInfluencers([]);
      }
    } catch (err) {
      console.error("Error fetching influencers from backend:", err);
      setInfluencers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInfluencers();
  }, []);

  // Helper to calculate total followers across Instagram & YouTube only
  const getTotalFollowers = (inf) => {
    const ig =
      Number(
        inf.instagramAccount?.followersCount || inf.instagram?.followers,
      ) || 0;
    const yt = Number(inf.youtube?.subscribers) || 0;
    return ig + yt;
  };

  // Overall Statistics
  const stats = useMemo(() => {
    const total = influencers.length;
    const verified = influencers.filter(
      (inf) => (inf.verification || "").toLowerCase() === "verified",
    ).length;

    const totalReach = influencers.reduce((sum, inf) => {
      return sum + getTotalFollowers(inf);
    }, 0);

    const pending = influencers.filter(
      (inf) => (inf.verification || "").toLowerCase() === "pending",
    ).length;

    return { total, verified, totalReach, pending };
  }, [influencers]);

  // Filtered & Sorted Creators
  const filteredInfluencers = useMemo(() => {
    return influencers
      .filter((inf) => {
        // Platform filter
        let matchesPlatform = true;
        if (selectedPlatform === "instagram") {
          matchesPlatform = Boolean(
            inf.instagram?.username ||
              inf.instagramAccount?.username ||
              (inf.instagram?.followers && inf.instagram.followers > 0),
          );
        } else if (selectedPlatform === "youtube") {
          matchesPlatform = Boolean(
            inf.youtube?.channel ||
              (inf.youtube?.subscribers && inf.youtube.subscribers > 0),
          );
        }

        // Verification filter
        const matchesVerification =
          verificationFilter === "all" ||
          (inf.verification || "pending").toLowerCase() ===
            verificationFilter.toLowerCase();

        // Search text
        const query = searchTerm.trim().toLowerCase();
        const name = (inf.name || inf.userId?.name || "").toLowerCase();
        const email = (inf.email || inf.userId?.email || "").toLowerCase();
        const bio = (inf.bio || "").toLowerCase();
        const loc = (
          typeof inf.location === "object"
            ? `${inf.location?.city || ""} ${inf.location?.country || ""}`
            : inf.location || ""
        ).toLowerCase();
        const cats = Array.isArray(inf.category)
          ? inf.category.join(" ").toLowerCase()
          : String(inf.category || "").toLowerCase();
        const igHandle = (
          inf.instagram?.username ||
          inf.instagramAccount?.username ||
          ""
        ).toLowerCase();
        const ytHandle = (inf.youtube?.channel || "").toLowerCase();

        const matchesSearch =
          !query ||
          name.includes(query) ||
          email.includes(query) ||
          bio.includes(query) ||
          loc.includes(query) ||
          cats.includes(query) ||
          igHandle.includes(query) ||
          ytHandle.includes(query);

        return matchesPlatform && matchesVerification && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === "followers") {
          return getTotalFollowers(b) - getTotalFollowers(a);
        }
        if (sortBy === "engagement") {
          const engA =
            Number(
              a.instagram?.engagementRate ||
                a.instagramAccount?.engagementRate,
            ) ||
            Number(a.youtube?.engagementRate) ||
            0;
          const engB =
            Number(
              b.instagram?.engagementRate ||
                b.instagramAccount?.engagementRate,
            ) ||
            Number(b.youtube?.engagementRate) ||
            0;
          return engB - engA;
        }
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      });
  }, [influencers, selectedPlatform, verificationFilter, searchTerm, sortBy]);

  // Helper: Status badge
  const renderVerificationBadge = (verification) => {
    const v = (verification || "pending").toLowerCase();
    switch (v) {
      case "verified":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/80 shadow-2xs">
            <SafetyCertificateOutlined className="text-blue-600" />
            Verified Partner
          </span>
        );
      case "pending":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-300 shadow-2xs">
            <ClockCircleOutlined className="text-amber-600 text-[10px]" />
            Pending Review
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-red-700 border border-red-200 shadow-2xs">
            Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200 shadow-2xs">
            {v.charAt(0).toUpperCase() + v.slice(1)}
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/70 p-4 sm:p-6 lg:p-8 space-y-6 selection:bg-rose-600 selection:text-white">
      {/* ===================== TOP SPOTLIGHT BANNER ===================== */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/95 backdrop-blur-md p-6 rounded-3xl border border-slate-200/80 shadow-xs relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-80 h-full bg-gradient-to-l from-rose-50/70 via-red-50/30 to-transparent pointer-events-none" />
        <div className="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-red-600 via-rose-600 to-red-500" />

        <div className="relative z-10">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-red-600 via-rose-600 to-pink-600 flex items-center justify-center text-white shadow-md shadow-rose-500/25 transition-transform group-hover:scale-105 shrink-0">
              <TeamOutlined className="text-2xl" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
                  Influencers Directory
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200/80 shadow-2xs">
                  Admin Hub
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full">
                  <CheckCircleFilled className="text-blue-500 text-xs" />
                  {influencers.length} Registered Creators
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
                Complete directory of registered creators with Instagram and
                YouTube metrics in tabular form
              </p>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex items-center gap-3 shrink-0 relative z-10">
          <button
            onClick={fetchInfluencers}
            disabled={loading}
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition flex items-center gap-2 cursor-pointer shadow-2xs active:scale-95 disabled:opacity-50"
            title="Refresh creator records"
          >
            <ReloadOutlined className={loading ? "animate-spin" : ""} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* ===================== 4 SUMMARY STAT CARDS ===================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Creators */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs group hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Total Creators
            </span>
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center text-sm font-bold shadow-2xs">
              <TeamOutlined />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {stats.total}
          </div>
          <div className="mt-2 text-xs text-slate-500 font-medium">
            <span>Registered influencer talent</span>
          </div>
        </div>

        {/* Verified Creators */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs group hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Verified Partners
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-sm font-bold shadow-2xs">
              <SafetyCertificateOutlined />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-blue-600 tracking-tight">
            {stats.verified}
          </div>
          <div className="mt-2 text-xs text-slate-500 font-medium">
            <span className="text-blue-700 font-bold">
              Identity & Reach Verified
            </span>
          </div>
        </div>

        {/* Total Audience Reach (Instagram + YouTube) */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs group hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Network Reach
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm font-bold shadow-2xs">
              <GlobalOutlined />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-600 tracking-tight">
            {formatNumber(stats.totalReach)}
          </div>
          <div className="mt-2 text-xs text-slate-500 font-medium">
            <span>Combined IG + YT audience</span>
          </div>
        </div>

        {/* Pending Review */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs group hover:shadow-md transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Pending Review
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-sm font-bold shadow-2xs">
              <ClockCircleOutlined />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-600 tracking-tight">
            {stats.pending}
          </div>
          <div className="mt-2 text-xs text-slate-500 font-medium">
            <span>Awaiting profile verification</span>
          </div>
        </div>
      </div>

      {/* ===================== MULTI-FILTER SUITE ===================== */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Search Input */}
          <div className="relative flex-1 sm:max-w-md">
            <SearchOutlined className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search creator name, @handle, city, bio, or niche..."
              className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 focus:bg-white transition-all shadow-2xs"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>

          {/* Platform Filter Buttons */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {[
              { id: "all", label: "All Channels" },
              {
                id: "instagram",
                label: "Instagram",
                icon: <InstagramOutlined className="text-pink-600" />,
              },
              {
                id: "youtube",
                label: "YouTube",
                icon: <YoutubeOutlined className="text-red-600" />,
              },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPlatform(p.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  selectedPlatform === p.id
                    ? "bg-slate-900 text-white shadow-xs"
                    : "bg-slate-100/90 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {p.icon}
                <span>{p.label}</span>
              </button>
            ))}
          </div>

          {/* Verification Filter & Sort */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <select
              value={verificationFilter}
              onChange={(e) => setVerificationFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 shadow-2xs cursor-pointer"
            >
              <option value="all">All Verification</option>
              <option value="verified">Verified Partners</option>
              <option value="pending">Pending Review</option>
              <option value="rejected">Rejected</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 shadow-2xs cursor-pointer"
            >
              <option value="followers">Most Followers</option>
              <option value="engagement">Highest Engagement</option>
              <option value="newest">Newest Creators</option>
            </select>

            {(searchTerm ||
              selectedPlatform !== "all" ||
              verificationFilter !== "all" ||
              sortBy !== "followers") && (
              <button
                onClick={() => {
                  setSearchTerm("");
                  setSelectedPlatform("all");
                  setVerificationFilter("all");
                  setSortBy("followers");
                }}
                className="px-3 py-2 text-xs font-bold text-red-600 hover:text-red-700 hover:bg-red-50 rounded-xl transition cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ===================== MAIN CONTENT: MASTER TABULAR VIEW ===================== */}
      {loading ? (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-8 shadow-xs space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center gap-4 animate-pulse">
              <div className="w-12 h-12 bg-slate-200 rounded-2xl shrink-0" />
              <div className="h-5 bg-slate-200 rounded w-1/4" />
              <div className="h-5 bg-slate-100 rounded w-1/3" />
              <div className="h-9 bg-slate-200 rounded-xl w-28 ml-auto" />
            </div>
          ))}
        </div>
      ) : filteredInfluencers.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-16 text-center shadow-xs">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 mx-auto flex items-center justify-center text-2xl mb-4">
            <FilterOutlined />
          </div>
          <h3 className="text-lg font-bold text-slate-800">
            No creators match your search
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 mb-6">
            Try adjusting your search keywords, verification filter, or platform
            channel.
          </p>
          <button
            onClick={() => {
              setSearchTerm("");
              setSelectedPlatform("all");
              setVerificationFilter("all");
              setSortBy("followers");
            }}
            className="px-5 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white rounded-xl text-xs font-bold transition cursor-pointer shadow-sm active:scale-95"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        /* ===================== TABULAR CREATORS MATRIX (AS PER BRAND SIDE) ===================== */
        <div className="bg-white border border-slate-200/90 rounded-3xl shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-200 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  <th className="py-4 px-6">Creator Profile</th>
                  <th className="py-4 px-4">Platform & Handle</th>
                  <th className="py-4 px-4 text-center">Avg Views</th>
                  <th className="py-4 px-4 text-center">Avg Likes</th>
                  <th className="py-4 px-4 text-center">Posts</th>
                  <th className="py-4 px-4 text-center">Followers / Subs</th>
                  <th className="py-4 px-4 text-center">ER</th>
                  <th className="py-4 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 font-semibold text-slate-700">
                {filteredInfluencers.map((inf, idx) => {
                  const name = inf.name || inf.userId?.name || "Creator";
                  const img = inf.profileImage || inf.userId?.profileImage || "";
                  const infId = inf._id || inf.id || inf.userId?._id || idx;
                  const categories = parseCategories(inf.category);

                  const locStr =
                    typeof inf.location === "object"
                      ? `${inf.location?.city || ""}${inf.location?.city && inf.location?.country ? ", " : ""}${inf.location?.country || ""}`
                      : inf.location || "";

                  return (
                    <React.Fragment key={infId}>
                      {/* Row 1: Instagram */}
                      <tr className="hover:bg-rose-50/20 transition-colors">
                        {/* Creator Profile (Spans 2 Rows) */}
                        <td
                          rowSpan={2}
                          className="py-4 px-6 align-middle border-r border-slate-100 bg-white"
                        >
                          <div className="flex items-center gap-3.5 min-w-[210px] max-w-[270px]">
                            {img ? (
                              <img
                                src={img}
                                alt={name}
                                className="w-12 h-12 rounded-2xl object-cover border border-slate-200 shadow-2xs shrink-0 ring-2 ring-rose-50"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-slate-900 to-slate-800 text-white font-black text-sm flex items-center justify-center shrink-0 shadow-2xs ring-2 ring-rose-50">
                                {name.substring(0, 2).toUpperCase()}
                              </div>
                            )}

                            <div className="min-w-0 space-y-1">
                              <div className="flex items-center gap-1.5">
                                <h3 className="font-extrabold text-slate-950 text-sm truncate">
                                  {name}
                                </h3>
                                <CheckCircleFilled className="text-red-500 text-xs shrink-0" />
                              </div>

                              <div className="flex items-center gap-1.5 flex-wrap">
                                {renderVerificationBadge(inf.verification)}
                              </div>

                              {locStr ? (
                                <span className="text-[11px] text-slate-400 flex items-center gap-1 truncate">
                                  <EnvironmentOutlined />
                                  <span>{locStr}</span>
                                </span>
                              ) : (
                                <span className="text-[11px] text-slate-400 block truncate">
                                  Verified Content Creator
                                </span>
                              )}

                              {categories.length > 0 && (
                                <div className="flex items-center gap-1 flex-wrap pt-0.5">
                                  {categories.slice(0, 2).map((cat, cIdx) => (
                                    <span
                                      key={cIdx}
                                      className="px-1.5 py-0.2 rounded-md text-[9px] font-bold bg-slate-100 text-slate-600 border border-slate-200/60 truncate max-w-[90px]"
                                    >
                                      {cat}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Instagram Platform & Handle */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <span className="w-7 h-7 rounded-lg bg-pink-50 text-pink-600 border border-pink-100 flex items-center justify-center shrink-0 shadow-2xs">
                              <InstagramOutlined className="text-sm" />
                            </span>
                            <div>
                              <span className="font-extrabold text-slate-900 text-xs block truncate max-w-[130px]">
                                {inf.instagram?.username ||
                                inf.instagramAccount?.username
                                  ? `@${(inf.instagram?.username || inf.instagramAccount?.username).replace("@", "")}`
                                  : "Unlinked"}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Instagram Avg Views */}
                        <td className="py-3 px-4 text-center">
                          {inf.instagram?.avgViews ||
                          inf.instagramAccount?.avgViews ? (
                            <span className="font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md text-xs">
                              {formatNumber(
                                inf.instagram?.avgViews ||
                                  inf.instagramAccount?.avgViews,
                              )}
                            </span>
                          ) : (
                            <span className="text-slate-400 text-xs">—</span>
                          )}
                        </td>

                        {/* Instagram Avg Likes */}
                        <td className="py-3 px-4 text-center">
                          {inf.instagram?.avgLikes ||
                          inf.instagramAccount?.avgLikes ? (
                            <span className="font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md text-xs">
                              {formatNumber(
                                inf.instagram?.avgLikes ||
                                  inf.instagramAccount?.avgLikes,
                              )}
                            </span>
                          ) : (
                            <span className="text-slate-400 text-xs">—</span>
                          )}
                        </td>

                        {/* Instagram Posts */}
                        <td className="py-3 px-4 text-center">
                          {inf.instagramAccount?.mediaCount ||
                          inf.instagram?.posts ? (
                            <span className="text-slate-700 text-xs">
                              {formatNumber(
                                inf.instagramAccount?.mediaCount ||
                                  inf.instagram?.posts,
                              )}
                            </span>
                          ) : (
                            <span className="text-slate-400 text-xs">—</span>
                          )}
                        </td>

                        {/* Instagram Followers */}
                        <td className="py-3 px-4 text-center">
                          <span className="font-black text-slate-950 text-xs">
                            {formatNumber(
                              inf.instagramAccount?.followersCount ||
                                inf.instagram?.followers ||
                                0,
                            )}
                          </span>
                        </td>

                        {/* Instagram ER */}
                        <td className="py-3 px-4 text-center">
                          {inf.instagram?.engagementRate ||
                          inf.instagramAccount?.engagementRate ? (
                            <span className="font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md text-xs inline-block">
                              {inf.instagram?.engagementRate ||
                                inf.instagramAccount?.engagementRate}
                              %
                            </span>
                          ) : (
                            <span className="text-slate-400 text-xs">—</span>
                          )}
                        </td>

                        {/* Action: View Full Details Page (Spans 2 Rows) */}
                        <td
                          rowSpan={2}
                          className="py-4 px-6 text-right align-middle border-l border-slate-100 bg-white"
                        >
                          <Link
                            to={`/admin/influencers/${infId}`}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 shadow-md shadow-red-600/20 hover:scale-105 active:scale-95 transition-all"
                          >
                            <EyeOutlined className="text-xs" />
                            <span>View Profile</span>
                          </Link>
                        </td>
                      </tr>

                      {/* Row 2: YouTube */}
                      <tr className="hover:bg-rose-50/20 transition-colors border-b border-slate-200/80">
                        {/* YouTube Platform & Handle */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <span className="w-7 h-7 rounded-lg bg-red-50 text-red-600 border border-red-100 flex items-center justify-center shrink-0 shadow-2xs">
                              <YoutubeOutlined className="text-sm" />
                            </span>
                            <div>
                              <span className="font-extrabold text-slate-900 text-xs block truncate max-w-[130px]">
                                {inf.youtube?.channel
                                  ? inf.youtube.channel
                                  : "Unlinked"}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* YouTube Avg Views */}
                        <td className="py-3 px-4 text-center">
                          {inf.youtube?.avgViews ? (
                            <span className="font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md text-xs">
                              {formatNumber(inf.youtube.avgViews)}
                            </span>
                          ) : (
                            <span className="text-slate-400 text-xs">—</span>
                          )}
                        </td>

                        {/* YouTube Avg Likes */}
                        <td className="py-3 px-4 text-center">
                          <span className="text-slate-400 text-xs">—</span>
                        </td>

                        {/* YouTube Videos/Posts */}
                        <td className="py-3 px-4 text-center">
                          {inf.youtube?.videoCount || inf.youtube?.videos ? (
                            <span className="text-slate-700 text-xs">
                              {formatNumber(
                                inf.youtube?.videoCount ||
                                  inf.youtube?.videos,
                              )}
                            </span>
                          ) : (
                            <span className="text-slate-400 text-xs">—</span>
                          )}
                        </td>

                        {/* YouTube Subscribers */}
                        <td className="py-3 px-4 text-center">
                          <span className="font-black text-slate-950 text-xs">
                            {formatNumber(inf.youtube?.subscribers || 0)}
                          </span>
                        </td>

                        {/* YouTube ER */}
                        <td className="py-3 px-4 text-center">
                          {inf.youtube?.engagementRate ? (
                            <span className="font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md text-xs inline-block">
                              {inf.youtube.engagementRate}%
                            </span>
                          ) : (
                            <span className="text-slate-400 text-xs">—</span>
                          )}
                        </td>
                      </tr>
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Table Footer Summary */}
          <div className="p-4 bg-slate-50/80 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-3">
            <span>
              Showing{" "}
              <strong className="text-slate-800">
                {filteredInfluencers.length}
              </strong>{" "}
              of{" "}
              <strong className="text-slate-800">{influencers.length}</strong>{" "}
              registered creators
            </span>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-600">
                Verified Partners:{" "}
                <strong className="text-blue-700">{stats.verified}</strong>{" "}
                creators
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
