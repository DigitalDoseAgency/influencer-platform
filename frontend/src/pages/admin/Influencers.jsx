import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import { Modal, Tag, Tooltip } from "antd";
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
  TwitterOutlined,
  FacebookOutlined,
  DollarOutlined,
  RiseOutlined,
  ThunderboltOutlined,
  ReloadOutlined,
  FilterOutlined,
  LinkOutlined,
  CloseOutlined,
  CheckOutlined,
  TagOutlined,
  StarFilled,
  TrophyOutlined,
  VideoCameraOutlined,
  FileTextOutlined,
} from "@ant-design/icons";

// TikTok Icon SVG Component
const TikTokIcon = ({ className = "text-[12px]" }) => (
  <svg
    className={`inline-block fill-current ${className}`}
    width="1em"
    height="1em"
    viewBox="0 0 24 24"
  >
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 3 15.68 6.34 6.34 0 0 0 9.35 22a6.33 6.33 0 0 0 6.33-6.33V9.05a8.16 8.16 0 0 0 4.91 1.64V7.24a4.88 4.88 0 0 1-1-.55z" />
  </svg>
);

// Number formatter helper (e.g. 1.2K, 3.4M)
const formatNumber = (val) => {
  const num = Number(val) || 0;
  if (num >= 1_000_000)
    return (num / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
  if (num >= 1_000) return (num / 1_000).toFixed(1).replace(/\.0$/, "") + "K";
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

export default function AdminInfluencers() {
  const [influencers, setInfluencers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState("");
  const [verificationFilter, setVerificationFilter] = useState("all"); // "all" | "verified" | "pending" | "rejected"
  const [categoryFilter, setCategoryFilter] = useState("all");

  // Selected Creator Modal
  const [selectedCreator, setSelectedCreator] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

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

  // Compute Categories dynamically
  const availableCategories = useMemo(() => {
    const set = new Set();
    influencers.forEach((inf) => {
      const cats = Array.isArray(inf.category)
        ? inf.category
        : typeof inf.category === "string"
          ? inf.category.split(",").map((c) => c.trim())
          : [];
      cats.forEach((c) => c && set.add(c));
    });
    return Array.from(set);
  }, [influencers]);

  // Filtered Creators
  const filteredInfluencers = useMemo(() => {
    return influencers.filter((inf) => {
      const name = (inf.name || inf.userId?.name || "").toLowerCase();
      const email = (inf.email || inf.userId?.email || "").toLowerCase();
      const location = (
        typeof inf.location === "object"
          ? `${inf.location?.city || ""} ${inf.location?.country || ""}`
          : inf.location || ""
      ).toLowerCase();

      const cats = Array.isArray(inf.category)
        ? inf.category.join(" ").toLowerCase()
        : String(inf.category || "").toLowerCase();

      const igHandle = (inf.instagram?.username || "").toLowerCase();
      const ytHandle = (inf.youtube?.channel || "").toLowerCase();
      const ttHandle = (inf.tiktok?.username || "").toLowerCase();

      const query = searchTerm.trim().toLowerCase();
      const matchesSearch =
        !query ||
        name.includes(query) ||
        email.includes(query) ||
        location.includes(query) ||
        cats.includes(query) ||
        igHandle.includes(query) ||
        ytHandle.includes(query) ||
        ttHandle.includes(query);

      const matchesVerification =
        verificationFilter === "all" ||
        (inf.verification || "pending").toLowerCase() ===
          verificationFilter.toLowerCase();

      const matchesCategory =
        categoryFilter === "all" || cats.includes(categoryFilter.toLowerCase());

      return matchesSearch && matchesVerification && matchesCategory;
    });
  }, [influencers, searchTerm, verificationFilter, categoryFilter]);

  // Overall Statistics
  const stats = useMemo(() => {
    const total = influencers.length;
    const verified = influencers.filter(
      (inf) => (inf.verification || "").toLowerCase() === "verified",
    ).length;

    const totalReach = influencers.reduce((sum, inf) => {
      const ig = Number(inf.instagram?.followers) || 0;
      const yt = Number(inf.youtube?.subscribers) || 0;
      const tt = Number(inf.tiktok?.followers) || 0;
      const x = Number(inf.X?.followers) || 0;
      const fb = Number(inf.facebook?.followers) || 0;
      return sum + ig + yt + tt + x + fb;
    }, 0);

    const pending = influencers.filter(
      (inf) => (inf.verification || "").toLowerCase() === "pending",
    ).length;

    return { total, verified, totalReach, pending };
  }, [influencers]);

  const handleOpenDetails = (creator) => {
    setSelectedCreator(creator);
    setIsModalOpen(true);
  };

  // Helper: Status badge
  const renderVerificationBadge = (verification) => {
    const v = (verification || "pending").toLowerCase();
    switch (v) {
      case "verified":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/80 shadow-2xs">
            <SafetyCertificateOutlined className="text-blue-600" />
            Verified Creator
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
      {/* Top Banner Header with AOS Fade-Down & Brand Theme Gradient */}
      <div className="aos-fade-down flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/95 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-xs relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-80 h-full bg-gradient-to-l from-rose-50/70 via-red-50/30 to-transparent pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-red-600 via-rose-600 to-pink-600 flex items-center justify-center text-white shadow-md shadow-rose-500/25 transition-transform group-hover:scale-105">
              <TeamOutlined className="text-2xl" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 flex items-center gap-2.5">
                Influencers Directory
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200/80 shadow-2xs">
                  Admin Hub
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
                Complete directory of registered content creators, multi-channel
                reach, rate cards, and verification portfolio.
              </p>
            </div>
          </div>
        </div>

        {/* Action button */}
        <div className="flex items-center gap-3 shrink-0 relative z-10">
          <button
            onClick={fetchInfluencers}
            disabled={loading}
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition flex items-center gap-2 cursor-pointer shadow-2xs active:scale-95"
            title="Refresh creator records"
          >
            <ReloadOutlined className={loading ? "animate-spin" : ""} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* 4 Summary Stat Cards with AOS Staggered Entrance */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Creators */}
        <div className="aos-fade-up aos-delay-50 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs aos-hover-lift group">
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
        <div className="aos-fade-up aos-delay-100 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs aos-hover-lift group">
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

        {/* Total Audience Reach */}
        <div className="aos-fade-up aos-delay-150 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs aos-hover-lift group">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Total Network Reach
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm font-bold shadow-2xs">
              <GlobalOutlined />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-600 tracking-tight">
            {formatNumber(stats.totalReach)}
          </div>
          <div className="mt-2 text-xs text-slate-500 font-medium">
            <span>Combined social following</span>
          </div>
        </div>

        {/* Pending Review */}
        <div className="aos-fade-up aos-delay-200 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs aos-hover-lift group">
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

      {/* Filter and Search Bar */}
      <div className="aos-fade-up aos-delay-250 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <SearchOutlined className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-base" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search creators by name, handle, city, or niche..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:bg-white transition"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Verification Filter */}
            <select
              value={verificationFilter}
              onChange={(e) => setVerificationFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-rose-500"
            >
              <option value="all">All Verification</option>
              <option value="verified">Verified Partners</option>
              <option value="pending">Pending Review</option>
              <option value="rejected">Rejected</option>
            </select>

            {/* Category Filter */}
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-rose-500"
            >
              <option value="all">All Content Niches</option>
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            {(searchTerm ||
              verificationFilter !== "all" ||
              categoryFilter !== "all") && (
              <button
                onClick={() => {
                  setSearchTerm("");
                  setVerificationFilter("all");
                  setCategoryFilter("all");
                }}
                className="px-3 py-2 text-xs font-bold text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-xl transition cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Area: Responsive Influencers Table */}
      {loading ? (
        <div className="aos-zoom-in bg-white rounded-2xl border border-slate-200 p-16 flex flex-col items-center justify-center text-center shadow-xs">
          <div className="w-12 h-12 rounded-full border-4 border-rose-200 border-t-rose-600 animate-spin mb-4" />
          <h3 className="text-base font-bold text-slate-800">
            Loading Influencers Directory...
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Fetching creator portfolios, reach metrics, and connected channels
          </p>
        </div>
      ) : filteredInfluencers.length === 0 ? (
        <div className="aos-zoom-in bg-white rounded-2xl border border-slate-200/80 p-16 text-center shadow-xs">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 mx-auto flex items-center justify-center text-2xl mb-4">
            <FilterOutlined />
          </div>
          <h3 className="text-lg font-bold text-slate-800">
            No creators match your search
          </h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto mt-1 mb-6">
            Try adjusting your search criteria or resetting filters.
          </p>
          <button
            onClick={() => {
              setSearchTerm("");
              setVerificationFilter("all");
              setCategoryFilter("all");
            }}
            className="px-5 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white rounded-xl text-xs font-bold transition cursor-pointer shadow-sm active:scale-95"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        /* ================= PROPER RESPONSIVE INFLUENCERS TABLE ================= */
        <div className="aos-fade-up aos-delay-300 bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <table className="w-full text-left border-collapse table-auto">
            <thead>
              <tr className="bg-slate-50/90 border-b border-slate-200/80 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-3.5 px-4 font-bold w-1/4">Creator Profile</th>
                <th className="py-3.5 px-4 font-bold w-1/5">
                  Content Categories
                </th>
                <th className="py-3.5 px-4 font-bold w-1/5">
                  Connected Channels
                </th>
                <th className="py-3.5 px-4 font-bold text-center w-28">
                  Total Reach
                </th>
                <th className="py-3.5 px-4 font-bold w-28">Starting Rate</th>
                <th className="py-3.5 px-4 font-bold w-28">Verification</th>
                <th className="py-3.5 px-4 font-bold text-right w-24">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
              {filteredInfluencers.map((inf, idx) => {
                const name = inf.name || inf.userId?.name || "Creator";
                const email = inf.email || inf.userId?.email || "";
                const img = inf.profileImage || inf.userId?.profileImage || "";
                const infId = inf._id || inf.id || idx;

                const categories = Array.isArray(inf.category)
                  ? inf.category
                  : typeof inf.category === "string" && inf.category
                    ? inf.category.split(",").map((c) => c.trim())
                    : [];

                const totalAudience =
                  (Number(inf.instagram?.followers) || 0) +
                  (Number(inf.youtube?.subscribers) || 0) +
                  (Number(inf.tiktok?.followers) || 0) +
                  (Number(inf.X?.followers) || 0) +
                  (Number(inf.facebook?.followers) || 0);

                const startingRate =
                  inf.pricing?.post > 0
                    ? inf.pricing.post
                    : inf.pricing?.reel > 0
                      ? inf.pricing.reel
                      : 0;

                const locStr =
                  typeof inf.location === "object"
                    ? `${inf.location?.city || ""}${inf.location?.city && inf.location?.country ? ", " : ""}${inf.location?.country || ""}`
                    : inf.location || "";

                return (
                  <tr
                    key={infId}
                    className="hover:bg-rose-50/20 transition-colors group"
                  >
                    {/* Column 1: Creator Profile */}
                    <td className="py-4 px-4 align-top">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center font-bold text-slate-700 shadow-2xs mt-0.5 group-hover:scale-105 transition-transform">
                          {img ? (
                            <img
                              src={img}
                              alt={name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <UserOutlined className="text-slate-400 text-base" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-extrabold text-slate-900 text-sm leading-snug group-hover:text-rose-600 transition-colors truncate max-w-[190px]">
                            {name}
                          </div>
                          <div className="flex items-center gap-1 text-xs text-slate-500 mt-1">
                            {locStr ? (
                              <div className="flex items-center gap-1 text-[11px] text-slate-500 truncate max-w-[180px]">
                                <EnvironmentOutlined className="text-rose-500 text-[10px]" />
                                <span>{locStr}</span>
                              </div>
                            ) : (
                              <span className="text-slate-400 text-[11px]">
                                Global Creator
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Column 2: Content Categories */}
                    <td className="py-4 px-4 align-top">
                      <div className="flex flex-wrap gap-1 max-w-[170px]">
                        {categories.length > 0 ? (
                          categories.slice(0, 2).map((cat, cIdx) => (
                            <span
                              key={cIdx}
                              className="px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 text-[10px] font-bold border border-rose-200/60 truncate"
                            >
                              {cat}
                            </span>
                          ))
                        ) : (
                          <span className="text-[10px] text-slate-400 italic">
                            General Content
                          </span>
                        )}
                        {categories.length > 2 && (
                          <span className="text-[10px] text-slate-400 font-bold px-1 py-0.5 bg-slate-100 rounded">
                            +{categories.length - 2}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Column 3: Connected Handles */}
                    <td className="py-4 px-4 align-top">
                      <div className="flex flex-wrap items-center gap-1.5 max-w-[210px]">
                        {inf.instagram?.username && (
                          <span className="px-2 py-0.5 rounded-md bg-pink-50 text-pink-700 font-bold text-[10px] border border-pink-200/70 flex items-center gap-1">
                            <InstagramOutlined /> @{inf.instagram.username}
                          </span>
                        )}
                        {inf.youtube?.channel && (
                          <span className="px-2 py-0.5 rounded-md bg-red-50 text-red-700 font-bold text-[10px] border border-red-200/70 flex items-center gap-1">
                            <YoutubeOutlined /> {inf.youtube.channel}
                          </span>
                        )}
                        {inf.tiktok?.username && (
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-800 font-bold text-[10px] border border-slate-300 flex items-center gap-1">
                            <TikTokIcon /> @{inf.tiktok.username}
                          </span>
                        )}
                        {inf.X?.username && (
                          <span className="px-2 py-0.5 rounded-md bg-sky-50 text-sky-700 font-bold text-[10px] border border-sky-200/70 flex items-center gap-1">
                            <TwitterOutlined /> @{inf.X.username}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Column 4: Total Reach */}
                    <td className="py-4 px-4 align-top text-center">
                      <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-black text-xs border border-emerald-200/70 shadow-2xs">
                        {formatNumber(totalAudience)}
                      </span>
                    </td>

                    {/* Column 5: Starting Rate */}
                    <td className="py-4 px-4 align-top">
                      <div className="font-extrabold text-slate-900 text-xs">
                        {startingRate > 0
                          ? formatCurrency(startingRate)
                          : "Quote Basis"}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Base Deliverable
                      </div>
                    </td>

                    {/* Column 6: Verification */}
                    <td className="py-4 px-4 align-top">
                      {renderVerificationBadge(inf.verification)}
                    </td>

                    {/* Column 7: Action (Opens Pop-up Modal) */}
                    <td className="py-4 px-4 align-top text-right">
                      <button
                        onClick={() => handleOpenDetails(inf)}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-600 font-bold text-xs rounded-xl border border-slate-200/80 hover:border-rose-200 transition cursor-pointer inline-flex items-center gap-1.5 shadow-2xs active:scale-95"
                        title="View Creator Dossier Pop-up"
                      >
                        <EyeOutlined className="text-xs" />
                        <span>Details</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Table Footer */}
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
                Verified Creators:{" "}
                <strong className="text-blue-700">{stats.verified}</strong>{" "}
                talent
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 360° INFLUENCER DETAILS POP-UP MODAL (FULL CREATOR DOSSIER) */}
      {/* ========================================================================= */}
      <Modal
        title={null}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        width={740}
        centered
        className="rounded-3xl overflow-hidden p-0"
      >
        {selectedCreator && (
          <div className="aos-zoom-in p-6 space-y-6">
            {/* Modal Top Header with Creator Avatar & Single Close Button in Top-Right Corner */}
            <div className="flex items-start justify-between border-b border-slate-100 pb-5">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-white border border-slate-200 overflow-hidden flex items-center justify-center font-black text-xl text-slate-800 shadow-sm shrink-0 ring-2 ring-rose-100">
                  {selectedCreator.profileImage ||
                  selectedCreator.userId?.profileImage ? (
                    <img
                      src={
                        selectedCreator.profileImage ||
                        selectedCreator.userId?.profileImage
                      }
                      alt={selectedCreator.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <UserOutlined className="text-3xl text-rose-500" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {renderVerificationBadge(selectedCreator.verification)}
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-rose-700 bg-rose-50 px-2.5 py-0.5 rounded-md border border-rose-200/80">
                      {Array.isArray(selectedCreator.category) &&
                      selectedCreator.category[0]
                        ? selectedCreator.category[0]
                        : "Creator Talent"}
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-1">
                    {selectedCreator.name || selectedCreator.userId?.name}
                  </h2>
                  <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-2 flex-wrap">
                    {selectedCreator.location && (
                      <span className="flex items-center gap-1 text-slate-600 font-semibold">
                        <EnvironmentOutlined className="text-rose-500" />
                        {typeof selectedCreator.location === "object"
                          ? `${selectedCreator.location.city || ""}, ${selectedCreator.location.country || ""}`
                          : selectedCreator.location}
                      </span>
                    )}
                    <span>•</span>
                    <span>
                      Member since {formatDate(selectedCreator.createdAt)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* 4 Executive Stat Tiles in Pop-up */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80 text-center">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Total Audience
                </span>
                <div className="text-lg font-black text-emerald-600 mt-0.5">
                  {formatNumber(
                    (Number(selectedCreator.instagram?.followers) || 0) +
                      (Number(selectedCreator.youtube?.subscribers) || 0) +
                      (Number(selectedCreator.tiktok?.followers) || 0) +
                      (Number(selectedCreator.X?.followers) || 0) +
                      (Number(selectedCreator.facebook?.followers) || 0),
                  )}
                </div>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80 text-center">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Starting Rate
                </span>
                <div className="text-lg font-black text-slate-900 mt-0.5">
                  {selectedCreator.pricing?.post > 0
                    ? formatCurrency(selectedCreator.pricing.post)
                    : selectedCreator.pricing?.reel > 0
                      ? formatCurrency(selectedCreator.pricing.reel)
                      : "Quote"}
                </div>
              </div>

              <div className="bg-rose-50/50 p-3.5 rounded-xl border border-rose-100 text-center">
                <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 block">
                  Availability
                </span>
                <div className="text-xs font-black text-rose-700 mt-1 flex items-center justify-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  {selectedCreator.availability !== false
                    ? "Open for Collabs"
                    : "Booked Out"}
                </div>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80 text-center">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Languages
                </span>
                <div className="text-xs font-bold text-slate-700 mt-1 truncate">
                  {Array.isArray(selectedCreator.languages) &&
                  selectedCreator.languages.length > 0
                    ? selectedCreator.languages.join(", ")
                    : "English"}
                </div>
              </div>
            </div>

            {/* Creator Biography Card */}
            {selectedCreator.bio && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <FileTextOutlined className="text-rose-600" />
                  <span>Creator Biography & Creative Focus</span>
                </h4>
                <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200/70 font-medium">
                  {selectedCreator.bio}
                </p>
              </div>
            )}

            {/* Social Media Channels & Follower Breakdown */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <RiseOutlined className="text-rose-600" />
                <span>Connected Social Media Channels</span>
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {/* Instagram */}
                <div className="p-3.5 rounded-xl bg-pink-50/50 border border-pink-100 text-center">
                  <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-pink-700">
                    <InstagramOutlined />
                    <span>Instagram</span>
                  </div>
                  <div className="text-base font-black text-slate-900 mt-1">
                    {formatNumber(selectedCreator.instagram?.followers)}
                  </div>
                  <div className="text-[10px] text-pink-600 truncate mt-0.5 font-bold">
                    {selectedCreator.instagram?.username
                      ? `@${selectedCreator.instagram.username}`
                      : "Not connected"}
                  </div>
                  {Number(selectedCreator.instagram?.engagementRate) > 0 && (
                    <div className="mt-1 text-[10px] font-bold text-emerald-600">
                      ⚡ {selectedCreator.instagram.engagementRate}% ER
                    </div>
                  )}
                </div>

                {/* YouTube */}
                <div className="p-3.5 rounded-xl bg-red-50/50 border border-red-100 text-center">
                  <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-red-700">
                    <YoutubeOutlined />
                    <span>YouTube</span>
                  </div>
                  <div className="text-base font-black text-slate-900 mt-1">
                    {formatNumber(selectedCreator.youtube?.subscribers)}
                  </div>
                  <div className="text-[10px] text-red-600 truncate mt-0.5 font-bold">
                    {selectedCreator.youtube?.channel || "Not connected"}
                  </div>
                  {Number(selectedCreator.youtube?.engagementRate) > 0 && (
                    <div className="mt-1 text-[10px] font-bold text-emerald-600">
                      ⚡ {selectedCreator.youtube.engagementRate}% ER
                    </div>
                  )}
                </div>

                {/* TikTok */}
                <div className="p-3.5 rounded-xl bg-slate-100/70 border border-slate-200 text-center">
                  <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-slate-800">
                    <TikTokIcon />
                    <span>TikTok</span>
                  </div>
                  <div className="text-base font-black text-slate-900 mt-1">
                    {formatNumber(selectedCreator.tiktok?.followers)}
                  </div>
                  <div className="text-[10px] text-slate-700 truncate mt-0.5 font-bold">
                    {selectedCreator.tiktok?.username
                      ? `@${selectedCreator.tiktok.username}`
                      : "Not connected"}
                  </div>
                </div>

                {/* X (Twitter) */}
                <div className="p-3.5 rounded-xl bg-sky-50/50 border border-sky-100 text-center">
                  <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-sky-700">
                    <TwitterOutlined />
                    <span>X (Twitter)</span>
                  </div>
                  <div className="text-base font-black text-slate-900 mt-1">
                    {formatNumber(selectedCreator.X?.followers)}
                  </div>
                  <div className="text-[10px] text-sky-600 truncate mt-0.5 font-bold">
                    {selectedCreator.X?.username
                      ? `@${selectedCreator.X.username}`
                      : "Not connected"}
                  </div>
                </div>
              </div>
            </div>

            {/* Rate Card & Collaboration Pricing Matrix */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <DollarOutlined className="text-rose-600" />
                <span>Rate Card & Deliverable Pricing</span>
              </h4>
              <div className="grid grid-cols-3 gap-3 pt-1 text-center">
                <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">
                    Sponsored Post
                  </div>
                  <div className="text-base font-black text-slate-900 mt-0.5">
                    {selectedCreator.pricing?.post > 0
                      ? formatCurrency(selectedCreator.pricing.post)
                      : "Quote"}
                  </div>
                </div>

                <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">
                    Dedicated Reel / Video
                  </div>
                  <div className="text-base font-black text-slate-900 mt-0.5">
                    {selectedCreator.pricing?.reel > 0
                      ? formatCurrency(selectedCreator.pricing.reel)
                      : "Quote"}
                  </div>
                </div>

                <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">
                    Story + Live Link
                  </div>
                  <div className="text-base font-black text-slate-900 mt-0.5">
                    {selectedCreator.pricing?.story > 0
                      ? formatCurrency(selectedCreator.pricing.story)
                      : "Quote"}
                  </div>
                </div>
              </div>
            </div>

            {/* Past Brand Work & Portfolio Showcases */}
            {Array.isArray(selectedCreator.work) &&
              selectedCreator.work.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <TrophyOutlined className="text-amber-500" />
                    <span>Featured Work & Past Deliverables</span>
                  </h4>
                  <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                    {selectedCreator.work.map((w, wIdx) => (
                      <div
                        key={wIdx}
                        className="p-3 rounded-xl bg-slate-50 hover:bg-rose-50/30 border border-slate-200 flex items-center justify-between gap-3 transition"
                      >
                        <div className="space-y-0.5 min-w-0 flex-1">
                          <div className="font-bold text-slate-900 text-xs truncate">
                            {w.title || "Brand Deliverable"}
                          </div>
                          {w.engagement && (
                            <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                              <ThunderboltOutlined />
                              {w.engagement}
                            </span>
                          )}
                        </div>
                        {w.url && (
                          <a
                            href={w.url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs font-bold text-rose-600 hover:underline inline-flex items-center gap-1 shrink-0"
                          >
                            <span>Inspect Live</span>
                            <LinkOutlined />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
          </div>
        )}
      </Modal>
    </div>
  );
}
