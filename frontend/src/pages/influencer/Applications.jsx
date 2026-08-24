import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import useAuthStore from "@stores/authStore";
import { message } from "antd";
import {
  InstagramOutlined,
  YoutubeOutlined,
  LinkedinOutlined,
  FacebookOutlined,
  GlobalOutlined,
  VideoCameraOutlined,
  ClockCircleOutlined,
  StarOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  StopOutlined,
  ReloadOutlined,
  SearchOutlined,
  CalendarOutlined,
  DollarCircleOutlined,
  ArrowRightOutlined,
  FileTextOutlined,
  WarningOutlined,
  LinkOutlined,
  DeleteOutlined,
  EyeOutlined,
} from "@ant-design/icons";

// Platform icons and color badges with Ant Design icons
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

// Status design configuration
const STATUS_CONFIG = {
  pending: {
    label: "Under Review",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200/80 shadow-xs",
    dotClass: "bg-amber-500",
    icon: <ClockCircleOutlined className="text-amber-600 text-xs" />,
    description: "Your proposal is being reviewed by the brand team.",
    stepIndex: 1,
  },
  shortlisted: {
    label: "Shortlisted",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200/80 shadow-xs",
    dotClass: "bg-indigo-500",
    icon: <StarOutlined className="text-indigo-600 text-xs" />,
    description:
      "Great news! You made it to the brand's shortlist for this campaign.",
    stepIndex: 2,
  },
  accepted: {
    label: "Accepted",
    badgeClass:
      "bg-emerald-50 text-emerald-700 border-emerald-200/80 shadow-xs",
    dotClass: "bg-emerald-500",
    icon: <CheckCircleOutlined className="text-emerald-600 text-xs" />,
    description: "Congratulations! Your application has been accepted.",
    stepIndex: 3,
  },
  rejected: {
    label: "Not Selected",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200/80 shadow-xs",
    dotClass: "bg-rose-500",
    icon: <CloseCircleOutlined className="text-rose-600 text-xs" />,
    description:
      "The brand has chosen other creators for this specific campaign.",
    stepIndex: 3,
  },
  withdrawn: {
    label: "Withdrawn",
    badgeClass: "bg-slate-100 text-slate-600 border-slate-200/80 shadow-xs",
    dotClass: "bg-slate-400",
    icon: <StopOutlined className="text-slate-500 text-xs" />,
    description: "You have withdrawn your proposal for this campaign.",
    stepIndex: 0,
  },
};

// Date format helper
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

const getRelativeTime = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "";

  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);

  if (diffInSeconds < 60) return "Just now";
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}h ago`;
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 30) return `${diffInDays}d ago`;
  const diffInMonths = Math.floor(diffInDays / 30);
  return `${diffInMonths}mo ago`;
};

const Applications = () => {
  const { user } = useAuthStore();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  // Selected application for detail modal
  const [selectedApp, setSelectedApp] = useState(null);

  // Withdrawing state
  const [withdrawingId, setWithdrawingId] = useState(null);
  const [withdrawModalApp, setWithdrawModalApp] = useState(null);

  // Fetch applications for logged-in influencer
  const fetchMyApplications = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await axios.get(API_PATHS.CAMPAIGN.MY_APPLICATIONS, {
        withCredentials: true,
      });

      if (response.data?.success) {
        setApplications(response.data.data || []);
      } else {
        setError(response.data?.message || "Failed to load your applications.");
      }
    } catch (err) {
      console.error("Error fetching my applications:", err);
      setError(
        err.response?.data?.message ||
          "Could not fetch applications. Please check your connection.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyApplications();
  }, []);

  // Handle withdrawing an application
  const handleWithdrawApplication = async (appId) => {
    setWithdrawingId(appId);
    try {
      const response = await axios.patch(
        API_PATHS.CAMPAIGN.WITHDRAW_APPLICATION(appId),
        {},
        { withCredentials: true },
      );

      if (response.data?.success) {
        message.success("Application withdrawn successfully");
        // Update local list
        setApplications((prev) =>
          prev.map((item) =>
            item._id === appId || item.id === appId
              ? { ...item, status: "withdrawn" }
              : item,
          ),
        );

        if (
          selectedApp &&
          (selectedApp._id === appId || selectedApp.id === appId)
        ) {
          setSelectedApp((prev) => ({ ...prev, status: "withdrawn" }));
        }
        setWithdrawModalApp(null);
      } else {
        message.error(
          response.data?.message || "Could not withdraw application.",
        );
      }
    } catch (err) {
      console.error("Error withdrawing application:", err);
      message.error(
        err.response?.data?.message ||
          "Failed to withdraw application. Please try again.",
      );
    } finally {
      setWithdrawingId(null);
    }
  };

  // Compute status metrics counters
  const stats = useMemo(() => {
    const counts = {
      all: applications.length,
      pending: 0,
      shortlisted: 0,
      accepted: 0,
      rejected: 0,
      withdrawn: 0,
    };

    applications.forEach((app) => {
      const s = (app.status || "pending").toLowerCase();
      if (counts[s] !== undefined) {
        counts[s] += 1;
      }
    });

    return counts;
  }, [applications]);

  // Filter & sort applications
  const filteredApplications = useMemo(() => {
    return applications
      .filter((app) => {
        // Status filter
        if (statusFilter !== "all") {
          const s = (app.status || "pending").toLowerCase();
          if (s !== statusFilter) return false;
        }

        // Search term filter
        if (searchTerm.trim()) {
          const query = searchTerm.toLowerCase().trim();
          const campaignName = (
            app.campaign?.name ||
            app.campaign?.title ||
            app.campaignId?.name ||
            ""
          ).toLowerCase();
          const brandName = (
            app.campaign?.brandId?.name ||
            app.campaignId?.brandId?.name ||
            ""
          ).toLowerCase();
          const pitch = (app.pitch || app.message || "").toLowerCase();
          const category = (
            app.campaign?.category ||
            app.campaignId?.category ||
            ""
          ).toLowerCase();

          return (
            campaignName.includes(query) ||
            brandName.includes(query) ||
            pitch.includes(query) ||
            category.includes(query)
          );
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "newest") {
          return (
            new Date(b.appliedAt || b.createdAt || 0) -
            new Date(a.appliedAt || a.createdAt || 0)
          );
        }
        if (sortBy === "oldest") {
          return (
            new Date(a.appliedAt || a.createdAt || 0) -
            new Date(b.appliedAt || b.createdAt || 0)
          );
        }
        if (sortBy === "price_high") {
          return (b.proposedPrice || 0) - (a.proposedPrice || 0);
        }
        if (sortBy === "price_low") {
          return (a.proposedPrice || 0) - (b.proposedPrice || 0);
        }
        return 0;
      });
  }, [applications, statusFilter, searchTerm, sortBy]);

  return (
    <div className="min-h-screen bg-slate-50/60 p-4 sm:p-6 lg:p-8 space-y-6 w-full">
      {/* Top Header Section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              My Applications
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-600 border border-rose-100">
              {applications.length}{" "}
              {applications.length === 1 ? "Application" : "Applications"}
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Track and manage your submitted pitches, campaign statuses, and
            brand decisions.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={fetchMyApplications}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 active:bg-slate-100 transition-all shadow-xs cursor-pointer disabled:opacity-60"
            title="Refresh applications"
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
            <span>Explore Campaigns</span>
          </Link>
        </div>
      </div>

      {/* Summary Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {/* Total Applied */}
        <div
          onClick={() => setStatusFilter("all")}
          className={`bg-white p-4 rounded-xl border transition-all cursor-pointer ${
            statusFilter === "all"
              ? "border-slate-800 ring-2 ring-slate-800/10 shadow-sm"
              : "border-slate-200 hover:border-slate-300 shadow-2xs"
          }`}
        >
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Total Sent</span>
            <FileTextOutlined className="text-slate-500 text-sm" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">{stats.all}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">All applications</p>
        </div>

        {/* Pending */}
        <div
          onClick={() => setStatusFilter("pending")}
          className={`bg-white p-4 rounded-xl border transition-all cursor-pointer ${
            statusFilter === "pending"
              ? "border-amber-500 ring-2 ring-amber-500/10 shadow-sm"
              : "border-slate-200 hover:border-amber-200 shadow-2xs"
          }`}
        >
          <div className="flex items-center justify-between text-xs font-semibold text-amber-700">
            <span>Under Review</span>
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse" />
          </div>
          <p className="text-2xl font-bold text-amber-800 mt-2">
            {stats.pending}
          </p>
          <p className="text-[11px] text-amber-600/80 mt-0.5">
            Awaiting decision
          </p>
        </div>

        {/* Shortlisted */}
        <div
          onClick={() => setStatusFilter("shortlisted")}
          className={`bg-white p-4 rounded-xl border transition-all cursor-pointer ${
            statusFilter === "shortlisted"
              ? "border-indigo-500 ring-2 ring-indigo-500/10 shadow-sm"
              : "border-slate-200 hover:border-indigo-200 shadow-2xs"
          }`}
        >
          <div className="flex items-center justify-between text-xs font-semibold text-indigo-700">
            <span>Shortlisted</span>
            <StarOutlined className="text-indigo-600 text-sm" />
          </div>
          <p className="text-2xl font-bold text-indigo-800 mt-2">
            {stats.shortlisted}
          </p>
          <p className="text-[11px] text-indigo-600/80 mt-0.5">
            In final selection
          </p>
        </div>

        {/* Accepted */}
        <div
          onClick={() => setStatusFilter("accepted")}
          className={`bg-white p-4 rounded-xl border transition-all cursor-pointer ${
            statusFilter === "accepted"
              ? "border-emerald-500 ring-2 ring-emerald-500/10 shadow-sm"
              : "border-slate-200 hover:border-emerald-200 shadow-2xs"
          }`}
        >
          <div className="flex items-center justify-between text-xs font-semibold text-emerald-700">
            <span>Accepted</span>
            <CheckCircleOutlined className="text-emerald-600 text-sm" />
          </div>
          <p className="text-2xl font-bold text-emerald-800 mt-2">
            {stats.accepted}
          </p>
          <p className="text-[11px] text-emerald-600/80 mt-0.5">
            Hired & Collaborating
          </p>
        </div>

        {/* Rejected / Others */}
        <div
          onClick={() => setStatusFilter("rejected")}
          className={`bg-white p-4 rounded-xl border transition-all cursor-pointer ${
            statusFilter === "rejected"
              ? "border-rose-500 ring-2 ring-rose-500/10 shadow-sm"
              : "border-slate-200 hover:border-rose-200 shadow-2xs"
          }`}
        >
          <div className="flex items-center justify-between text-xs font-semibold text-rose-700">
            <span>Not Selected</span>
            <CloseCircleOutlined className="text-rose-600 text-sm" />
          </div>
          <p className="text-2xl font-bold text-rose-800 mt-2">
            {stats.rejected}
          </p>
          <p className="text-[11px] text-rose-600/80 mt-0.5">
            {stats.withdrawn > 0
              ? `+${stats.withdrawn} withdrawn`
              : "Closed applications"}
          </p>
        </div>
      </div>

      {/* Filter Tabs and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Status Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {[
              { id: "all", label: "All", count: stats.all },
              { id: "pending", label: "Under Review", count: stats.pending },
              {
                id: "shortlisted",
                label: "Shortlisted",
                count: stats.shortlisted,
              },
              { id: "accepted", label: "Accepted", count: stats.accepted },
              { id: "rejected", label: "Not Selected", count: stats.rejected },
              { id: "withdrawn", label: "Withdrawn", count: stats.withdrawn },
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
                placeholder="Search pitches, brands, niche..."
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

            {/* Sort Dropdown */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort applications by"
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 cursor-pointer"
            >
              <option value="newest">Applied: Newest First</option>
              <option value="oldest">Applied: Oldest First</option>
              <option value="price_high">Proposed Price: High to Low</option>
              <option value="price_low">Proposed Price: Low to High</option>
            </select>
          </div>
        </div>
      </div>

      {/* Error state alert */}
      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-xl flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <WarningOutlined className="text-rose-600 text-base" />
            <span className="text-sm font-medium">{error}</span>
          </div>
          <button
            onClick={fetchMyApplications}
            className="text-xs font-semibold underline hover:text-rose-800 cursor-pointer"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Applications List Grid */}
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
              <div className="w-full h-12 bg-slate-100 rounded-lg" />
              <div className="flex justify-between items-center pt-2 border-t border-slate-100">
                <div className="w-24 h-4 bg-slate-200 rounded-md" />
                <div className="w-16 h-8 bg-slate-200 rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredApplications.length === 0 ? (
        /* Empty State */
        <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center space-y-4 max-w-md mx-auto my-8 shadow-xs">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center text-2xl mx-auto shadow-inner">
            <FileTextOutlined className="text-2xl text-rose-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              No applications found
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              {searchTerm || statusFilter !== "all"
                ? "No applications matched your current filters. Try changing your search query or reset status filter."
                : "You haven't applied to any brand campaigns yet. Discover exciting campaigns and pitch your creative ideas today!"}
            </p>
          </div>

          <div className="pt-2 flex items-center justify-center gap-3">
            {searchTerm || statusFilter !== "all" ? (
              <button
                onClick={() => {
                  setSearchTerm("");
                  setStatusFilter("all");
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all cursor-pointer"
              >
                Clear Filters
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
        /* Active Cards Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredApplications.map((app) => {
            const rawStatus = (app.status || "pending").toLowerCase();
            const statusInfo =
              STATUS_CONFIG[rawStatus] || STATUS_CONFIG.pending;
            const campaign = app.campaign || app.campaignId || {};
            const campaignTitle =
              campaign.name || campaign.title || "Untitled Campaign";
            const brandName = campaign.brandId?.name || "Brand Partner";
            const platforms = campaign.platforms || [];
            const appliedDateFormatted = formatDate(
              app.appliedAt || app.createdAt,
            );
            const relativeTime = getRelativeTime(
              app.appliedAt || app.createdAt,
            );

            return (
              <div
                key={app._id || app.id}
                onClick={() => setSelectedApp(app)}
                className="group relative flex flex-col justify-between bg-white rounded-2xl border border-slate-200/90 hover:border-red-300/80 hover:shadow-lg hover:shadow-slate-200/50 transition-all duration-200 p-5 cursor-pointer"
              >
                {/* Header: Campaign Name & Status Badge */}
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      {/* Brand Info & Category */}
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold shrink-0">
                          {brandName.charAt(0).toUpperCase()}
                        </span>
                        <span className="text-xs font-medium text-slate-500 truncate">
                          {brandName}
                        </span>
                        {campaign.category && (
                          <>
                            <span className="text-slate-300">•</span>
                            <span className="text-[11px] font-medium text-slate-500 truncate bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">
                              {campaign.category}
                            </span>
                          </>
                        )}
                      </div>

                      {/* Campaign Name */}
                      <h3 className="text-base font-bold text-slate-900 group-hover:text-red-600 transition-colors line-clamp-1 leading-snug">
                        {campaignTitle}
                      </h3>
                    </div>

                    {/* Status Badge */}
                    <div
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border shrink-0 ${statusInfo.badgeClass}`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${statusInfo.dotClass}`}
                      />
                      <span>{statusInfo.label}</span>
                    </div>
                  </div>

                  {/* Platforms requirement preview */}
                  {platforms.length > 0 && (
                    <div className="flex items-center gap-1.5 flex-wrap mt-3">
                      {platforms.map((p, pIdx) => {
                        const badge = getPlatformBadge(p);
                        return (
                          <span
                            key={pIdx}
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border ${badge.bg}`}
                          >
                            <span>{badge.icon}</span>
                            <span>{badge.label}</span>
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {/* Pitch / Proposed Deliverables Preview */}
                  <div className="mt-3.5 p-3 rounded-xl bg-slate-50/90 border border-slate-100 text-xs text-slate-600 space-y-1.5">
                    {app.proposedDeliverables && (
                      <div className="flex items-start gap-1.5">
                        <span className="text-slate-400 font-semibold shrink-0">
                          Deliverables:
                        </span>
                        <span className="text-slate-700 font-medium line-clamp-1">
                          {app.proposedDeliverables}
                        </span>
                      </div>
                    )}
                    {app.pitch || app.message ? (
                      <p className="text-slate-500 italic line-clamp-2">
                        "{app.pitch || app.message}"
                      </p>
                    ) : (
                      <p className="text-slate-400 italic">
                        No custom pitch text submitted.
                      </p>
                    )}
                  </div>

                  {/* Rejection Reason Notice on card */}
                  {app.status === "rejected" && app.rejectionReason && (
                    <div className="mt-3 p-3 rounded-xl bg-rose-50/90 border border-rose-200 text-xs text-rose-800 space-y-1">
                      <div className="flex items-center gap-1.5 font-bold text-rose-700">
                        <CloseCircleOutlined />
                        <span>Brand Feedback:</span>
                      </div>
                      <p className="font-medium text-rose-900 leading-snug line-clamp-2">
                        {app.rejectionReason}
                      </p>
                    </div>
                  )}
                </div>

                {/* Footer: Date applied, Proposed Price, Action */}
                <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
                  {/* Date applied with icon */}
                  <div className="flex flex-col">
                    <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium">
                      <CalendarOutlined className="text-slate-400 text-xs" />
                      <span>Applied {appliedDateFormatted}</span>
                    </div>
                    {relativeTime && (
                      <span className="text-[10px] text-slate-400 pl-4">
                        {relativeTime}
                      </span>
                    )}
                  </div>

                  {/* Right side: Proposed Price & Quick Action */}
                  <div className="flex items-center gap-2">
                    {app.proposedPrice !== undefined &&
                      app.proposedPrice > 0 && (
                        <div className="text-right">
                          <span className="text-[10px] font-semibold uppercase text-slate-400 block">
                            Your Ask
                          </span>
                          <span className="text-sm font-bold text-slate-900">
                            ${Number(app.proposedPrice).toLocaleString()}
                          </span>
                        </div>
                      )}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedApp(app);
                      }}
                      className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                      title="View details"
                    >
                      <ArrowRightOutlined className="text-xs" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Application Detail Modal */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 animate-fade-in">
          <div
            className="relative bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-2xl overflow-hidden animate-scale-up"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex items-start justify-between gap-4 bg-slate-50/50">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-slate-100 text-slate-600 uppercase tracking-wider">
                    Application Details
                  </span>
                  <span className="text-xs text-slate-400">
                    ID: {(selectedApp._id || selectedApp.id || "").slice(-6)}
                  </span>
                </div>
                <h2 className="text-xl font-bold text-slate-900">
                  {selectedApp.campaign?.name ||
                    selectedApp.campaign?.title ||
                    selectedApp.campaignId?.name ||
                    "Campaign Application"}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Brand:{" "}
                  <span className="font-semibold text-slate-700">
                    {selectedApp.campaign?.brandId?.name ||
                      selectedApp.campaignId?.brandId?.name ||
                      "Brand Partner"}
                  </span>
                </p>
              </div>

              <button
                onClick={() => setSelectedApp(null)}
                className="w-8 h-8 rounded-full bg-white border border-slate-200 text-slate-400 hover:text-slate-700 flex items-center justify-center transition-colors shadow-2xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
              {/* Status Banner */}
              {(() => {
                const rawStatus = (
                  selectedApp.status || "pending"
                ).toLowerCase();
                const statusInfo =
                  STATUS_CONFIG[rawStatus] || STATUS_CONFIG.pending;
                return (
                  <div
                    className={`p-4 rounded-2xl border flex items-center justify-between gap-4 ${statusInfo.badgeClass}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="p-2 rounded-xl bg-white shadow-2xs">
                        {statusInfo.icon}
                      </span>
                      <div>
                        <div className="font-bold text-sm">
                          {statusInfo.label}
                        </div>
                        <div className="text-xs opacity-90">
                          {statusInfo.description}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Rejection Reason & Feedback Alert */}
              {selectedApp.status === "rejected" &&
                selectedApp.rejectionReason && (
                  <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 space-y-1.5 shadow-2xs">
                    <div className="flex items-center gap-2 font-bold text-sm text-rose-700">
                      <CloseCircleOutlined className="text-base" />
                      <span>Brand Rejection Reason & Feedback</span>
                    </div>
                    <p className="text-xs sm:text-sm text-rose-800 leading-relaxed font-medium bg-white/70 p-3 rounded-xl border border-rose-100">
                      "{selectedApp.rejectionReason}"
                    </p>
                    {selectedApp.rejectedAt && (
                      <span className="text-[10px] text-rose-500 font-semibold block pt-1">
                        Feedback received on{" "}
                        {formatDate(selectedApp.rejectedAt)}
                      </span>
                    )}
                  </div>
                )}

              {/* Pitch */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Your Pitch / Proposal
                </h4>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs sm:text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">
                  {selectedApp.pitch ||
                    selectedApp.message ||
                    "No pitch message provided."}
                </div>
              </div>

              {/* Proposed Deliverables */}
              {selectedApp.proposedDeliverables && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Proposed Deliverables
                  </h4>
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs sm:text-sm text-slate-800">
                    {selectedApp.proposedDeliverables}
                  </div>
                </div>
              )}

              {/* Proposed Price */}
              <div className="p-4 rounded-2xl bg-slate-900 text-white flex items-center justify-between">
                <div>
                  <span className="text-xs font-medium text-slate-400 block">
                    Proposed Payout / Ask
                  </span>
                  <span className="text-2xl font-black text-white">
                    ${Number(selectedApp.proposedPrice || 0).toLocaleString()}
                  </span>
                </div>

                <div className="text-right text-xs text-slate-400">
                  <span>
                    Applied on{" "}
                    {formatDate(selectedApp.appliedAt || selectedApp.createdAt)}
                  </span>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            {selectedApp.status === "pending" && (
              <div className="p-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/50">
                <button
                  onClick={() => setWithdrawModalApp(selectedApp)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 border border-rose-200 transition-colors cursor-pointer"
                >
                  Withdraw Application
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Confirmation Modal for Withdraw */}
      {withdrawModalApp && (
        <div className="fixed inset-0 z-60 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center text-xl">
              <WarningOutlined />
            </div>
            <h3 className="text-lg font-bold text-slate-900">
              Withdraw Application?
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Are you sure you want to withdraw your pitch for{" "}
              <span className="font-semibold text-slate-800">
                {withdrawModalApp.campaign?.name || "this campaign"}
              </span>
              ? The brand will no longer consider this submission.
            </p>
            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                onClick={() => setWithdrawModalApp(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() =>
                  handleWithdrawApplication(
                    withdrawModalApp._id || withdrawModalApp.id,
                  )
                }
                disabled={withdrawingId !== null}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
              >
                {withdrawingId ? "Withdrawing..." : "Confirm Withdrawal"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Applications;
