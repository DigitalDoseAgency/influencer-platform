import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import useAuthStore from "@stores/authStore";
import { Tooltip, message, Badge } from "antd";
import CompleteCollaborationModal from "@components/collaborations/CompleteCollaborationModal";
import SocialWall from "@components/SocialWall";
import {
  ThunderboltOutlined,
  CheckCircleFilled,
  CalendarOutlined,
  DollarOutlined,
  UsergroupAddOutlined,
  FileTextOutlined,
  SearchOutlined,
  ReloadOutlined,
  ArrowRightOutlined,
  AppstoreOutlined,
  BarsOutlined,
  ClockCircleOutlined,
  HourglassOutlined,
  StarOutlined,
  CheckOutlined,
  CloseOutlined,
  FireOutlined,
  SafetyCertificateOutlined,
  RocketOutlined,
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

const getPlatformIcon = (platform = "") => {
  const p = platform.trim();
  for (const [key, icon] of Object.entries(PLATFORM_ICONS)) {
    if (key.toLowerCase() === p.toLowerCase()) return icon;
  }
  return <span className="text-xs">🌐</span>;
};

// Date formatter
const formatDate = (dateString) => {
  if (!dateString) return "Open Schedule";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "Open Schedule";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const BrandCollaborations = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const [collaborations, setCollaborations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters & Controls
  const [statusFilter, setStatusFilter] = useState("active");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCampaignId, setSelectedCampaignId] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [viewMode, setViewMode] = useState("grid"); // "grid" or "list"

  // Completion modal state
  const [completingCollab, setCompletingCollab] = useState(null);
  const [isEditingPrice, setIsEditingPrice] = useState(false);

  // Fetch brand's collaborations
  const fetchCollaborations = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await axios.get(API_PATHS.COLLABORATION.MY_COLLABORATIONS, {
        withCredentials: true,
      });

      if (response.data?.success) {
        setCollaborations(response.data.data || []);
      } else {
        setError(response.data?.message || "Failed to load collaborations.");
      }
    } catch (err) {
      console.error("Error fetching brand collaborations:", err);
      setError(
        err.response?.data?.message ||
          "Could not load collaborations. Please check your connection."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCollaborations();
  }, []);

  // Check if collaboration timeline has expired
  const isExpired = (collab) => {
    if (!collab.endDate) return false;
    const end = new Date(collab.endDate);
    const now = new Date();
    return (
      end < now &&
      collab.status !== "completed" &&
      collab.status !== "cancelled" &&
      collab.status !== "rejected"
    );
  };

  // Distinct campaigns for filter dropdown
  const distinctCampaigns = useMemo(() => {
    const map = new Map();
    collaborations.forEach((c) => {
      const camp = c.campaignId || c.campaign;
      if (camp && (camp._id || camp.id)) {
        map.set(camp._id || camp.id, camp.name || camp.title || "Untitled Campaign");
      }
    });
    return Array.from(map.entries()).map(([id, title]) => ({ id, title }));
  }, [collaborations]);

  // Statistics counters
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

    collaborations.forEach((collab) => {
      counts.totalAgreedAmount += Number(collab.agreedAmount) || 0;
      const s = (collab.status || "active").toLowerCase();
      const expired = isExpired(collab);

      if (expired) {
        counts.expired++;
      }

      if (s === "active") {
        if (!expired) {
          counts.active++;
        }
      } else if (s === "cancelled" || s === "rejected") {
        counts.cancelled++;
      } else if (counts[s] !== undefined) {
        counts[s]++;
      }
    });

    return counts;
  }, [collaborations]);

  // Filtered & sorted collaborations
  const filteredCollaborations = useMemo(() => {
    return collaborations
      .filter((collab) => {
        const rawStatus = (collab.status || "active").toLowerCase();
        const expired = isExpired(collab);

        // Status tab filtering
        if (statusFilter === "active") {
          if (expired || rawStatus !== "active") return false;
        } else if (statusFilter === "expired") {
          if (!expired) return false;
        } else if (statusFilter === "cancelled") {
          if (rawStatus !== "cancelled" && rawStatus !== "rejected") return false;
        } else if (statusFilter !== "all") {
          if (rawStatus !== statusFilter) return false;
        }

        // Campaign selection filter
        if (selectedCampaignId !== "all") {
          const camp = collab.campaignId || collab.campaign;
          const campId = camp?._id || camp?.id || collab.campaignId;
          if (campId !== selectedCampaignId) return false;
        }

        // Search text
        if (searchTerm.trim()) {
          const query = searchTerm.toLowerCase().trim();
          const influencerName = (collab.influencerId?.name || "").toLowerCase();
          const campaignName = (collab.campaignId?.name || collab.campaign?.name || "").toLowerCase();
          const category = (collab.campaignId?.category || collab.campaign?.category || "").toLowerCase();

          return (
            influencerName.includes(query) ||
            campaignName.includes(query) ||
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
          return (Number(b.agreedAmount) || 0) - (Number(a.agreedAmount) || 0);
        }
        if (sortBy === "amount_low") {
          return (Number(a.agreedAmount) || 0) - (Number(b.agreedAmount) || 0);
        }
        if (sortBy === "deadline") {
          return new Date(a.endDate || 0) - new Date(b.endDate || 0);
        }
        return 0;
      });
  }, [collaborations, statusFilter, selectedCampaignId, searchTerm, sortBy]);

  // Aggregate all deliverable items across collaborations for the Social Wall
  const allDeliverables = useMemo(() => {
    const items = [];
    filteredCollaborations.forEach((c) => {
      const creatorName = c.influencerId?.name || "Creator";
      const campName = c.campaignId?.name || c.campaign?.name || "Campaign";

      // 1. From tasks array if populated
      if (Array.isArray(c.tasks) && c.tasks.length > 0) {
        c.tasks.forEach((t) => {
          const details = t.taskDetails || {};
          const submissions =
            Array.isArray(details.submissions) && details.submissions.length > 0
              ? details.submissions
              : Array.isArray(t.submissions) && t.submissions.length > 0
              ? t.submissions
              : [];

          if (submissions.length > 0) {
            submissions.forEach((s) => {
              if (s && s.url && typeof s.url === "string" && s.url.trim()) {
                items.push({
                  title: `${creatorName} — ${details.title || t.title || campName}`,
                  url: s.url.trim(),
                  link: s.url.trim(),
                  platform: s.platform || details.platform || t.platform || "Social Media",
                  description: details.description || t.description || `Deliverable for ${campName}`,
                  influencerName: creatorName,
                  status: t.status || details.status || c.status,
                });
              }
            });
          } else {
            const singleUrl = t.submissionUrl || details.submissionUrl || t.url || details.url;
            if (singleUrl && typeof singleUrl === "string" && singleUrl.trim()) {
              items.push({
                title: `${creatorName} — ${details.title || t.title || campName}`,
                url: singleUrl.trim(),
                link: singleUrl.trim(),
                platform: details.platform || t.platform || "Social Media",
                description: details.description || t.description || `Deliverable for ${campName}`,
                influencerName: creatorName,
                status: t.status || details.status || c.status,
              });
            }
          }
        });
      }

      // 2. Direct deliverables on collaboration object if any
      const directUrl = c.submissionUrl || c.workLink || c.deliverableUrl;
      if (directUrl && typeof directUrl === "string" && directUrl.trim()) {
        items.push({
          title: `${creatorName} — ${campName}`,
          url: directUrl.trim(),
          link: directUrl.trim(),
          platform: c.platform || "Social Media",
          description: `Deliverable submission for ${campName}`,
          influencerName: creatorName,
          status: c.status,
        });
      }
    });
    return items;
  }, [filteredCollaborations]);

  // Status Badge Component
  const renderStatusBadge = (collab) => {
    const expired = isExpired(collab);
    const rawStatus = (collab.status || "active").toLowerCase();

    if (expired) {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full shadow-2xs">
          <ClockCircleOutlined className="text-xs" />
          <span>Timeline Concluded</span>
        </span>
      );
    }

    switch (rawStatus) {
      case "submitted":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-purple-700 bg-purple-50 border border-purple-200 px-2.5 py-0.5 rounded-full shadow-2xs">
            <HourglassOutlined className="text-xs animate-pulse" />
            <span>Deliverables Submitted</span>
          </span>
        );
      case "approved":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full shadow-2xs">
            <CheckCircleFilled className="text-blue-500 text-xs" />
            <span>Approved by Brand</span>
          </span>
        );
      case "completed":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full shadow-2xs">
            <CheckCircleFilled className="text-emerald-500 text-xs" />
            <span>Completed & Paid</span>
          </span>
        );
      case "cancelled":
      case "rejected":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-0.5 rounded-full shadow-2xs">
            <CloseOutlined className="text-xs" />
            <span>Cancelled</span>
          </span>
        );
      case "active":
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Active Contract</span>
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
            {/* Left: Brand Identity Info */}
            <div className="flex items-start sm:items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-red-600 via-rose-600 to-red-500 text-white font-black text-xl flex items-center justify-center shadow-md shadow-red-600/20 ring-4 ring-rose-50 shrink-0">
                <ThunderboltOutlined />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-950">
                    Active Collaborations & Contracts
                  </h1>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    {stats.active} Active Partnerships
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 font-normal">
                  Monitor creator deliverable tasks, review proof submissions, and manage contract payouts
                </p>
              </div>
            </div>

            {/* Right: Quick Action Controls */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={fetchCollaborations}
                disabled={loading}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-700 hover:text-slate-950 bg-slate-100/80 hover:bg-slate-200/70 border border-slate-200/90 transition-all flex items-center gap-2 shadow-2xs cursor-pointer disabled:opacity-50"
              >
                <ReloadOutlined className={loading ? "animate-spin" : ""} />
                <span>Refresh</span>
              </button>
              <Link
                to="/brand/applications"
                className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 shadow-md shadow-red-600/25 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2"
              >
                <UsergroupAddOutlined className="text-xs" />
                <span>Review Applications</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Dynamic Metric KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {/* Card 1: Active Deals */}
          <div
            onClick={() => setStatusFilter("active")}
            className={`bg-white p-4 rounded-2xl border transition-all cursor-pointer shadow-xs group ${
              statusFilter === "active"
                ? "border-emerald-500 ring-2 ring-emerald-500/15"
                : "border-slate-200/90 hover:border-emerald-300"
            }`}
          >
            <div className="flex items-center justify-between text-xs font-bold text-emerald-700">
              <span>Active Deals</span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <p className="text-2xl font-black text-emerald-800 mt-2">{stats.active}</p>
            <p className="text-[10px] text-slate-400 font-medium mt-0.5">Creators working</p>
          </div>

          {/* Card 2: All Deals */}
          <div
            onClick={() => setStatusFilter("all")}
            className={`bg-white p-4 rounded-2xl border transition-all cursor-pointer shadow-xs group ${
              statusFilter === "all"
                ? "border-slate-800 ring-2 ring-slate-800/10"
                : "border-slate-200/90 hover:border-slate-300"
            }`}
          >
            <div className="flex items-center justify-between text-xs font-bold text-slate-500">
              <span>Total Deals</span>
              <FileTextOutlined className="text-slate-400" />
            </div>
            <p className="text-2xl font-black text-slate-900 mt-2">{stats.all}</p>
            <p className="text-[10px] text-slate-400 font-medium mt-0.5">All partnered</p>
          </div>

          {/* Card 3: Submitted */}
          <div
            onClick={() => setStatusFilter("submitted")}
            className={`bg-white p-4 rounded-2xl border transition-all cursor-pointer shadow-xs group ${
              statusFilter === "submitted"
                ? "border-purple-500 ring-2 ring-purple-500/15"
                : "border-slate-200/90 hover:border-purple-300"
            }`}
          >
            <div className="flex items-center justify-between text-xs font-bold text-purple-700">
              <span>Review Proofs</span>
              <HourglassOutlined className="text-purple-500" />
            </div>
            <p className="text-2xl font-black text-purple-800 mt-2">{stats.submitted}</p>
            <p className="text-[10px] text-purple-600/70 font-medium mt-0.5">Needs checking</p>
          </div>

          {/* Card 4: Completed */}
          <div
            onClick={() => setStatusFilter("completed")}
            className={`bg-white p-4 rounded-2xl border transition-all cursor-pointer shadow-xs group ${
              statusFilter === "completed"
                ? "border-teal-500 ring-2 ring-teal-500/15"
                : "border-slate-200/90 hover:border-teal-300"
            }`}
          >
            <div className="flex items-center justify-between text-xs font-bold text-teal-700">
              <span>Completed</span>
              <CheckCircleFilled className="text-teal-500" />
            </div>
            <p className="text-2xl font-black text-teal-800 mt-2">{stats.completed}</p>
            <p className="text-[10px] text-slate-400 font-medium mt-0.5">Executed deals</p>
          </div>

          {/* Card 5: Expired */}
          <div
            onClick={() => setStatusFilter("expired")}
            className={`bg-white p-4 rounded-2xl border transition-all cursor-pointer shadow-xs group ${
              statusFilter === "expired"
                ? "border-amber-500 ring-2 ring-amber-500/15"
                : "border-slate-200/90 hover:border-amber-300"
            }`}
          >
            <div className="flex items-center justify-between text-xs font-bold text-amber-700">
              <span>Overdue</span>
              <ClockCircleOutlined className="text-amber-500" />
            </div>
            <p className="text-2xl font-black text-amber-800 mt-2">{stats.expired}</p>
            <p className="text-[10px] text-slate-400 font-medium mt-0.5">Archived history</p>
          </div>

          {/* Card 6: Contracted Value */}
          <div className="bg-white border border-slate-200/90 p-4 rounded-2xl shadow-xs">
            <div className="flex items-center justify-between text-xs font-bold text-rose-600">
              <span>Committed Value</span>
              <DollarOutlined className="text-rose-500" />
            </div>
            <p className="text-2xl font-black text-slate-950 mt-2">
              ${stats.totalAgreedAmount.toLocaleString()}
            </p>
            <p className="text-[10px] text-slate-400 font-medium mt-0.5">Total payout escrow</p>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            {/* Status Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: "active", label: `Active (${stats.active})` },
                { id: "all", label: `All (${stats.all})` },
                { id: "submitted", label: `Submitted Proofs (${stats.submitted})` },
                { id: "approved", label: `Approved (${stats.approved})` },
                { id: "completed", label: `Completed (${stats.completed})` },
                { id: "expired", label: `Archived/Expired (${stats.expired})` },
                { id: "cancelled", label: `Cancelled (${stats.cancelled})` },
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

            {/* Search, Campaign Filter, Sort, Layout Switcher */}
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Campaign Filter Select */}
              {distinctCampaigns.length > 1 && (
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
                <option value="newest">Created: Newest First</option>
                <option value="oldest">Created: Oldest First</option>
                <option value="deadline">Deadline: Closest First</option>
                <option value="amount_high">Agreed Fee: High to Low</option>
                <option value="amount_low">Agreed Fee: Low to High</option>
              </select>

              {/* Search Box */}
              <div className="relative flex-1 sm:w-60">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <SearchOutlined className="text-xs" />
                </span>
                <input
                  type="text"
                  placeholder="Search creator, campaign..."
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

              {/* View Grid/List/SocialWall toggle */}
              <div className="inline-flex rounded-xl border border-slate-200 p-0.5 bg-slate-100/90 shrink-0">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={`p-1.5 px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1 ${
                    viewMode === "grid"
                      ? "bg-white text-slate-900 shadow-2xs"
                      : "text-slate-400 hover:text-slate-700"
                  }`}
                  title="Grid View"
                >
                  <AppstoreOutlined />
                  <span className="hidden sm:inline">Grid</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className={`p-1.5 px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1 ${
                    viewMode === "list"
                      ? "bg-white text-slate-900 shadow-2xs"
                      : "text-slate-400 hover:text-slate-700"
                  }`}
                  title="List View"
                >
                  <BarsOutlined />
                  <span className="hidden sm:inline">List</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("socialwall")}
                  className={`p-1.5 px-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    viewMode === "socialwall"
                      ? "bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-2xs"
                      : "text-rose-600 hover:text-rose-700"
                  }`}
                  title="Deliverables Social Wall"
                >
                  <FireOutlined />
                  <span>Social Wall</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Expired / Over Section Banner when viewing expired tab */}
        {statusFilter === "expired" && (
          <div className="bg-amber-50/90 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 text-amber-900 text-xs shadow-xs">
            <ClockCircleOutlined className="text-base text-amber-600 mt-0.5 shrink-0" />
            <div>
              <h4 className="font-bold text-amber-900 text-sm">
                Archived & Completed Timeline Deals
              </h4>
              <p className="mt-0.5 text-amber-800/90 leading-relaxed">
                These creator collaborations have exceeded their designated timeline milestones. All submission links, deliverables, and proof logs are preserved below.
              </p>
            </div>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-3 text-xs font-semibold">
              <span className="text-rose-600 font-bold text-sm">⚠️</span>
              <span>{error}</span>
            </div>
            <button
              onClick={fetchCollaborations}
              className="px-3 py-1 bg-red-600 text-white text-xs font-bold rounded-lg hover:bg-red-700 cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs animate-pulse space-y-4"
              >
                <div className="flex justify-between items-center">
                  <div className="h-5 w-24 bg-slate-200 rounded-full" />
                  <div className="h-5 w-20 bg-slate-200 rounded-full" />
                </div>
                <div className="h-5 w-3/4 bg-slate-200 rounded" />
                <div className="h-16 w-full bg-slate-100 rounded-xl" />
                <div className="pt-3 border-t border-slate-100 flex justify-between">
                  <div className="h-4 w-20 bg-slate-200 rounded" />
                  <div className="h-8 w-28 bg-slate-200 rounded-xl" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredCollaborations.length === 0 ? (
          /* Empty State */
          <div className="bg-white border border-slate-200/90 rounded-3xl p-12 text-center shadow-xs">
            <div className="w-16 h-16 bg-rose-50 text-red-600 rounded-2xl flex items-center justify-center mx-auto mb-4 text-2xl shadow-xs">
              <ThunderboltOutlined />
            </div>
            <h3 className="text-lg font-black text-slate-900 mb-1">
              {searchTerm || statusFilter !== "active"
                ? "No matching collaborations found"
                : "No active collaborations right now"}
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto mb-6 leading-relaxed">
              {searchTerm || statusFilter !== "active"
                ? "Try clearing filters or search queries to view all partner collaborations."
                : "Review creator applications submitted to your campaigns to accept deals and start collaborating!"}
            </p>
            {searchTerm || statusFilter !== "active" ? (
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
                to="/brand/applications"
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-red-600 to-rose-600 text-white font-bold text-xs rounded-xl shadow-md shadow-red-600/30 hover:scale-[1.02] transition-all"
              >
                <UsergroupAddOutlined className="text-xs" />
                <span>Review Campaign Proposals</span>
              </Link>
            )}
          </div>
        ) : viewMode === "socialwall" ? (
          /* Social Wall View across all filtered collaborations */
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <FireOutlined className="text-red-500 text-lg" />
                  <h3 className="text-lg font-black text-slate-950">
                    Campaign Deliverables & Social Wall
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                    {allDeliverables.length}{" "}
                    {allDeliverables.length === 1 ? "Deliverable" : "Deliverables"}
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-normal">
                  Aggregated interactive showcase of video reels, posts, and proof links across all your creator partnerships.
                </p>
              </div>
            </div>

            <SocialWall
              items={allDeliverables}
              title="Campaign Deliverables Feed"
              subtitle="Interactive live preview of video and social media content submitted by creators"
              showControls={true}
            />
          </div>
        ) : viewMode === "grid" ? (
          /* Grid View */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCollaborations.map((collab) => {
              const collabId = collab._id || collab.id;
              const campaign = collab.campaignId || collab.campaign || {};
              const campaignTitle = campaign.name || campaign.title || "Campaign Deal";
              const influencer = collab.influencerId || {};
              const influencerName = influencer.name || "Influencer Creator";
              const platforms = campaign.platforms || [];
              const agreedPay = Number(collab.agreedAmount || 0);

              return (
                <div
                  key={collabId}
                  onClick={() => navigate(`/brand/collaborations/${collabId}`)}
                  className="bg-white border border-slate-200/90 hover:border-slate-300 rounded-2xl p-5 sm:p-6 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between cursor-pointer group relative overflow-hidden"
                >
                  <div className="space-y-3.5">
                    {/* Top: Influencer info & Status Badge */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {influencer.profileImage ? (
                          <img
                            src={influencer.profileImage}
                            alt={influencerName}
                            className="w-12 h-12 rounded-2xl object-cover border border-slate-200 shadow-2xs shrink-0"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-slate-900 to-slate-800 text-white font-black text-sm flex items-center justify-center shrink-0 shadow-2xs">
                            {influencerName.substring(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <h3 className="font-extrabold text-slate-950 text-sm group-hover:text-red-600 transition-colors truncate max-w-[150px]">
                            {influencerName}
                          </h3>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                            Partnered Creator
                          </span>
                        </div>
                      </div>

                      {renderStatusBadge(collab)}
                    </div>

                    {/* Campaign Title & Category */}
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">
                        Campaign Name
                      </span>
                      <h4 className="text-xs font-bold text-slate-900 truncate block">
                        {campaignTitle}
                      </h4>
                      {campaign.category && (
                        <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200/70">
                          {campaign.category}
                        </span>
                      )}
                    </div>

                    {/* Platforms with Vector SVGs */}
                    {platforms.length > 0 && (
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {platforms.map((p, pIdx) => (
                          <span
                            key={pIdx}
                            className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-md font-bold bg-slate-100 text-slate-700 border border-slate-200/80 shadow-2xs"
                          >
                            {getPlatformIcon(p)}
                            <span>{p}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Card Bottom: Pay & Timeline */}
                  <div className="pt-4 mt-4 border-t border-slate-100 space-y-3">
                    <div className="grid grid-cols-2 gap-2 bg-slate-50/90 rounded-2xl p-3 border border-slate-100">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-emerald-800 tracking-wider block">
                          {collab.status === "completed" ? "Final Payout" : "Agreed Pay"}
                        </span>
                        <span className="text-base font-black text-emerald-600 block leading-tight">
                          ${(collab.finalAmount !== undefined && collab.finalAmount !== null ? Number(collab.finalAmount) : agreedPay).toLocaleString()}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                          Timeline
                        </span>
                        <span className="text-xs font-bold text-slate-700 block mt-0.5 truncate">
                          {formatDate(collab.endDate)}
                        </span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/brand/collaborations/${collabId}`);
                        }}
                        className="flex-1 py-2.5 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-900 hover:text-white transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                      >
                        <span>Manage Tasks</span>
                        <ArrowRightOutlined className="text-xs" />
                      </button>

                      {collab.status !== "completed" ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsEditingPrice(false);
                            setCompletingCollab(collab);
                          }}
                          className="px-3.5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 transition-all shadow-md shadow-emerald-600/20 cursor-pointer flex items-center gap-1"
                          title="Complete collaboration & finalize payout"
                        >
                          <CheckOutlined className="text-xs" />
                          <span>Settle Payout</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsEditingPrice(true);
                            setCompletingCollab(collab);
                          }}
                          className="px-3 py-2.5 rounded-xl text-xs font-bold text-slate-700 hover:text-slate-950 bg-white hover:bg-slate-50 border border-slate-200 transition-all shadow-2xs cursor-pointer flex items-center gap-1"
                          title="Adjust final payout amount"
                        >
                          <EditOutlined className="text-xs text-slate-500" />
                          <span>Adjust</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* List View */
          <div className="space-y-4">
            {filteredCollaborations.map((collab) => {
              const collabId = collab._id || collab.id;
              const campaign = collab.campaignId || collab.campaign || {};
              const campaignTitle = campaign.name || campaign.title || "Campaign Deal";
              const influencer = collab.influencerId || {};
              const influencerName = influencer.name || "Influencer Creator";
              const platforms = campaign.platforms || [];
              const agreedPay = Number(collab.agreedAmount || 0);

              return (
                <div
                  key={collabId}
                  onClick={() => navigate(`/brand/collaborations/${collabId}`)}
                  className="bg-white border border-slate-200/90 hover:border-slate-300 rounded-2xl p-5 sm:p-6 shadow-xs hover:shadow-lg transition-all duration-200 cursor-pointer flex flex-col lg:flex-row lg:items-center justify-between gap-6 group relative overflow-hidden"
                >
                  {/* Left: Influencer & Campaign info */}
                  <div className="flex items-start gap-4 min-w-0 flex-1 pl-1">
                    {influencer.profileImage ? (
                      <img
                        src={influencer.profileImage}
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
                        {renderStatusBadge(collab)}
                      </div>

                      {/* Campaign Name */}
                      <div className="text-xs text-slate-500 flex items-center gap-1.5 truncate">
                        <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">
                          Campaign Name:
                        </span>
                        <span className="font-bold text-slate-800 truncate">
                          {campaignTitle}
                        </span>
                        {campaign.category && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 font-semibold border border-rose-200/60 shrink-0">
                            {campaign.category}
                          </span>
                        )}
                      </div>

                      {/* Platforms with Vector SVGs */}
                      {platforms.length > 0 && (
                        <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                          {platforms.map((p, pIdx) => (
                            <span
                              key={pIdx}
                              className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-md font-bold bg-slate-50 text-slate-700 border border-slate-200 shadow-2xs"
                            >
                              {getPlatformIcon(p)}
                              <span>{p}</span>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Middle: Agreed Pay & Timeline Badges */}
                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0 border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-100">
                    <div className="bg-emerald-50/80 border border-emerald-200/90 rounded-2xl px-4 py-2.5 text-center min-w-[130px] flex-1 sm:flex-none shadow-2xs">
                      <span className="text-[10px] uppercase font-bold text-emerald-800 tracking-wider block">
                        {collab.status === "completed" ? "Final Payout" : "Agreed Pay"}
                      </span>
                      <span className="text-base font-black text-emerald-700 block leading-snug">
                        ${(collab.finalAmount !== undefined && collab.finalAmount !== null ? Number(collab.finalAmount) : agreedPay).toLocaleString()}
                      </span>
                    </div>

                    <div className="bg-slate-50 border border-slate-200/80 rounded-2xl px-3.5 py-2.5 text-center min-w-[125px] flex-1 sm:flex-none shadow-2xs">
                      <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                        Due By
                      </span>
                      <span className="text-xs font-bold text-slate-700 block mt-0.5 whitespace-nowrap">
                        {formatDate(collab.endDate)}
                      </span>
                    </div>
                  </div>

                  {/* Right: Action Buttons */}
                  <div className="shrink-0 self-end lg:self-center flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/brand/collaborations/${collabId}`);
                      }}
                      className="px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 shadow-md shadow-red-600/25 transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Manage Tasks</span>
                      <ArrowRightOutlined className="text-xs" />
                    </button>

                    {collab.status !== "completed" ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsEditingPrice(false);
                          setCompletingCollab(collab);
                        }}
                        className="px-3.5 py-2.5 rounded-xl text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-all cursor-pointer flex items-center gap-1"
                        title="Complete collaboration & finalize payout"
                      >
                        <CheckOutlined className="text-xs" />
                        <span>Settle</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsEditingPrice(true);
                          setCompletingCollab(collab);
                        }}
                        className="px-3 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-all cursor-pointer flex items-center gap-1"
                        title="Adjust final payout amount"
                      >
                        <EditOutlined className="text-xs text-slate-500" />
                        <span>Adjust</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Complete Collaboration Modal */}
        <CompleteCollaborationModal
          isOpen={Boolean(completingCollab)}
          onClose={() => setCompletingCollab(null)}
          collaboration={completingCollab}
          isEditingCompleted={isEditingPrice}
          onSuccess={(updatedData) => {
            setCollaborations((prev) =>
              prev.map((c) =>
                (c._id || c.id) === (updatedData._id || updatedData.id)
                  ? {
                      ...c,
                      ...updatedData,
                      status: "completed",
                      finalAmount: updatedData.finalAmount,
                      completionNotes: updatedData.completionNotes,
                      completedAt: updatedData.completedAt || new Date(),
                    }
                  : c
              )
            );
            setCompletingCollab(null);
          }}
        />
      </div>
    </div>
  );
};

export default BrandCollaborations;
