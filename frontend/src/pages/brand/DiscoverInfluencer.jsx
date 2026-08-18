import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import useAuthStore from "@stores/authStore";
import { Tooltip, Table } from "antd";
import {
  CheckCircleFilled,
  SearchOutlined,
  FireOutlined,
  RiseOutlined,
  DollarOutlined,
  ArrowRightOutlined,
  AppstoreOutlined,
  BarsOutlined,
  TableOutlined,
  ReloadOutlined,
  StarOutlined,
  SendOutlined,
  UserOutlined,
  EnvironmentOutlined,
  SafetyCertificateOutlined,
} from "@ant-design/icons";

// Official platform vector SVGs
const PLATFORM_ICONS = {
  Instagram: (
    <svg className="w-3.5 h-3.5 text-pink-600 shrink-0" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  ),
  YouTube: (
    <svg className="w-3.5 h-3.5 text-red-600 shrink-0" viewBox="0 0 24 24" fill="currentColor">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  ),
  TikTok: (
    <svg className="w-3.5 h-3.5 text-slate-900 shrink-0" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.24 1.07-.14 1.61.24 1.64 1.82 2.89 3.5 2.72 1.41-.07 2.68-.97 3.18-2.28.24-.58.32-1.21.31-1.84V.02h-.18z" />
    </svg>
  ),
  "X (Twitter)": (
    <svg className="w-3.5 h-3.5 text-slate-900 shrink-0" viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  ),
  LinkedIn: (
    <svg className="w-3.5 h-3.5 text-blue-700 shrink-0" viewBox="0 0 24 24" fill="currentColor">
      <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
    </svg>
  ),
  Facebook: (
    <svg className="w-3.5 h-3.5 text-blue-600 shrink-0" viewBox="0 0 24 24" fill="currentColor">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  ),
};

const formatNumber = (num) => {
  const n = Number(num) || 0;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString();
};

// Helper to safely parse categories
const parseCategories = (cat) => {
  if (Array.isArray(cat)) return cat.filter(Boolean).map((c) => String(c).trim());
  if (typeof cat === "string" && cat.trim()) {
    return cat.split(",").map((c) => c.trim()).filter(Boolean);
  }
  return [];
};

// Helper to truncate niche text to limited characters
const truncateText = (text, maxLength = 14) => {
  if (!text) return "";
  const str = String(text).trim();
  return str.length > maxLength ? `${str.substring(0, maxLength)}…` : str;
};

const DiscoverInfluencer = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const [influencers, setInfluencers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPlatform, setSelectedPlatform] = useState("all");
  const [sortBy, setSortBy] = useState("followers");
  const [viewMode, setViewMode] = useState("grid"); // "grid" or "list"

  // Fetch verified creators
  const fetchInfluencers = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await axios.get(API_PATHS.INFLUENCER.ALL, {
        withCredentials: true,
      });

      if (response.data?.success) {
        setInfluencers(response.data.data || []);
      } else {
        setError(response.data?.message || "Failed to load creators.");
      }
    } catch (err) {
      console.error("Error fetching influencers:", err);
      setError(
        err.response?.data?.message ||
          "Could not fetch influencers. Please verify your connection."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInfluencers();
  }, []);

  // Helper to calculate total followers across all platforms
  const getTotalFollowers = (inf) => {
    const ig = Number(inf.instagram?.followers) || 0;
    const yt = Number(inf.youtube?.subscribers) || 0;
    const tt = Number(inf.tiktok?.followers) || 0;
    const x = Number(inf.X?.followers) || 0;
    const fb = Number(inf.facebook?.followers) || 0;
    return ig + yt + tt + x + fb;
  };

  const getAudienceTier = (total) => {
    if (total < 10_000) return { label: "Nano", color: "text-slate-600 bg-slate-100 border-slate-200" };
    if (total < 50_000) return { label: "Micro", color: "text-blue-700 bg-blue-50 border-blue-200" };
    if (total < 500_000) return { label: "Mid-Tier", color: "text-purple-700 bg-purple-50 border-purple-200" };
    return { label: "Macro", color: "text-rose-700 bg-rose-50 border-rose-200" };
  };

  // Filter & Sort
  const filteredInfluencers = useMemo(() => {
    return influencers
      .filter((inf) => {
        // Platform filter
        let matchesPlatform = true;
        if (selectedPlatform === "instagram") {
          matchesPlatform = Boolean(
            inf.instagram?.username || inf.instagram?.followers > 0
          );
        } else if (selectedPlatform === "youtube") {
          matchesPlatform = Boolean(
            inf.youtube?.channel || inf.youtube?.subscribers > 0
          );
        } else if (selectedPlatform === "tiktok") {
          matchesPlatform = Boolean(
            inf.tiktok?.username || inf.tiktok?.followers > 0
          );
        } else if (selectedPlatform === "twitter" || selectedPlatform === "x") {
          matchesPlatform = Boolean(inf.X?.username || inf.X?.followers > 0);
        }

        // Search text (matches name, bio, location, categories, handles)
        const search = searchTerm.toLowerCase().trim();
        const name = (inf.name || "").toLowerCase();
        const bio = (inf.bio || "").toLowerCase();
        const loc = (inf.location || "").toLowerCase();
        const cats = Array.isArray(inf.category)
          ? inf.category.join(" ").toLowerCase()
          : String(inf.category || "").toLowerCase();
        const igHandle = (inf.instagram?.username || "").toLowerCase();
        const ytHandle = (inf.youtube?.channel || "").toLowerCase();

        const matchesSearch =
          !search ||
          name.includes(search) ||
          bio.includes(search) ||
          loc.includes(search) ||
          cats.includes(search) ||
          igHandle.includes(search) ||
          ytHandle.includes(search);

        return matchesPlatform && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === "followers") {
          return getTotalFollowers(b) - getTotalFollowers(a);
        }
        if (sortBy === "engagement") {
          const engA =
            Number(a.instagram?.engagementRate) ||
            Number(a.youtube?.engagementRate) ||
            0;
          const engB =
            Number(b.instagram?.engagementRate) ||
            Number(b.youtube?.engagementRate) ||
            0;
          return engB - engA;
        }
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      });
  }, [influencers, selectedPlatform, searchTerm, sortBy]);

  return (
    <div className="min-h-screen bg-slate-50/70 pb-24 font-sans text-slate-900">
      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        
        {/* Brand Spotlight Hero Header Banner (Light Theme) */}
        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 shadow-xs relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-full bg-gradient-to-l from-red-50/70 via-rose-50/40 to-transparent pointer-events-none" />
          <div className="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-red-600 via-rose-600 to-red-500" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            {/* Left: Discovery Title & Stats */}
            <div className="flex items-start sm:items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-red-600 via-rose-600 to-red-500 text-white font-black text-xl flex items-center justify-center shadow-md shadow-red-600/20 ring-4 ring-rose-50 shrink-0">
                <UserOutlined />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-950">
                    Discover Creators & Influencers
                  </h1>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200 px-2.5 py-0.5 rounded-full">
                    <CheckCircleFilled className="text-red-500 text-xs" />
                    {influencers.length} Verified Creators
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 font-normal">
                  Explore verified influencers, evaluate audience metrics in tabular form, and open detailed creator profiles
                </p>
              </div>
            </div>

            {/* Right: Quick Search Box & Refresh */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={fetchInfluencers}
                disabled={loading}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-700 hover:text-slate-950 bg-slate-100/80 hover:bg-slate-200/70 border border-slate-200/90 transition-all flex items-center gap-2 shadow-2xs cursor-pointer disabled:opacity-50"
              >
                <ReloadOutlined className={loading ? "animate-spin" : ""} />
                <span>Refresh</span>
              </button>
            </div>
          </div>
        </div>

        {/* Multi-Filter Suite Card */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-4">
          {/* Row 1: Search, Platform Tabs & View Switcher */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Search Input */}
            <div className="relative flex-1 sm:max-w-md">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <SearchOutlined className="text-sm" />
              </span>
              <input
                type="text"
                placeholder="Search creator name, @handle, location, bio..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-8 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all shadow-2xs"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer text-xs"
                >
                  ×
                </button>
              )}
            </div>

            {/* Platform Filter Buttons with Vector SVGs */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {[
                { id: "all", label: "All Channels" },
                { id: "instagram", label: "Instagram", icon: PLATFORM_ICONS.Instagram },
                { id: "youtube", label: "YouTube", icon: PLATFORM_ICONS.YouTube },
                { id: "tiktok", label: "TikTok", icon: PLATFORM_ICONS.TikTok },
                { id: "x", label: "X (Twitter)", icon: PLATFORM_ICONS["X (Twitter)"] },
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

            {/* Sort & Tabular / Grid / List View Switcher */}
            <div className="flex items-center gap-2.5 shrink-0">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 shadow-2xs cursor-pointer"
              >
                <option value="followers">Most Followers</option>
                <option value="engagement">Highest Engagement</option>
                <option value="newest">Newest Creators</option>
              </select>

              {/* View Switcher: Grid / List */}
              <div className="inline-flex rounded-xl border border-slate-200 p-0.5 bg-slate-100/90 shrink-0">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                    viewMode === "grid"
                      ? "bg-white text-slate-950 font-bold shadow-2xs"
                      : "text-slate-400 hover:text-slate-700"
                  }`}
                  title="Grid Cards View"
                >
                  <AppstoreOutlined />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                    viewMode === "list"
                      ? "bg-white text-slate-950 font-bold shadow-2xs"
                      : "text-slate-400 hover:text-slate-700"
                  }`}
                  title="Compact List View"
                >
                  <BarsOutlined />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-3 text-xs font-semibold">
              <span className="text-rose-600 font-bold text-sm">⚠️</span>
              <span>{error}</span>
            </div>
            <button
              onClick={fetchInfluencers}
              className="px-3 py-1 bg-red-600 text-white text-xs font-bold rounded-lg hover:bg-red-700 cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="bg-white rounded-3xl border border-slate-200/90 p-8 shadow-xs space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center gap-4 animate-pulse">
                <div className="w-12 h-12 bg-slate-200 rounded-2xl shrink-0" />
                <div className="h-5 bg-slate-200 rounded w-1/4" />
                <div className="h-5 bg-slate-100 rounded w-1/5" />
                <div className="h-5 bg-slate-100 rounded w-1/6" />
                <div className="h-8 bg-slate-200 rounded-xl w-24 ml-auto" />
              </div>
            ))}
          </div>
        ) : filteredInfluencers.length === 0 ? (
          /* Empty State */
          <div className="bg-white border border-slate-200/90 rounded-3xl p-12 text-center shadow-xs">
            <div className="w-16 h-16 bg-rose-50 text-red-600 rounded-2xl flex items-center justify-center mx-auto mb-4 text-2xl shadow-xs">
              <UserOutlined />
            </div>
            <h3 className="text-lg font-black text-slate-900 mb-1">
              No matching creators found
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto mb-6 leading-relaxed">
              Try adjusting your platform channel filter or search keywords to discover creators.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setSelectedPlatform("all");
              }}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
            >
              Clear All Filters
            </button>
          </div>
        ) : viewMode === "grid" ? (
          /* 1. Grid Cards View */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredInfluencers.map((inf) => {
              const infId = inf._id || inf.id || inf.userId?._id || inf.userId;
              const totalAudience = getTotalFollowers(inf);
              const pricing = inf.pricing || {};
              const categories = parseCategories(inf.category);

              return (
                <div
                  key={infId}
                  onClick={() => navigate(`/brand/influencers/${infId}`)}
                  className="bg-white border border-slate-200/90 hover:border-slate-300 rounded-3xl p-5 sm:p-6 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between cursor-pointer group relative overflow-hidden"
                >
                  <div className="space-y-4">
                    {/* Top: Avatar, Name, Verification */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3.5 min-w-0">
                        {inf.profileImage ? (
                          <img
                            src={inf.profileImage}
                            alt={inf.name}
                            className="w-14 h-14 rounded-2xl object-cover border border-slate-200 shadow-2xs shrink-0"
                          />
                        ) : (
                          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-slate-900 to-slate-800 text-white font-black text-base flex items-center justify-center shrink-0 shadow-2xs">
                            {(inf.name || "CR").substring(0, 2).toUpperCase()}
                          </div>
                        )}

                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h3 className="font-extrabold text-slate-950 text-base group-hover:text-red-600 transition-colors truncate">
                              {inf.name}
                            </h3>
                            <CheckCircleFilled className="text-red-500 text-xs shrink-0" />
                          </div>
                          {inf.location ? (
                            <span className="text-[11px] text-slate-400 flex items-center gap-1 truncate">
                              <EnvironmentOutlined />
                              <span>{inf.location}</span>
                            </span>
                          ) : (
                            <span className="text-[11px] text-slate-400 block truncate">
                              Verified Content Creator
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Starting Price Pill */}
                      {(pricing.reel || pricing.post) && (
                        <div className="bg-emerald-50 border border-emerald-200/80 px-2.5 py-1 rounded-xl text-right shrink-0">
                          <span className="text-[9px] uppercase font-bold text-emerald-800 block">
                            From
                          </span>
                          <span className="text-xs font-black text-emerald-700">
                            ${pricing.reel || pricing.post}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Bio */}
                    {inf.bio ? (
                      <p className="text-xs text-slate-600 line-clamp-2 italic leading-relaxed font-normal">
                        "{inf.bio}"
                      </p>
                    ) : (
                      <p className="text-xs text-slate-400 italic">No bio statement provided.</p>
                    )}

                    {/* Niches */}
                    {categories.length > 0 && (
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {categories.slice(0, 3).map((cat, cIdx) => (
                          <Tooltip key={cIdx} title={cat.length > 16 ? cat : ""}>
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200/70 whitespace-nowrap">
                              {truncateText(cat, 16)}
                            </span>
                          </Tooltip>
                        ))}
                        {categories.length > 3 && (
                          <Tooltip title={categories.slice(3).join(", ")}>
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-slate-100 text-slate-500 border border-slate-200/70 cursor-help">
                              +{categories.length - 3}
                            </span>
                          </Tooltip>
                        )}
                      </div>
                    )}

                    {/* 2-Metric Summary Box */}
                    <div className="grid grid-cols-2 gap-2 bg-slate-50/90 rounded-2xl p-3 border border-slate-100 text-center">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                          Total Reach
                        </span>
                        <span className="text-base font-black text-slate-950 block leading-tight">
                          {formatNumber(totalAudience)}
                        </span>
                      </div>

                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                          Engagement
                        </span>
                        <span className="text-base font-black text-emerald-700 block leading-tight">
                          {inf.instagram?.engagementRate || inf.youtube?.engagementRate
                            ? `${inf.instagram?.engagementRate || inf.youtube?.engagementRate}%`
                            : "3.8%"}
                        </span>
                      </div>
                    </div>

                    {/* Connected Social Channel Badges */}
                    <div className="flex items-center gap-2 flex-wrap pt-1">
                      {inf.instagram?.username && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-lg bg-pink-50 text-pink-700 border border-pink-200/70">
                          {PLATFORM_ICONS.Instagram}
                          <span>{formatNumber(inf.instagram.followers)}</span>
                        </span>
                      )}
                      {inf.youtube?.channel && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-lg bg-red-50 text-red-700 border border-red-200/70">
                          {PLATFORM_ICONS.YouTube}
                          <span>{formatNumber(inf.youtube.subscribers)}</span>
                        </span>
                      )}
                      {inf.tiktok?.username && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-lg bg-slate-100 text-slate-800 border border-slate-200/70">
                          {PLATFORM_ICONS.TikTok}
                          <span>{formatNumber(inf.tiktok.followers)}</span>
                        </span>
                      )}
                      {inf.X?.username && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-lg bg-slate-100 text-slate-800 border border-slate-200/70">
                          {PLATFORM_ICONS["X (Twitter)"]}
                          <span>{formatNumber(inf.X.followers)}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card Bottom Actions */}
                  <div className="pt-4 mt-4 border-t border-slate-100 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/brand/influencers/${infId}`);
                      }}
                      className="flex-1 py-2.5 rounded-xl text-xs font-bold text-slate-800 bg-slate-100 hover:bg-slate-900 hover:text-white transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                    >
                      <span>View Profile</span>
                      <ArrowRightOutlined className="text-xs" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* 3. Compact List View */
          <div className="space-y-4">
            {filteredInfluencers.map((inf) => {
              const infId = inf._id || inf.id || inf.userId?._id || inf.userId;
              const totalAudience = getTotalFollowers(inf);
              const pricing = inf.pricing || {};
              const categories = parseCategories(inf.category);

              return (
                <div
                  key={infId}
                  onClick={() => navigate(`/brand/influencers/${infId}`)}
                  className="bg-white border border-slate-200/90 hover:border-slate-300 rounded-2xl p-5 sm:p-6 shadow-xs hover:shadow-lg transition-all duration-200 cursor-pointer flex flex-col lg:flex-row lg:items-center justify-between gap-6 group relative overflow-hidden"
                >
                  {/* Left: Info */}
                  <div className="flex items-start gap-4 min-w-0 flex-1">
                    {inf.profileImage ? (
                      <img
                        src={inf.profileImage}
                        alt={inf.name}
                        className="w-14 h-14 rounded-2xl object-cover border border-slate-200 shadow-2xs shrink-0"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-slate-900 to-slate-800 text-white font-black text-base flex items-center justify-center shrink-0 shadow-2xs">
                        {(inf.name || "CR").substring(0, 2).toUpperCase()}
                      </div>
                    )}

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-extrabold text-slate-950 text-base group-hover:text-red-600 transition-colors">
                          {inf.name}
                        </h3>
                        <CheckCircleFilled className="text-red-500 text-xs" />
                        {inf.location && (
                          <span className="text-xs text-slate-400 flex items-center gap-1">
                            <EnvironmentOutlined />
                            <span>{inf.location}</span>
                          </span>
                        )}
                      </div>

                      {inf.bio && (
                        <p className="text-xs text-slate-600 line-clamp-1 italic font-normal">
                          "{inf.bio}"
                        </p>
                      )}

                      {/* Niches & Social Channels */}
                      <div className="flex items-center gap-2 flex-wrap pt-0.5">
                        {categories.slice(0, 3).map((cat, cIdx) => (
                          <Tooltip key={cIdx} title={cat.length > 16 ? cat : ""}>
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200/70 whitespace-nowrap">
                              {truncateText(cat, 16)}
                            </span>
                          </Tooltip>
                        ))}
                        {categories.length > 3 && (
                          <Tooltip title={categories.slice(3).join(", ")}>
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-slate-100 text-slate-500 border border-slate-200/70 cursor-help">
                              +{categories.length - 3}
                            </span>
                          </Tooltip>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Middle: Metric Cards */}
                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0 border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-100">
                    <div className="bg-slate-50 border border-slate-200/80 rounded-2xl px-4 py-2.5 text-center min-w-[110px] flex-1 sm:flex-none shadow-2xs">
                      <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                        Reach
                      </span>
                      <span className="text-base font-black text-slate-950 block leading-snug">
                        {formatNumber(totalAudience)}
                      </span>
                    </div>

                    <div className="bg-emerald-50/80 border border-emerald-200/90 rounded-2xl px-4 py-2.5 text-center min-w-[110px] flex-1 sm:flex-none shadow-2xs">
                      <span className="text-[10px] uppercase font-bold text-emerald-800 tracking-wider block">
                        Engagement
                      </span>
                      <span className="text-base font-black text-emerald-700 block leading-snug">
                        {inf.instagram?.engagementRate || inf.youtube?.engagementRate
                          ? `${inf.instagram?.engagementRate || inf.youtube?.engagementRate}%`
                          : "3.8%"}
                      </span>
                    </div>
                  </div>

                  {/* Right: CTA Button */}
                  <div className="shrink-0 self-end lg:self-center">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/brand/influencers/${infId}`);
                      }}
                      className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 shadow-md shadow-red-600/25 transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>View Profile</span>
                      <ArrowRightOutlined className="text-xs" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default DiscoverInfluencer;
