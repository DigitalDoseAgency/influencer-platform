import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import useAuthStore from "@stores/authStore";
import {
  InstagramOutlined,
  YoutubeOutlined,
  LinkedinOutlined,
  FacebookOutlined,
  GlobalOutlined,
  VideoCameraOutlined,
  ThunderboltOutlined,
  FolderOutlined,
  UploadOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  DollarCircleOutlined,
  ReloadOutlined,
  SearchOutlined,
  ArrowRightOutlined,
  CalendarOutlined,
  TeamOutlined,
  WarningOutlined,
  CheckOutlined,
  CloseOutlined,
  StopOutlined,
} from "@ant-design/icons";

// Platform icons and color badges with proper Ant Design icons
const PLATFORM_CONFIG = {
  instagram: {
    icon: <InstagramOutlined className="text-pink-500 text-xs" />,
    label: "Instagram",
    bg: "bg-pink-50 text-pink-700 border-pink-200",
  },
  youtube: {
    icon: <YoutubeOutlined className="text-red-500 text-xs" />,
    label: "YouTube",
    bg: "bg-red-50 text-red-700 border-red-200",
  },
  linkedin: {
    icon: <LinkedinOutlined className="text-blue-500 text-xs" />,
    label: "LinkedIn",
    bg: "bg-blue-50 text-blue-700 border-blue-200",
  },
  facebook: {
    icon: <FacebookOutlined className="text-indigo-500 text-xs" />,
    label: "Facebook",
    bg: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
};

const getPlatformBadge = (platform = "") => {
  const key = String(platform).toLowerCase().trim();
  for (const [p, config] of Object.entries(PLATFORM_CONFIG)) {
    if (key.includes(p)) return config;
  }
  return {
    icon: <GlobalOutlined className="text-slate-500 text-xs" />,
    label: platform || "Social",
    bg: "bg-slate-100 text-slate-700 border-slate-200",
  };
};

// Collaboration Status configuration
const STATUS_CONFIG = {
  active: {
    label: "Active",
    badgeClass:
      "bg-emerald-50 text-emerald-700 border-emerald-200/80 shadow-xs",
    dotClass: "bg-emerald-500 animate-pulse",
    icon: <ThunderboltOutlined className="text-emerald-600" />,
    description: "Collaboration is ongoing and actively managed.",
  },
  submitted: {
    label: "Submitted",
    badgeClass: "bg-purple-50 text-purple-700 border-purple-200/80 shadow-xs",
    dotClass: "bg-purple-500",
    icon: <UploadOutlined className="text-purple-600" />,
    description: "Deliverables submitted, awaiting brand final approval.",
  },
  approved: {
    label: "Approved",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200/80 shadow-xs",
    dotClass: "bg-blue-500",
    icon: <CheckOutlined className="text-blue-600" />,
    description: "Deliverables approved by the brand.",
  },
  completed: {
    label: "Completed",
    badgeClass: "bg-teal-50 text-teal-700 border-teal-200/80 shadow-xs",
    dotClass: "bg-teal-500",
    icon: <CheckCircleOutlined className="text-teal-600" />,
    description: "Campaign collaboration fulfilled & closed.",
  },
  rejected: {
    label: "Rejected",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200/80 shadow-xs",
    dotClass: "bg-rose-500",
    icon: <CloseOutlined className="text-rose-600" />,
    description: "Collaboration was rejected or discontinued.",
  },
  cancelled: {
    label: "Cancelled",
    badgeClass: "bg-slate-100 text-slate-600 border-slate-200/80 shadow-xs",
    dotClass: "bg-slate-400",
    icon: <StopOutlined className="text-slate-500" />,
    description: "Collaboration was cancelled.",
  },
  expired: {
    label: "Expired",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200/80 shadow-xs",
    dotClass: "bg-amber-500",
    icon: <ClockCircleOutlined className="text-amber-600" />,
    description: "Past deadline without completion.",
  },
};

// Date formatter
const formatDate = (dateString) => {
  if (!dateString) return "N/A";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "N/A";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const Collaborations = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const [collaborations, setCollaborations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters & Search
  const [statusFilter, setStatusFilter] = useState("active");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  // Fetch Collaborations
  const fetchCollaborations = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(API_PATHS.COLLABORATION.MY_COLLABORATIONS, {
        withCredentials: true,
      });

      if (res.data?.success) {
        setCollaborations(res.data.data || []);
      } else {
        setError(res.data?.message || "Failed to fetch collaborations.");
      }
    } catch (err) {
      console.error("Error fetching collaborations:", err);
      setError(
        err.response?.data?.message ||
          "Failed to load collaborations. Please check your connection.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCollaborations();
  }, []);

  // Helper to determine if collaboration deadline has passed
  const isExpired = (collab) => {
    if (!collab.endDate) return false;
    const end = new Date(collab.endDate);
    const now = new Date();
    const isFinished = [
      "completed",
      "approved",
      "rejected",
      "cancelled",
    ].includes(collab.status?.toLowerCase());
    return end < now && !isFinished;
  };

  // Compute Stats Counters
  const stats = useMemo(() => {
    const counts = {
      all: collaborations.length,
      active: 0,
      submitted: 0,
      approved: 0,
      completed: 0,
      expired: 0,
      cancelled: 0,
      totalAgreedAmount: 0,
    };

    collaborations.forEach((c) => {
      const st = (c.status || "active").toLowerCase();
      const amount = Number(
        c.agreedAmount || c.applicationId?.proposedPrice || 0,
      );

      counts.totalAgreedAmount += amount;

      if (isExpired(c)) {
        counts.expired += 1;
      } else if (counts[st] !== undefined) {
        counts[st] += 1;
      }
    });

    return counts;
  }, [collaborations]);

  // Filter & Sort Collaborations
  const filteredCollaborations = useMemo(() => {
    return collaborations
      .filter((c) => {
        const rawStatus = (c.status || "active").toLowerCase();
        const expired = isExpired(c);

        if (statusFilter !== "all") {
          if (statusFilter === "expired") {
            if (!expired) return false;
          } else if (
            expired &&
            (statusFilter === "active" || statusFilter === "submitted")
          ) {
            return false;
          } else if (rawStatus !== statusFilter) {
            return false;
          }
        }

        if (searchTerm.trim()) {
          const query = searchTerm.toLowerCase().trim();
          const campaign = c.campaignId || c.campaign || {};
          const campaignTitle = (
            campaign.name ||
            campaign.title ||
            ""
          ).toLowerCase();
          const brand = c.brandId || campaign.brandId || {};
          const brandName = (brand.name || "").toLowerCase();
          const category = (campaign.category || "").toLowerCase();

          return (
            campaignTitle.includes(query) ||
            brandName.includes(query) ||
            category.includes(query)
          );
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "newest") {
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        }
        if (sortBy === "oldest") {
          return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
        }
        if (sortBy === "amount_high") {
          return (b.agreedAmount || 0) - (a.agreedAmount || 0);
        }
        if (sortBy === "amount_low") {
          return (a.agreedAmount || 0) - (b.agreedAmount || 0);
        }
        if (sortBy === "deadline") {
          return new Date(a.endDate || 0) - new Date(b.endDate || 0);
        }
        return 0;
      });
  }, [collaborations, statusFilter, searchTerm, sortBy]);

  return (
    <div className="min-h-screen bg-slate-50/60 p-4 sm:p-6 lg:p-8 space-y-6 w-full">
      {/* Top Header Section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              My Collaborations
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              {stats.active} Active Now
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Manage your brand partnerships, deliverable tasks, submissions, and
            deadlines.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={fetchCollaborations}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 active:bg-slate-100 transition-all shadow-xs cursor-pointer disabled:opacity-60"
            title="Refresh collaborations"
          >
            <ReloadOutlined
              className={
                loading ? "animate-spin text-slate-500" : "text-slate-500"
              }
            />
            <span>Refresh</span>
          </button>

          <Link
            to="/influencer/campaigns"
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 active:scale-[0.98] transition-all shadow-md shadow-red-500/20"
          >
            <span>Explore New Campaigns</span>
          </Link>
        </div>
      </div>

      {/* Summary Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {/* Active Collaborations */}
        <div
          onClick={() => setStatusFilter("active")}
          className={`bg-white p-4 rounded-xl border transition-all cursor-pointer ${
            statusFilter === "active"
              ? "border-emerald-500 ring-2 ring-emerald-500/10 shadow-sm"
              : "border-slate-200 hover:border-emerald-200 shadow-2xs"
          }`}
        >
          <div className="flex items-center justify-between text-xs font-semibold text-emerald-700">
            <span>Active Deals</span>
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          </div>
          <p className="text-2xl font-bold text-emerald-800 mt-2">
            {stats.active}
          </p>
          <p className="text-[11px] text-emerald-600/80 mt-0.5">
            In progress now
          </p>
        </div>

        {/* All Collaborations */}
        <div
          onClick={() => setStatusFilter("all")}
          className={`bg-white p-4 rounded-xl border transition-all cursor-pointer ${
            statusFilter === "all"
              ? "border-slate-800 ring-2 ring-slate-800/10 shadow-sm"
              : "border-slate-200 hover:border-slate-300 shadow-2xs"
          }`}
        >
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>All Deals</span>
            <FolderOutlined className="text-slate-500 text-sm" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">{stats.all}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Lifetime history</p>
        </div>

        {/* Submitted */}
        <div
          onClick={() => setStatusFilter("submitted")}
          className={`bg-white p-4 rounded-xl border transition-all cursor-pointer ${
            statusFilter === "submitted"
              ? "border-purple-500 ring-2 ring-purple-500/10 shadow-sm"
              : "border-slate-200 hover:border-purple-200 shadow-2xs"
          }`}
        >
          <div className="flex items-center justify-between text-xs font-semibold text-purple-700">
            <span>Submitted</span>
            <UploadOutlined className="text-purple-600 text-sm" />
          </div>
          <p className="text-2xl font-bold text-purple-800 mt-2">
            {stats.submitted}
          </p>
          <p className="text-[11px] text-purple-600/80 mt-0.5">
            Awaiting brand review
          </p>
        </div>

        {/* Completed */}
        <div
          onClick={() => setStatusFilter("completed")}
          className={`bg-white p-4 rounded-xl border transition-all cursor-pointer ${
            statusFilter === "completed"
              ? "border-teal-500 ring-2 ring-teal-500/10 shadow-sm"
              : "border-slate-200 hover:border-teal-200 shadow-2xs"
          }`}
        >
          <div className="flex items-center justify-between text-xs font-semibold text-teal-700">
            <span>Completed</span>
            <CheckCircleOutlined className="text-teal-600 text-sm" />
          </div>
          <p className="text-2xl font-bold text-teal-800 mt-2">
            {stats.completed}
          </p>
          <p className="text-[11px] text-teal-600/80 mt-0.5">
            Successfully closed
          </p>
        </div>

        {/* Expired / Overdue */}
        <div
          onClick={() => setStatusFilter("expired")}
          className={`bg-white p-4 rounded-xl border transition-all cursor-pointer ${
            statusFilter === "expired"
              ? "border-amber-500 ring-2 ring-amber-500/10 shadow-sm"
              : "border-slate-200 hover:border-amber-200 shadow-2xs"
          }`}
        >
          <div className="flex items-center justify-between text-xs font-semibold text-amber-700">
            <span>Expired / Overdue</span>
            <ClockCircleOutlined className="text-amber-600 text-sm" />
          </div>
          <p className="text-2xl font-bold text-amber-800 mt-2">
            {stats.expired}
          </p>
          <p className="text-[11px] text-amber-600/80 mt-0.5">
            Passed end date
          </p>
        </div>

        {/* Total Earnings / Value */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-4 rounded-xl border border-slate-800 text-white shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
            <span>Contract Value</span>
            <DollarCircleOutlined className="text-emerald-400 text-sm" />
          </div>
          <p className="text-2xl font-bold text-white mt-2">
            ${stats.totalAgreedAmount.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">Total contracted</p>
        </div>
      </div>

      {/* Filter Tabs and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Status Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {[
              { id: "active", label: "Active Deals", count: stats.active },
              { id: "all", label: "All Collaborations", count: stats.all },
              { id: "submitted", label: "Submitted", count: stats.submitted },
              { id: "approved", label: "Approved", count: stats.approved },
              { id: "completed", label: "Completed", count: stats.completed },
              { id: "expired", label: "Expired", count: stats.expired },
              { id: "cancelled", label: "Cancelled", count: stats.cancelled },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                  statusFilter === tab.id
                    ? "bg-slate-900 text-white shadow-xs font-bold"
                    : "bg-slate-100/70 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                    statusFilter === tab.id
                      ? "bg-white/20 text-white"
                      : "bg-slate-200 text-slate-700"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {/* Search Box & Sort Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <div className="relative w-full sm:w-64">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <SearchOutlined className="text-xs" />
              </span>
              <input
                type="text"
                placeholder="Search deals, brands, niche..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8 pr-8 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 shadow-2xs"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600 text-xs"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Sort Selector */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 shadow-2xs cursor-pointer"
            >
              <option value="newest">Created: Newest First</option>
              <option value="oldest">Created: Oldest First</option>
              <option value="deadline">Deadline: Closest First</option>
              <option value="amount_high">Agreed Amount: High to Low</option>
              <option value="amount_low">Agreed Amount: Low to High</option>
            </select>
          </div>
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-xl flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <WarningOutlined className="text-rose-600 text-base" />
            <span className="text-sm font-medium">{error}</span>
          </div>
          <button
            onClick={fetchCollaborations}
            className="text-xs font-semibold underline hover:text-rose-800 cursor-pointer"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Collaborations Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div
              key={idx}
              className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs animate-pulse space-y-4"
            >
              <div className="flex justify-between items-start">
                <div className="w-2/3 h-5 bg-slate-200 rounded-md" />
                <div className="w-20 h-6 bg-slate-200 rounded-full" />
              </div>
              <div className="w-1/2 h-4 bg-slate-100 rounded-md" />
              <div className="w-full h-16 bg-slate-100 rounded-lg" />
              <div className="flex justify-between items-center pt-2 border-t border-slate-100">
                <div className="w-24 h-4 bg-slate-200 rounded-md" />
                <div className="w-24 h-8 bg-slate-200 rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredCollaborations.length === 0 ? (
        /* Empty State */
        <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center space-y-4 max-w-md mx-auto my-8 shadow-xs">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-2xl mx-auto shadow-inner">
            <TeamOutlined className="text-2xl text-emerald-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              No collaborations found
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              {searchTerm || statusFilter !== "active"
                ? "No collaborations matched your current filters. Try changing your search query or tab filter."
                : "You don't have any active collaborations right now. Once a brand accepts your campaign application, your active deal will appear here!"}
            </p>
          </div>

          <div className="pt-2 flex items-center justify-center gap-3">
            {searchTerm || statusFilter !== "active" ? (
              <button
                onClick={() => {
                  setSearchTerm("");
                  setStatusFilter("all");
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all cursor-pointer"
              >
                Show All Deals
              </button>
            ) : null}
            <Link
              to="/influencer/campaigns"
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 shadow-sm transition-all"
            >
              Explore Campaigns
            </Link>
          </div>
        </div>
      ) : (
        /* Collaboration Cards */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCollaborations.map((collab) => {
            const collabId = collab._id || collab.id;
            const campaign = collab.campaignId || collab.campaign || {};
            const campaignTitle =
              campaign.name || campaign.title || "Campaign Partnership";
            const brand = collab.brandId || campaign.brandId || {};
            const brandName = brand.name || "Brand Partner";
            const platforms = campaign.platforms || [];
            const expired = isExpired(collab);
            const rawStatus = (collab.status || "active").toLowerCase();
            const statusInfo = expired
              ? STATUS_CONFIG.expired
              : STATUS_CONFIG[rawStatus] || STATUS_CONFIG.active;

            return (
              <div
                key={collabId}
                onClick={() =>
                  navigate(`/influencer/collaborations/${collabId}`)
                }
                className="group relative flex flex-col justify-between bg-white rounded-2xl border border-slate-200/90 hover:border-red-400 hover:shadow-xl hover:shadow-slate-200/60 transition-all duration-200 p-5 cursor-pointer"
              >
                <div>
                  {/* Top: Brand info & Status Pill */}
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-7 h-7 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center text-xs font-bold shrink-0 overflow-hidden border border-slate-200">
                        {brand.profileImage ? (
                          <img
                            src={brand.profileImage}
                            alt={brandName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          brandName.charAt(0).toUpperCase()
                        )}
                      </div>
                      <div className="min-w-0">
                        <span className="text-xs font-semibold text-slate-700 truncate block">
                          {brandName}
                        </span>
                        {campaign.category && (
                          <span className="text-[10px] text-slate-400 truncate block">
                            {campaign.category}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Status Pill */}
                    <div
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border shrink-0 ${statusInfo.badgeClass}`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${statusInfo.dotClass}`}
                      />
                      <span>{statusInfo.label}</span>
                    </div>
                  </div>

                  {/* Campaign Title */}
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-red-600 transition-colors line-clamp-1 leading-snug">
                    {campaignTitle}
                  </h3>

                  {/* Platforms */}
                  {platforms.length > 0 && (
                    <div className="flex items-center gap-1.5 flex-wrap mt-2.5">
                      {platforms.map((p, pIdx) => {
                        const badge = getPlatformBadge(p);
                        return (
                          <span
                            key={pIdx}
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold border ${badge.bg}`}
                          >
                            <span>{badge.icon}</span>
                            <span>{badge.label}</span>
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {/* Contract Dates / Deadline */}
                  <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span className="flex items-center gap-1 text-slate-600 font-medium">
                      <CalendarOutlined className="text-slate-400 text-xs" />
                      <span>Due: {formatDate(collab.endDate)}</span>
                    </span>

                    {collab.startDate && (
                      <span className="text-[11px] text-slate-400">
                        Started {formatDate(collab.startDate)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Bottom Footer: Payout Amount & Action Link */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">
                      {collab.status === "completed" &&
                      collab.finalAmount !== undefined
                        ? "Final Payout"
                        : "Contract Value"}
                    </span>
                    <span className="text-base font-black text-slate-900">
                      $
                      {(collab.finalAmount !== undefined &&
                      collab.finalAmount !== null
                        ? Number(collab.finalAmount)
                        : Number(
                            collab.agreedAmount ||
                              collab.applicationId?.proposedPrice ||
                              0,
                          )
                      ).toLocaleString()}
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1 text-xs font-bold text-red-600 group-hover:translate-x-0.5 transition-transform">
                    <span>Manage Tasks</span>
                    <ArrowRightOutlined className="text-xs" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Collaborations;
