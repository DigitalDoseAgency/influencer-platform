import React, { useState, useEffect, useMemo } from "react";
import { Link, useSearchParams } from "react-router";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import useAuthStore from "@stores/authStore";
import { Tooltip, message, Popconfirm, Badge } from "antd";
import {
  FileTextOutlined,
  CheckCircleFilled,
  ClockCircleOutlined,
  StarOutlined,
  CloseOutlined,
  CheckOutlined,
  SearchOutlined,
  FilterOutlined,
  DollarOutlined,
  UserOutlined,
  LinkOutlined,
  EyeOutlined,
  ArrowRightOutlined,
  ThunderboltOutlined,
  AppstoreOutlined,
  BarsOutlined,
  RocketOutlined,
  UsergroupAddOutlined,
  SafetyCertificateOutlined,
  GlobalOutlined,
  FireOutlined,
  MessageOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  HourglassOutlined,
  StarFilled,
} from "@ant-design/icons";

// Official platform vector SVGs
const PLATFORM_ICONS = {
  Instagram: (
    <svg
      className="w-3.5 h-3.5 text-pink-600 shrink-0"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  ),
  YouTube: (
    <svg
      className="w-3.5 h-3.5 text-red-600 shrink-0"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  ),
  LinkedIn: (
    <svg
      className="w-3.5 h-3.5 text-blue-700 shrink-0"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
    </svg>
  ),
  Facebook: (
    <svg
      className="w-3.5 h-3.5 text-blue-600 shrink-0"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  ),
};

const getPlatformIcon = (platform = "") => {
  const p = platform.trim();
  for (const [key, icon] of Object.entries(PLATFORM_ICONS)) {
    if (key.toLowerCase() === p.toLowerCase()) return icon;
  }
  return <span className="text-xs">🌐</span>;
};

const CampaignApplications = () => {
  const { user } = useAuthStore();
  const [searchParams] = useSearchParams();
  const initialCampaignId = searchParams.get("campaignId") || "all";

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters & Search
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedCampaignId, setSelectedCampaignId] =
    useState(initialCampaignId);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [viewMode, setViewMode] = useState("list"); // "list" or "grid"

  // Selected application for detail modal
  const [selectedApp, setSelectedApp] = useState(null);
  const [updatingStatusId, setUpdatingStatusId] = useState(null);

  // Reject Modal State
  const [rejectModalApp, setRejectModalApp] = useState(null);
  const [rejectionReasonInput, setRejectionReasonInput] = useState("");

  const REJECTION_PRESETS = [
    "Proposed fee / rate quote is above our campaign budget",
    "Audience demographic / niche does not match campaign goals",
    "Content style does not align with our brand aesthetic",
    "Campaign creator slots for this brief are already full",
    "Engagement rate or past metrics do not meet current criteria",
  ];

  // Fetch all applications
  const fetchApplications = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await axios.get(API_PATHS.CAMPAIGN.BRAND_APPLICATIONS, {
        withCredentials: true,
      });

      if (response.data?.success) {
        setApplications(response.data.data || []);
      } else {
        setError(response.data?.message || "Failed to load proposals.");
      }
    } catch (err) {
      console.error("Error fetching brand applications:", err);
      setError(
        err.response?.data?.message ||
          "Could not fetch applications. Please check your connection.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  // Update URL campaign filter sync if changed
  useEffect(() => {
    if (initialCampaignId && initialCampaignId !== "all") {
      setSelectedCampaignId(initialCampaignId);
    }
  }, [initialCampaignId]);

  // Update application status
  const handleUpdateStatus = async (
    applicationId,
    newStatus,
    e,
    reason = "",
  ) => {
    if (e) e.stopPropagation();

    setUpdatingStatusId(applicationId);
    try {
      const payload = { status: newStatus };
      if (newStatus === "rejected" && reason) {
        payload.rejectionReason = reason;
      }

      const response = await axios.patch(
        API_PATHS.CAMPAIGN.UPDATE_APPLICATION_STATUS(applicationId),
        payload,
        { withCredentials: true },
      );

      if (response.data?.success) {
        setApplications((prev) =>
          prev.map((app) =>
            (app._id || app.id) === applicationId
              ? {
                  ...app,
                  status: newStatus,
                  rejectionReason: newStatus === "rejected" ? reason : "",
                  rejectedAt:
                    newStatus === "rejected" ? new Date().toISOString() : null,
                }
              : app,
          ),
        );

        if (
          selectedApp &&
          (selectedApp._id || selectedApp.id) === applicationId
        ) {
          setSelectedApp((prev) => ({
            ...prev,
            status: newStatus,
            rejectionReason: newStatus === "rejected" ? reason : "",
            rejectedAt:
              newStatus === "rejected" ? new Date().toISOString() : null,
          }));
        }

        if (newStatus === "accepted") {
          message.success(
            "Deal Accepted! A collaboration agreement has been initiated.",
          );
        } else if (newStatus === "shortlisted") {
          message.info("Creator added to shortlisted candidates.");
        } else if (newStatus === "rejected") {
          message.warning("Proposal rejected and feedback provided.");
          setRejectModalApp(null);
          setRejectionReasonInput("");
        } else {
          message.success(`Status updated to ${newStatus}`);
        }
      }
    } catch (err) {
      console.error("Error updating application status:", err);
      message.error(
        err.response?.data?.message ||
          `Failed to update application status to ${newStatus}.`,
      );
    } finally {
      setUpdatingStatusId(null);
    }
  };

  // Distinct campaigns for filter dropdown
  const distinctCampaigns = useMemo(() => {
    const map = new Map();
    applications.forEach((app) => {
      const camp = app.campaign || app.campaignId;
      if (camp && (camp._id || camp.id)) {
        map.set(
          camp._id || camp.id,
          camp.name || camp.title || "Untitled Campaign",
        );
      }
    });
    return Array.from(map.entries()).map(([id, title]) => ({ id, title }));
  }, [applications]);

  // Summary statistics counters
  const stats = useMemo(() => {
    return {
      total: applications.length,
      pending: applications.filter((a) => (a.status || "pending") === "pending")
        .length,
      shortlisted: applications.filter((a) => a.status === "shortlisted")
        .length,
      accepted: applications.filter((a) => a.status === "accepted").length,
      rejected: applications.filter((a) => a.status === "rejected").length,
    };
  }, [applications]);

  // Filtered & Sorted applications
  const filteredApplications = useMemo(() => {
    return applications
      .filter((app) => {
        // Status filter
        const matchesStatus =
          statusFilter === "all" ||
          (app.status || "pending").toLowerCase() ===
            statusFilter.toLowerCase();

        // Campaign filter
        const camp = app.campaign || app.campaignId;
        const campId = camp?._id || camp?.id || app.campaignId;
        const matchesCampaign =
          selectedCampaignId === "all" || campId === selectedCampaignId;

        // Search text
        const search = searchTerm.toLowerCase();
        const influencerName = app.influencerId?.name || "";
        const influencerEmail = app.influencerId?.email || "";
        const campaignTitle = camp?.name || camp?.title || "";
        const pitchText = app.pitch || app.message || "";
        const deliverables = app.proposedDeliverables || "";

        const matchesSearch =
          !searchTerm ||
          influencerName.toLowerCase().includes(search) ||
          influencerEmail.toLowerCase().includes(search) ||
          campaignTitle.toLowerCase().includes(search) ||
          pitchText.toLowerCase().includes(search) ||
          deliverables.toLowerCase().includes(search);

        return matchesStatus && matchesCampaign && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === "price_high") {
          return (
            (Number(b.proposedPrice) || 0) - (Number(a.proposedPrice) || 0)
          );
        }
        if (sortBy === "price_low") {
          return (
            (Number(a.proposedPrice) || 0) - (Number(b.proposedPrice) || 0)
          );
        }
        // Default: newest appliedAt
        return (
          new Date(b.appliedAt || b.createdAt || 0) -
          new Date(a.appliedAt || a.createdAt || 0)
        );
      });
  }, [applications, statusFilter, selectedCampaignId, searchTerm, sortBy]);

  // Status Badge Component
  const renderStatusBadge = (status = "pending") => {
    const s = status.toLowerCase();
    switch (s) {
      case "accepted":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
            <CheckCircleFilled className="text-emerald-500 text-xs" />
            <span>Accepted Deal</span>
          </span>
        );
      case "shortlisted":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full">
            <StarFilled className="text-blue-500 text-xs" />
            <span>Shortlisted</span>
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-0.5 rounded-full">
            <CloseCircleOutlined className="text-rose-500 text-xs" />
            <span>Rejected</span>
          </span>
        );
      case "pending":
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
            <HourglassOutlined className="text-amber-500 text-xs animate-spin-slow" />
            <span>Pending Review</span>
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/70 pb-20 font-sans text-slate-900">
      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Brand Spotlight Hero Header Banner (Light SaaS Theme) */}
        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 shadow-xs relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-full bg-gradient-to-l from-red-50/70 via-rose-50/40 to-transparent pointer-events-none" />
          <div className="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-red-600 via-rose-600 to-red-500" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            {/* Left: Section Header */}
            <div className="flex items-start sm:items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-red-600 via-rose-600 to-red-500 text-white font-black text-xl flex items-center justify-center shadow-md shadow-red-600/20 ring-4 ring-rose-50 shrink-0">
                <UsergroupAddOutlined />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-950">
                    Creator Proposals & Applications
                  </h1>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200/80 px-2.5 py-0.5 rounded-full">
                    <FireOutlined className="text-rose-600" />
                    {applications.length} Submissions
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 font-normal">
                  Review creator pitches, examine deliverable quotes, and
                  confirm influencer partnerships
                </p>
              </div>
            </div>

            {/* Right: Quick Navigation */}
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/brand/my-campaigns"
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-700 hover:text-slate-950 bg-slate-100/80 hover:bg-slate-200/70 border border-slate-200/90 transition-all flex items-center gap-2 shadow-2xs"
              >
                <FileTextOutlined className="text-slate-600" />
                <span>My Active Campaigns</span>
              </Link>
              <Link
                to="/brand/collaborations"
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 shadow-md shadow-red-600/25 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2"
              >
                <ThunderboltOutlined className="text-xs" />
                <span>Active Collaborations</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Dynamic Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Total Received */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md transition-all flex items-center justify-between group">
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Total Proposals
              </span>
              <span className="text-2xl sm:text-3xl font-black text-slate-950 mt-1 block">
                {stats.total}
              </span>
              <span className="text-[11px] text-slate-500 font-medium">
                Submitted by Creators
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-rose-50 group-hover:bg-red-600 text-red-600 group-hover:text-white flex items-center justify-center font-bold text-lg transition-colors shadow-2xs">
              <FileTextOutlined />
            </div>
          </div>

          {/* Card 2: Pending Review */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md transition-all flex items-center justify-between group">
            <div>
              <span className="text-[11px] font-bold text-amber-600 uppercase tracking-wider block">
                Pending Review
              </span>
              <span className="text-2xl sm:text-3xl font-black text-amber-700 mt-1 block">
                {stats.pending}
              </span>
              <span className="text-[11px] text-slate-500 font-medium flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                Awaiting Decisions
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-amber-50 group-hover:bg-amber-600 text-amber-600 group-hover:text-white flex items-center justify-center font-bold text-lg transition-colors shadow-2xs">
              <HourglassOutlined />
            </div>
          </div>

          {/* Card 3: Shortlisted */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md transition-all flex items-center justify-between group">
            <div>
              <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider block">
                Shortlisted
              </span>
              <span className="text-2xl sm:text-3xl font-black text-blue-700 mt-1 block">
                {stats.shortlisted}
              </span>
              <span className="text-[11px] text-slate-400 font-medium">
                Top Contender Creators
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-blue-50 group-hover:bg-blue-600 text-blue-600 group-hover:text-white flex items-center justify-center font-bold text-lg transition-colors shadow-2xs">
              <StarFilled />
            </div>
          </div>

          {/* Card 4: Accepted Deals */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md transition-all flex items-center justify-between group">
            <div>
              <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider block">
                Accepted Deals
              </span>
              <span className="text-2xl sm:text-3xl font-black text-emerald-700 mt-1 block">
                {stats.accepted}
              </span>
              <span className="text-[11px] text-slate-500 font-medium">
                Active Partnerships
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 group-hover:bg-emerald-600 text-emerald-600 group-hover:text-white flex items-center justify-center font-bold text-lg transition-colors shadow-2xs">
              <CheckCircleFilled />
            </div>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            {/* Status Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: "all", label: `All (${applications.length})` },
                { id: "pending", label: `Pending (${stats.pending})` },
                {
                  id: "shortlisted",
                  label: `Shortlisted (${stats.shortlisted})`,
                },
                { id: "accepted", label: `Accepted (${stats.accepted})` },
                { id: "rejected", label: `Rejected (${stats.rejected})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    statusFilter === tab.id
                      ? "bg-slate-900 text-white shadow-xs"
                      : "bg-slate-100/90 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Controls: Campaign Select, Sort, Search, Layout Switcher */}
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Campaign Filter Select */}
              {distinctCampaigns.length > 0 && (
                <select
                  value={selectedCampaignId}
                  onChange={(e) => setSelectedCampaignId(e.target.value)}
                  className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 shadow-2xs cursor-pointer max-w-[190px] truncate"
                >
                  <option value="all">All Campaigns</option>
                  {distinctCampaigns.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              )}

              {/* Sort Order */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 shadow-2xs cursor-pointer"
              >
                <option value="newest">Newest First</option>
                <option value="price_high">Fee: High to Low</option>
                <option value="price_low">Fee: Low to High</option>
              </select>

              {/* Search Box */}
              <div className="relative flex-1 sm:w-64">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <SearchOutlined className="text-xs" />
                </span>
                <input
                  type="text"
                  placeholder="Search creator, pitch, campaign..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-8 pr-8 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all shadow-2xs"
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

              {/* View Grid/List toggle */}
              <div className="inline-flex rounded-xl border border-slate-200 p-0.5 bg-slate-100/90 shrink-0">
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                    viewMode === "list"
                      ? "bg-white text-slate-900 shadow-2xs"
                      : "text-slate-400 hover:text-slate-700"
                  }`}
                  title="List View"
                >
                  <BarsOutlined />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                    viewMode === "grid"
                      ? "bg-white text-slate-900 shadow-2xs"
                      : "text-slate-400 hover:text-slate-700"
                  }`}
                  title="Grid View"
                >
                  <AppstoreOutlined />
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
              onClick={fetchApplications}
              className="px-3 py-1 bg-red-600 text-white text-xs font-bold rounded-lg hover:bg-red-700"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs animate-pulse flex flex-col lg:flex-row lg:items-center justify-between gap-6"
              >
                <div className="flex items-center gap-4 flex-1">
                  <div className="w-14 h-14 bg-slate-200 rounded-2xl shrink-0" />
                  <div className="space-y-2 flex-1">
                    <div className="h-4 bg-slate-200 rounded w-48" />
                    <div className="h-3 bg-slate-100 rounded w-72" />
                    <div className="h-10 bg-slate-50 rounded-xl w-full" />
                  </div>
                </div>
                <div className="h-10 bg-slate-200 rounded-xl w-48" />
              </div>
            ))}
          </div>
        ) : filteredApplications.length === 0 ? (
          /* Empty State */
          <div className="bg-white border border-slate-200/90 rounded-3xl p-12 text-center shadow-xs">
            <div className="w-16 h-16 bg-rose-50 text-red-600 rounded-2xl flex items-center justify-center mx-auto mb-4 text-2xl shadow-xs">
              <UsergroupAddOutlined />
            </div>
            <h3 className="text-lg font-black text-slate-900 mb-1">
              {searchTerm ||
              statusFilter !== "all" ||
              selectedCampaignId !== "all"
                ? "No matching proposals found"
                : "No applications received yet"}
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto mb-6 leading-relaxed">
              {searchTerm ||
              statusFilter !== "all" ||
              selectedCampaignId !== "all"
                ? "Try clearing filters or search queries to view all submitted creator proposals."
                : "Creators will submit pitches once your campaigns are live in the marketplace."}
            </p>
            {searchTerm ||
            statusFilter !== "all" ||
            selectedCampaignId !== "all" ? (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setStatusFilter("all");
                  setSelectedCampaignId("all");
                }}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
              >
                Clear Filters
              </button>
            ) : (
              <Link
                to="/brand/create-campaign"
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-red-600 to-rose-600 text-white font-bold text-xs rounded-xl shadow-md shadow-red-600/30 hover:scale-[1.02] transition-all"
              >
                <RocketOutlined className="text-xs" />
                <span>Publish a Marketplace Brief</span>
              </Link>
            )}
          </div>
        ) : viewMode === "list" ? (
          /* List View */
          <div className="space-y-4">
            {filteredApplications.map((app) => {
              const appId = app._id || app.id;
              const influencer = app.influencerId || {};
              const influencerName = influencer.name || "Influencer Creator";
              const influencerAvatar = influencer.profileImage;
              const camp = app.campaign || app.campaignId;
              const campaignTitle =
                camp?.name || camp?.title || "Campaign Brief";
              const isUpdating = updatingStatusId === appId;
              const quote = Number(app.proposedPrice) || 0;
              const campaignMaxBudget =
                Number(camp?.budget?.max) || Number(camp?.budget?.min) || 0;

              return (
                <div
                  key={appId}
                  onClick={() => setSelectedApp(app)}
                  className="bg-white border border-slate-200/90 hover:border-slate-300 rounded-2xl p-5 sm:p-6 shadow-xs hover:shadow-lg transition-all duration-200 cursor-pointer flex flex-col lg:flex-row lg:items-center justify-between gap-6 group relative overflow-hidden"
                >
                  {/* Left Edge Accent on status */}
                  <div
                    className={`absolute left-0 top-0 bottom-0 w-1.5 ${
                      app.status === "accepted"
                        ? "bg-emerald-500"
                        : app.status === "shortlisted"
                          ? "bg-blue-500"
                          : app.status === "rejected"
                            ? "bg-rose-500"
                            : "bg-amber-400"
                    }`}
                  />

                  {/* Left: Influencer Info & Pitch Content */}
                  <div className="flex items-start gap-4 min-w-0 flex-1 pl-1">
                    {influencerAvatar ? (
                      <img
                        src={influencerAvatar}
                        alt={influencerName}
                        className="w-13 h-13 rounded-2xl object-cover border border-slate-200 shadow-2xs shrink-0"
                      />
                    ) : (
                      <div className="w-13 h-13 rounded-2xl bg-gradient-to-tr from-slate-900 to-slate-800 text-white font-black text-base flex items-center justify-center shrink-0 shadow-2xs">
                        {influencerName.substring(0, 2).toUpperCase()}
                      </div>
                    )}

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-extrabold text-slate-950 text-base group-hover:text-red-600 transition-colors">
                          {influencerName}
                        </h3>
                        {renderStatusBadge(app.status)}
                      </div>

                      {/* Campaign Applied To */}
                      <div className="text-xs text-slate-500 flex items-center gap-1.5 truncate">
                        <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">
                          Campaign Name:
                        </span>
                        <span className="font-bold text-slate-800 truncate">
                          {campaignTitle}
                        </span>
                        {camp?.category && (
                          <span className="text-[10px] px-2 py-0.5 rounded bg-rose-50 text-rose-700 font-semibold border border-rose-200/60 shrink-0">
                            {camp.category}
                          </span>
                        )}
                      </div>

                      {/* Pitch Snippet Speech Bubble */}
                      <div className="bg-slate-50/90 border border-slate-200/80 rounded-xl p-3 text-xs text-slate-700 leading-relaxed relative">
                        <p className="line-clamp-2 italic font-normal">
                          "
                          {app.pitch ||
                            app.message ||
                            "No pitch text submitted."}
                          "
                        </p>
                      </div>

                      {/* Rejection Reason note if rejected */}
                      {app.status === "rejected" && app.rejectionReason && (
                        <div className="px-3 py-2 rounded-xl bg-rose-50/90 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
                          <CloseCircleOutlined className="text-rose-600 mt-0.5 shrink-0" />
                          <div>
                            <span className="font-bold">Rejection Reason:</span>{" "}
                            <span>{app.rejectionReason}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Middle: Proposed Fee & Date Badges */}
                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0 border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-100">
                    {/* Proposed Fee Card */}
                    <div className="bg-emerald-50/80 border border-emerald-200/90 rounded-2xl px-4 py-2.5 text-center min-w-[130px] flex-1 sm:flex-none shadow-2xs">
                      <span className="text-[10px] uppercase font-bold text-emerald-800 tracking-wider block">
                        Proposed Fee
                      </span>
                      <span className="text-base font-black text-emerald-700 block leading-snug">
                        {quote > 0
                          ? `$${quote.toLocaleString()}`
                          : "Negotiable"}
                      </span>
                      {campaignMaxBudget > 0 && quote > 0 && (
                        <span
                          className={`text-[10px] font-bold inline-block mt-0.5 px-1.5 py-0.5 rounded ${
                            quote <= campaignMaxBudget
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {quote <= campaignMaxBudget
                            ? "✓ In Budget"
                            : "⚠️ Above Budget"}
                        </span>
                      )}
                    </div>

                    {/* Submitted Date Card */}
                    <div className="bg-slate-50 border border-slate-200/80 rounded-2xl px-3.5 py-2.5 text-center min-w-[115px] flex-1 sm:flex-none shadow-2xs">
                      <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                        Submitted
                      </span>
                      <span className="text-xs font-bold text-slate-700 block mt-0.5 whitespace-nowrap">
                        {app.appliedAt || app.createdAt
                          ? new Date(
                              app.appliedAt || app.createdAt,
                            ).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })
                          : "Recently"}
                      </span>
                    </div>
                  </div>

                  {/* Right: Quick Action Hub */}
                  <div
                    className="flex flex-wrap items-center gap-2 shrink-0 self-end lg:self-center pt-2 lg:pt-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {(app.status || "pending") === "pending" && (
                      <>
                        <button
                          type="button"
                          onClick={(e) =>
                            handleUpdateStatus(appId, "shortlisted", e)
                          }
                          disabled={isUpdating}
                          className="px-3.5 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs rounded-xl border border-blue-200 transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                        >
                          <StarOutlined />
                          <span>Shortlist</span>
                        </button>

                        <Popconfirm
                          title="Accept Proposal & Partner?"
                          description={`Accept deal with ${influencerName} for ${quote > 0 ? `$${quote}` : "Negotiable"}?`}
                          onConfirm={(e) =>
                            handleUpdateStatus(appId, "accepted", e)
                          }
                          okText="Yes, Accept Deal"
                          cancelText="Cancel"
                          okButtonProps={{ className: "bg-emerald-600" }}
                        >
                          <button
                            type="button"
                            disabled={isUpdating}
                            className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-600/25 transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                          >
                            <CheckOutlined />
                            <span>Accept Deal</span>
                          </button>
                        </Popconfirm>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setRejectionReasonInput("");
                            setRejectModalApp(app);
                          }}
                          disabled={isUpdating}
                          className="px-3 py-2 bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-600 text-xs font-bold rounded-xl transition-all cursor-pointer disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </>
                    )}

                    {app.status === "shortlisted" && (
                      <>
                        <Popconfirm
                          title="Accept Proposal & Partner?"
                          description={`Confirm partnership with ${influencerName}?`}
                          onConfirm={(e) =>
                            handleUpdateStatus(appId, "accepted", e)
                          }
                          okText="Accept Deal"
                          cancelText="Cancel"
                        >
                          <button
                            type="button"
                            disabled={isUpdating}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-600/25 transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                          >
                            <CheckOutlined />
                            <span>Accept Deal</span>
                          </button>
                        </Popconfirm>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setRejectionReasonInput("");
                            setRejectModalApp(app);
                          }}
                          disabled={isUpdating}
                          className="px-3 py-2 bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-600 text-xs font-bold rounded-xl transition-all cursor-pointer disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </>
                    )}

                    {app.status === "accepted" && (
                      <Link
                        to="/brand/collaborations"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 px-3.5 py-2 rounded-xl transition-colors shadow-2xs"
                      >
                        <ThunderboltOutlined />
                        <span>Manage Collaboration</span>
                      </Link>
                    )}

                    {app.status === "rejected" && (
                      <button
                        type="button"
                        onClick={(e) =>
                          handleUpdateStatus(appId, "shortlisted", e)
                        }
                        disabled={isUpdating}
                        className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
                      >
                        Re-evaluate
                      </button>
                    )}

                    {/* View Details Button */}
                    <button
                      type="button"
                      onClick={() => setSelectedApp(app)}
                      className="p-2 rounded-xl text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
                      title="Inspect Full Proposal"
                    >
                      <EyeOutlined className="text-base" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Grid View */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredApplications.map((app) => {
              const appId = app._id || app.id;
              const influencer = app.influencerId || {};
              const influencerName = influencer.name || "Influencer Creator";
              const influencerAvatar = influencer.profileImage;
              const camp = app.campaign || app.campaignId;
              const campaignTitle =
                camp?.name || camp?.title || "Campaign Brief";
              const isUpdating = updatingStatusId === appId;
              const quote = Number(app.proposedPrice) || 0;

              return (
                <div
                  key={appId}
                  onClick={() => setSelectedApp(app)}
                  className="bg-white border border-slate-200/90 hover:border-slate-300 rounded-2xl p-6 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between cursor-pointer group relative overflow-hidden"
                >
                  <div className="space-y-4">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {influencerAvatar ? (
                          <img
                            src={influencerAvatar}
                            alt={influencerName}
                            className="w-12 h-12 rounded-2xl object-cover border border-slate-200 shadow-2xs shrink-0"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-slate-900 to-slate-800 text-white font-black text-sm flex items-center justify-center shrink-0 shadow-2xs">
                            {influencerName.substring(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <h3 className="font-extrabold text-slate-950 text-sm group-hover:text-red-600 transition-colors truncate max-w-[150px]">
                            {influencerName}
                          </h3>
                        </div>
                      </div>
                      {renderStatusBadge(app.status)}
                    </div>

                    {/* Campaign Target */}
                    <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/80">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">
                        Campaign Name
                      </span>
                      <span className="font-bold text-slate-900 text-xs truncate block">
                        {campaignTitle}
                      </span>
                    </div>

                    {/* Pitch Snippet */}
                    <p className="text-xs text-slate-600 line-clamp-3 italic leading-relaxed">
                      "{app.pitch || app.message || "No pitch text provided."}"
                    </p>

                    {/* Rejection reason badge in grid view */}
                    {app.status === "rejected" && app.rejectionReason && (
                      <div className="p-2.5 rounded-xl bg-rose-50/90 border border-rose-200 text-[11px] text-rose-800 flex items-start gap-1.5">
                        <CloseCircleOutlined className="text-rose-600 mt-0.5 shrink-0 text-xs" />
                        <div className="line-clamp-2">
                          <span className="font-bold">Reason:</span>{" "}
                          {app.rejectionReason}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Card Bottom: Fee & Actions */}
                  <div className="pt-4 mt-4 border-t border-slate-100 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">
                          Fee Quote
                        </span>
                        <span className="text-lg font-black text-emerald-600">
                          {quote > 0 ? `$${quote}` : "Negotiable"}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">
                          Applied
                        </span>
                        <span className="text-xs font-semibold text-slate-600">
                          {app.appliedAt || app.createdAt
                            ? new Date(
                                app.appliedAt || app.createdAt,
                              ).toLocaleDateString()
                            : "Recent"}
                        </span>
                      </div>
                    </div>

                    {/* Buttons */}
                    <div
                      className="flex items-center gap-2 pt-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {(app.status || "pending") === "pending" && (
                        <>
                          <button
                            type="button"
                            onClick={(e) =>
                              handleUpdateStatus(appId, "shortlisted", e)
                            }
                            disabled={isUpdating}
                            className="flex-1 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                          >
                            Shortlist
                          </button>
                          <button
                            type="button"
                            onClick={(e) =>
                              handleUpdateStatus(appId, "accepted", e)
                            }
                            disabled={isUpdating}
                            className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setRejectionReasonInput("");
                              setRejectModalApp(app);
                            }}
                            disabled={isUpdating}
                            className="py-2 px-3 bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-600 font-bold text-xs rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {app.status === "accepted" && (
                        <Link
                          to="/brand/collaborations"
                          className="w-full py-2 bg-emerald-50 text-emerald-700 border border-emerald-200 text-center font-bold text-xs rounded-xl block"
                        >
                          View Deal
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ===================== FULL PROPOSAL INSPECTION MODAL ===================== */}
      {selectedApp && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 animate-scale-in overflow-hidden">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex items-start justify-between gap-4 bg-slate-50/50">
              <div className="flex items-center gap-4">
                {selectedApp.influencerId?.profileImage ? (
                  <img
                    src={selectedApp.influencerId.profileImage}
                    alt={selectedApp.influencerId.name}
                    className="w-14 h-14 rounded-2xl object-cover border border-slate-200 shadow-2xs"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-slate-900 to-slate-800 text-white font-black text-lg flex items-center justify-center shadow-2xs">
                    {(selectedApp.influencerId?.name || "CR")
                      .substring(0, 2)
                      .toUpperCase()}
                  </div>
                )}

                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg sm:text-xl font-extrabold text-slate-950 tracking-tight">
                      {selectedApp.influencerId?.name || "Creator Applicant"}
                    </h2>
                    {renderStatusBadge(selectedApp.status)}
                  </div>
                  <p className="text-xs text-slate-500 font-medium">
                    {selectedApp.influencerId?.email ||
                      "Verified Creator Profile"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center text-sm font-bold transition-colors cursor-pointer"
              >
                <CloseOutlined />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-6 overflow-y-auto space-y-5 text-xs text-slate-700">
              {/* Campaign Overview Banner */}
              <div className="p-4 bg-rose-50/70 rounded-2xl border border-rose-200/80 flex items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 block">
                    Campaign Name
                  </span>
                  <span className="font-extrabold text-slate-950 text-sm">
                    {selectedApp.campaign?.name ||
                      selectedApp.campaign?.title ||
                      "Campaign"}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                    Brief Budget Range
                  </span>
                  <span className="font-black text-emerald-700 text-sm">
                    ${selectedApp.campaign?.budget?.min || 0} - $
                    {selectedApp.campaign?.budget?.max ||
                      selectedApp.campaign?.budget?.min ||
                      0}
                  </span>
                </div>
              </div>

              {/* Pitch Message */}
              <div>
                <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] mb-1.5 flex items-center gap-1.5">
                  <MessageOutlined className="text-red-500" />
                  <span>Creator Pitch & Strategy</span>
                </h4>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 text-slate-800 leading-relaxed whitespace-pre-line text-xs font-normal">
                  {selectedApp.pitch ||
                    selectedApp.message ||
                    "No pitch message provided."}
                </div>
              </div>

              {/* Deliverables & Price Quote */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80">
                  <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px] block mb-1">
                    Proposed Deliverables
                  </span>
                  <span className="font-bold text-slate-900 text-xs">
                    {selectedApp.proposedDeliverables ||
                      "Standard campaign deliverable package"}
                  </span>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80">
                  <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px] block mb-1">
                    Creator Compensation Request
                  </span>
                  <span className="font-black text-emerald-600 text-base">
                    {Number(selectedApp.proposedPrice) > 0
                      ? `$${selectedApp.proposedPrice}`
                      : "Negotiable / Standard"}
                  </span>
                </div>
              </div>

              {/* Rejection Reason Notice if already rejected */}
              {selectedApp.status === "rejected" &&
                selectedApp.rejectionReason && (
                  <div className="p-4 bg-rose-50/90 rounded-2xl border border-rose-200 text-rose-900 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-rose-700">
                      <CloseCircleOutlined />
                      <span>Rejection Reason & Feedback</span>
                    </div>
                    <p className="text-xs text-rose-800 leading-relaxed font-medium">
                      {selectedApp.rejectionReason}
                    </p>
                  </div>
                )}
            </div>

            {/* Modal Action Controls Footer */}
            <div className="p-5 border-t border-slate-100 bg-slate-50/50 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {selectedApp.status !== "accepted" && (
                  <button
                    type="button"
                    onClick={() =>
                      handleUpdateStatus(
                        selectedApp._id || selectedApp.id,
                        "shortlisted",
                      )
                    }
                    className="px-4 py-2.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs rounded-xl border border-blue-200 transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <StarOutlined />
                    <span>Shortlist</span>
                  </button>
                )}
                {selectedApp.status !== "accepted" && (
                  <button
                    type="button"
                    onClick={() =>
                      handleUpdateStatus(
                        selectedApp._id || selectedApp.id,
                        "accepted",
                      )
                    }
                    className="px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-600/25 transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <CheckOutlined />
                    <span>Accept Deal & Contract</span>
                  </button>
                )}
                {selectedApp.status !== "rejected" && (
                  <button
                    type="button"
                    onClick={() => {
                      setRejectionReasonInput("");
                      setRejectModalApp(selectedApp);
                    }}
                    className="px-3.5 py-2.5 bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-600 font-bold text-xs rounded-xl transition-all cursor-pointer"
                  >
                    Reject Proposal
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================== REJECT REASON MODAL ===================== */}
      {rejectModalApp && (
        <div
          className="fixed inset-0 z-60 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setRejectModalApp(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center text-xl shadow-2xs shrink-0">
                  <CloseCircleOutlined />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-950">
                    Reject Proposal
                  </h3>
                  <p className="text-xs text-slate-500">
                    Provide a reason to help{" "}
                    <span className="font-semibold text-slate-800">
                      {rejectModalApp.influencerId?.name || "the creator"}
                    </span>{" "}
                    understand your feedback.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setRejectModalApp(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center text-xs font-bold transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Quick Reason Presets */}
            <div className="space-y-2">
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                Select Reason Preset
              </label>
              <div className="flex flex-wrap gap-1.5">
                {REJECTION_PRESETS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setRejectionReasonInput(preset)}
                    className={`text-[11px] px-2.5 py-1 rounded-lg border font-medium transition-all text-left cursor-pointer ${
                      rejectionReasonInput === preset
                        ? "bg-rose-50 border-rose-300 text-rose-800 font-bold shadow-2xs"
                        : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Reason Textarea */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                Feedback & Reason Note *
              </label>
              <textarea
                rows={3}
                value={rejectionReasonInput}
                onChange={(e) => setRejectionReasonInput(e.target.value)}
                placeholder="Explain why this proposal is not suitable (e.g. rate above budget, audience mismatch, slots full)..."
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all font-medium placeholder-slate-400 resize-none"
              />
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setRejectModalApp(null);
                  setRejectionReasonInput("");
                }}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() =>
                  handleUpdateStatus(
                    rejectModalApp._id || rejectModalApp.id,
                    "rejected",
                    null,
                    rejectionReasonInput.trim() ||
                      "Proposal did not match current campaign requirements.",
                  )
                }
                disabled={updatingStatusId !== null}
                className="px-5 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 active:scale-[0.99] rounded-xl shadow-xs transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
              >
                <CloseOutlined />
                <span>Confirm Rejection</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CampaignApplications;
