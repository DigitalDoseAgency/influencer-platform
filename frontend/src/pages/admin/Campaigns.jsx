import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import {
  FundProjectionScreenOutlined,
  ThunderboltOutlined,
  DollarOutlined,
  CheckCircleFilled,
  ClockCircleOutlined,
  SearchOutlined,
  ReloadOutlined,
  FilterOutlined,
  CalendarOutlined,
  EyeOutlined,
  ShopOutlined,
  GlobalOutlined,
  YoutubeOutlined,
  InstagramOutlined,
  TwitterOutlined,
  FacebookOutlined,
  TagOutlined,
  UserOutlined,
  RiseOutlined,
  ArrowLeftOutlined,
  FileTextOutlined,
  SafetyCertificateOutlined,
  TeamOutlined,
  CheckOutlined,
  LinkOutlined,
  CheckCircleOutlined,
  SyncOutlined,
  ExclamationCircleOutlined,
  SendOutlined,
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

// Platform icons & badges configuration
const getPlatformConfig = (platform = "") => {
  const key = (platform || "").toLowerCase().trim();
  if (key.includes("instagram") || key.includes("insta")) {
    return {
      icon: <InstagramOutlined className="text-pink-600" />,
      label: "Instagram",
      bg: "bg-pink-50 text-pink-700 border-pink-200/80",
    };
  }
  if (key.includes("youtube") || key.includes("yt")) {
    return {
      icon: <YoutubeOutlined className="text-red-600" />,
      label: "YouTube",
      bg: "bg-red-50 text-red-700 border-red-200/80",
    };
  }
  if (key.includes("tiktok")) {
    return {
      icon: <TikTokIcon className="text-slate-800" />,
      label: "TikTok",
      bg: "bg-slate-100 text-slate-800 border-slate-300",
    };
  }
  if (key.includes("twitter") || key === "x" || key.includes("x (twitter)")) {
    return {
      icon: <TwitterOutlined className="text-sky-600" />,
      label: "X",
      bg: "bg-sky-50 text-sky-700 border-sky-200/80",
    };
  }
  if (key.includes("facebook") || key.includes("fb")) {
    return {
      icon: <FacebookOutlined className="text-indigo-600" />,
      label: "Facebook",
      bg: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
    };
  }
  return {
    icon: <GlobalOutlined className="text-slate-600" />,
    label: platform || "Web",
    bg: "bg-slate-100 text-slate-700 border-slate-200",
  };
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

export default function AdminCampaigns() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [platformFilter, setPlatformFilter] = useState("all");

  // In-Page Selected Campaign Details State
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [dossierActiveTab, setDossierActiveTab] = useState("applications"); // "applications" | "tasks" | "scope"

  // Fetch all campaigns from database
  const fetchCampaigns = async () => {
    setLoading(true);
    try {
      const res = await axios.get(API_PATHS.CAMPAIGN.ALL, {
        withCredentials: true,
      });

      if (res.data?.success && Array.isArray(res.data?.data)) {
        setCampaigns(res.data.data);
      } else {
        setCampaigns([]);
      }
    } catch (err) {
      console.error("Error fetching campaigns from backend:", err);
      setCampaigns([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  // Fetch deep campaign details (including live applications & tasks)
  const handleSelectCampaign = async (camp) => {
    setSelectedCampaign(camp);
    setDetailsLoading(true);
    try {
      const campId = camp._id || camp.id;
      const res = await axios.get(API_PATHS.CAMPAIGN.BY_ID(campId), {
        withCredentials: true,
      });
      if (res.data?.success && res.data?.data) {
        setSelectedCampaign(res.data.data);
      }
    } catch (err) {
      console.error("Error fetching deep campaign details:", err);
    } finally {
      setDetailsLoading(false);
    }
  };

  // Compute Categories dynamically
  const availableCategories = useMemo(() => {
    const set = new Set();
    campaigns.forEach((c) => {
      if (c.category) set.add(c.category);
    });
    return Array.from(set);
  }, [campaigns]);

  // Filtered campaigns
  const filteredCampaigns = useMemo(() => {
    return campaigns.filter((c) => {
      const title = (c.name || c.title || "").toLowerCase();
      const brandName = (c.brandId?.name || "").toLowerCase();
      const category = (c.category || "").toLowerCase();

      const query = searchTerm.toLowerCase().trim();
      const matchesSearch =
        !query ||
        title.includes(query) ||
        brandName.includes(query) ||
        category.includes(query);

      const matchesStatus =
        statusFilter === "all" ||
        (c.status || "draft").toLowerCase() === statusFilter.toLowerCase();

      const matchesCategory =
        categoryFilter === "all" ||
        (c.category || "").toLowerCase() === categoryFilter.toLowerCase();

      const platforms = Array.isArray(c.platforms)
        ? c.platforms.map((p) => p.toLowerCase())
        : [];
      const matchesPlatform =
        platformFilter === "all" ||
        platforms.some((p) => p.includes(platformFilter.toLowerCase()));

      return matchesSearch && matchesStatus && matchesCategory && matchesPlatform;
    });
  }, [campaigns, searchTerm, statusFilter, categoryFilter, platformFilter]);

  // KPI Statistics
  const stats = useMemo(() => {
    const total = campaigns.length;
    const active = campaigns.filter(
      (c) => (c.status || "draft").toLowerCase() === "active"
    ).length;
    const completed = campaigns.filter(
      (c) => (c.status || "").toLowerCase() === "completed"
    ).length;

    const totalBudgetVal = campaigns.reduce((sum, c) => {
      const b = Number(c.budget?.max) || Number(c.budget?.min) || Number(c.budget) || 0;
      return sum + b;
    }, 0);

    return { total, active, completed, totalBudgetVal };
  }, [campaigns]);

  // Helper: Status badge
  const renderStatusBadge = (status) => {
    const s = (status || "draft").toLowerCase();
    switch (s) {
      case "active":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Active
          </span>
        );
      case "completed":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200 shadow-2xs">
            <CheckCircleFilled className="text-blue-500 text-[10px]" />
            Completed
          </span>
        );
      case "paused":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200 shadow-2xs">
            <ClockCircleOutlined className="text-amber-500 text-[10px]" />
            Paused
          </span>
        );
      case "draft":
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-200 shadow-2xs">
            Draft
          </span>
        );
    }
  };

  // Helper: Application Status Badge
  const renderApplicationStatusBadge = (status) => {
    const s = (status || "pending").toLowerCase();
    switch (s) {
      case "accepted":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircleFilled className="text-emerald-500 text-[10px]" />
            Accepted
          </span>
        );
      case "shortlisted":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-50 text-blue-700 border border-blue-200">
            <SyncOutlined className="text-blue-500 text-[10px]" />
            Shortlisted
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-red-50 text-red-700 border border-red-200">
            Rejected
          </span>
        );
      case "pending":
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-50 text-amber-800 border border-amber-200">
            <ClockCircleOutlined className="text-amber-500 text-[10px]" />
            Pending Review
          </span>
        );
    }
  };

  // Helper: Task Status Badge
  const renderTaskStatusBadge = (status) => {
    const s = (status || "pending").toLowerCase();
    switch (s) {
      case "completed":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-2xs">
            <CheckCircleFilled className="text-emerald-500 text-[10px]" />
            Completed
          </span>
        );
      case "approved":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-50 text-blue-700 border border-blue-200 shadow-2xs">
            <CheckOutlined className="text-blue-500 text-[10px]" />
            Deliverable Approved
          </span>
        );
      case "submitted":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-50 text-rose-700 border border-rose-200 shadow-2xs animate-pulse">
            <SendOutlined className="text-rose-500 text-[10px]" />
            Under Brand Review
          </span>
        );
      case "in_progress":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-50 text-amber-800 border border-amber-200 shadow-2xs">
            <SyncOutlined spin className="text-amber-600 text-[10px]" />
            In Production
          </span>
        );
      case "revision_requested":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-orange-50 text-orange-700 border border-orange-200 shadow-2xs">
            <ExclamationCircleOutlined className="text-orange-500 text-[10px]" />
            Revision Requested
          </span>
        );
      case "pending":
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-slate-100 text-slate-700 border border-slate-200 shadow-2xs">
            <ClockCircleOutlined className="text-slate-500 text-[10px]" />
            Pending Start
          </span>
        );
    }
  };

  // =========================================================================
  // VIEW 1: IN-PAGE CAMPAIGN DETAILS VIEW (Includes Influencer Applications & Tasks)
  // =========================================================================
  if (selectedCampaign) {
    const campKey = selectedCampaign._id || selectedCampaign.id || "camp_001";
    const brand = selectedCampaign.brandId || {};
    const brandName = brand.name || "Brand Partner";
    const brandImg = brand.profileImage || "";
    const minBudget = Number(selectedCampaign.budget?.min) || Number(selectedCampaign.budget) || 0;
    const maxBudget = Number(selectedCampaign.budget?.max) || Number(selectedCampaign.budget) || 0;
    const platforms = Array.isArray(selectedCampaign.platforms) ? selectedCampaign.platforms : [];
    const contentTypes = Array.isArray(selectedCampaign.contentTypes) ? selectedCampaign.contentTypes : [];

    // Retrieve live applications and tasks from MongoDB
    const applications = Array.isArray(selectedCampaign.applications) ? selectedCampaign.applications : [];
    const tasks = Array.isArray(selectedCampaign.tasks) ? selectedCampaign.tasks : [];

    return (
      <div className="min-h-screen bg-slate-50/70 p-4 sm:p-6 lg:p-8 space-y-6 selection:bg-rose-600 selection:text-white">
        {/* Navigation & Top Actions Header */}
        <div className="aos-fade-down flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/95 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSelectedCampaign(null)}
              className="p-2.5 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-600 font-bold transition flex items-center gap-2 cursor-pointer shadow-2xs active:scale-95 text-xs"
              title="Return to Campaigns Table"
            >
              <ArrowLeftOutlined />
              <span>Back to Directory</span>
            </button>
            <div className="h-6 w-px bg-slate-200" />
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600">
                Campaign 360° Management Dossier
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight line-clamp-1">
                {selectedCampaign.name || selectedCampaign.title || "Campaign Details"}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {renderStatusBadge(selectedCampaign.status)}
            {selectedCampaign.category && (
              <span className="px-3 py-1 rounded-full bg-rose-50 text-rose-700 font-bold text-xs border border-rose-200/80 shadow-2xs">
                {selectedCampaign.category}
              </span>
            )}
          </div>
        </div>

        {/* 4 In-Page Highlight Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Budget */}
          <div className="aos-fade-up aos-delay-50 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs aos-hover-lift">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Allocated Budget
              </span>
              <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center text-sm font-bold shadow-2xs">
                <DollarOutlined />
              </div>
            </div>
            <div className="text-2xl font-black text-slate-900 tracking-tight">
              {minBudget > 0 && maxBudget > 0 && minBudget !== maxBudget
                ? `${formatCurrency(minBudget)} - ${formatCurrency(maxBudget)}`
                : formatCurrency(maxBudget || minBudget || 0)}
            </div>
            <div className="mt-1 text-xs text-slate-400">Brand Compensation Pool</div>
          </div>

          {/* Applied Influencers Count */}
          <div className="aos-fade-up aos-delay-100 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs aos-hover-lift">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Applied Influencers
              </span>
              <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center text-sm font-bold shadow-2xs">
                <TeamOutlined />
              </div>
            </div>
            <div className="text-2xl font-black text-slate-900 tracking-tight">
              {applications.length} Creators
            </div>
            <div className="mt-1 text-xs text-emerald-600 font-bold">
              {applications.filter((a) => a.status === "accepted").length} Approved Collaborating
            </div>
          </div>

          {/* Deliverable Tasks Count */}
          <div className="aos-fade-up aos-delay-150 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs aos-hover-lift">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Deliverable Tasks
              </span>
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-sm font-bold shadow-2xs">
                <CheckCircleOutlined />
              </div>
            </div>
            <div className="text-2xl font-black text-slate-900 tracking-tight">
              {tasks.length} Tracked Tasks
            </div>
            <div className="mt-1 text-xs text-slate-500">
              {tasks.filter((t) => t.status === "completed" || t.status === "approved").length} Deliverables Approved
            </div>
          </div>

          {/* Application Deadline */}
          <div className="aos-fade-up aos-delay-200 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs aos-hover-lift">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Application Cutoff
              </span>
              <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-sm font-bold shadow-2xs">
                <ClockCircleOutlined />
              </div>
            </div>
            <div className="text-sm font-bold text-amber-600">
              {formatDate(selectedCampaign.applicationDeadline)}
            </div>
            <div className="mt-1 text-xs text-slate-400">
              Timeline: {formatDate(selectedCampaign.startDate)} → {formatDate(selectedCampaign.endDate)}
            </div>
          </div>
        </div>

        {/* Dossier Section Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
          <button
            onClick={() => setDossierActiveTab("applications")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
              dossierActiveTab === "applications"
                ? "bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-sm shadow-rose-500/25"
                : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
            }`}
          >
            <TeamOutlined />
            <span>Applied Influencers ({applications.length})</span>
          </button>

          <button
            onClick={() => setDossierActiveTab("tasks")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
              dossierActiveTab === "tasks"
                ? "bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-sm shadow-rose-500/25"
                : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
            }`}
          >
            <CheckCircleOutlined />
            <span>Influencer Tasks & Workflow ({tasks.length})</span>
          </button>

          <button
            onClick={() => setDossierActiveTab("scope")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
              dossierActiveTab === "scope"
                ? "bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-sm shadow-rose-500/25"
                : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
            }`}
          >
            <FileTextOutlined />
            <span>Campaign Brief & Target Specs</span>
          </button>
        </div>

        {/* TAB 1: APPLIED INFLUENCERS & PITCHES */}
        {dossierActiveTab === "applications" && (
          <div className="aos-fade-up bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden space-y-4 p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
                  <TeamOutlined className="text-rose-600" />
                  <span>Applied Creators & Application Pitches</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  All influencers who submitted applications, proposed compensation rates, and creative pitches for this campaign.
                </p>
              </div>
              <span className="text-xs font-bold text-slate-400">
                {applications.length} Total Applicants
              </span>
            </div>

            {applications.length === 0 ? (
              <div className="p-12 text-center text-slate-400 space-y-2">
                <TeamOutlined className="text-3xl text-slate-300" />
                <p className="text-xs font-semibold">No applications recorded yet for this campaign.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse table-auto">
                  <thead>
                    <tr className="bg-slate-50/90 border-b border-slate-200/80 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      <th className="py-3 px-4 font-bold">Influencer Creator</th>
                      <th className="py-3 px-4 font-bold">Proposed Rate</th>
                      <th className="py-3 px-4 font-bold">Application Pitch & Approach</th>
                      <th className="py-3 px-4 font-bold">Portfolio / Channel</th>
                      <th className="py-3 px-4 font-bold text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                    {applications.map((app) => (
                      <tr key={app._id} className="hover:bg-rose-50/20 transition-colors">
                        {/* Influencer Profile */}
                        <td className="py-4 px-4 align-top">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center font-bold text-slate-700 ring-2 ring-rose-100">
                              {app.influencer.avatar ? (
                                <img
                                  src={app.influencer.avatar}
                                  alt={app.influencer.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <UserOutlined className="text-slate-400" />
                              )}
                            </div>
                            <div>
                              <div className="font-extrabold text-slate-900 text-sm">
                                {app.influencer.name}
                              </div>
                              <div className="text-xs text-slate-400">
                                {app.influencer.handle} • {app.influencer.followers} Reach
                              </div>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {(app.influencer.category || []).map((cat, ci) => (
                                  <span
                                    key={ci}
                                    className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200/60"
                                  >
                                    {cat}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Proposed Rate */}
                        <td className="py-4 px-4 align-top whitespace-nowrap">
                          <div className="font-black text-slate-900 text-sm">
                            {formatCurrency(app.proposedPrice)}
                          </div>
                          <div className="text-[10px] text-slate-400">Proposed Fee</div>
                        </td>

                        {/* Application Pitch */}
                        <td className="py-4 px-4 align-top max-w-sm">
                          <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-200/60">
                            "{app.pitch}"
                          </p>
                          <div className="text-[10px] text-slate-400 mt-1">
                            Applied {formatDate(app.appliedAt)}
                          </div>
                        </td>

                        {/* Portfolio Sample URL */}
                        <td className="py-4 px-4 align-top whitespace-nowrap">
                          {app.portfolioUrl ? (
                            <a
                              href={app.portfolioUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:text-rose-800 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200/70 transition"
                            >
                              <LinkOutlined />
                              <span>View Channel</span>
                            </a>
                          ) : (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                        </td>

                        {/* Status */}
                        <td className="py-4 px-4 align-top text-right whitespace-nowrap">
                          {renderApplicationStatusBadge(app.status)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: INFLUENCER TASKS & SUBMISSION DELIVERABLES WORKFLOW */}
        {dossierActiveTab === "tasks" && (
          <div className="aos-fade-up bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden space-y-4 p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
                  <CheckCircleOutlined className="text-blue-600" />
                  <span>Influencer Task Submissions & Deliverables Workflow</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Track live deliverable links (YouTube video proofs, Instagram reels, TikTok posts) and brand review statuses.
                </p>
              </div>
              <span className="text-xs font-bold text-slate-400">
                {tasks.length} Total Deliverable Tasks
              </span>
            </div>

            {tasks.length === 0 ? (
              <div className="p-12 text-center text-slate-400 space-y-2">
                <CheckCircleOutlined className="text-3xl text-slate-300" />
                <p className="text-xs font-semibold">No deliverable tasks assigned yet for this campaign.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse table-auto">
                  <thead>
                    <tr className="bg-slate-50/90 border-b border-slate-200/80 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      <th className="py-3 px-4 font-bold">Assigned Creator</th>
                      <th className="py-3 px-4 font-bold">Task / Deliverable Title</th>
                      <th className="py-3 px-4 font-bold">Channel Platform</th>
                      <th className="py-3 px-4 font-bold">Submitted Proof / Live URL</th>
                      <th className="py-3 px-4 font-bold">Brand Feedback / Notes</th>
                      <th className="py-3 px-4 font-bold text-right">Task State</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                    {tasks.map((t) => {
                      const platBadge = getPlatformConfig(t.platform);
                      return (
                        <tr key={t._id} className="hover:bg-blue-50/20 transition-colors">
                          {/* Influencer Name */}
                          <td className="py-4 px-4 align-top whitespace-nowrap">
                            <div className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                              <UserOutlined className="text-rose-600" />
                              <span>{t.influencerName}</span>
                            </div>
                          </td>

                          {/* Task Title */}
                          <td className="py-4 px-4 align-top">
                            <div className="font-bold text-slate-800 text-xs leading-snug">
                              {t.title}
                            </div>
                            {t.submittedAt && (
                              <div className="text-[10px] text-slate-400 mt-0.5">
                                Submitted on {formatDate(t.submittedAt)}
                              </div>
                            )}
                          </td>

                          {/* Platform Badge */}
                          <td className="py-4 px-4 align-top whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border ${platBadge.bg}`}
                            >
                              <span>{platBadge.icon}</span>
                              <span>{platBadge.label}</span>
                            </span>
                          </td>

                          {/* Live URL Link */}
                          <td className="py-4 px-4 align-top whitespace-nowrap">
                            {t.submissionUrl ? (
                              <a
                                href={t.submissionUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-800 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200/70 transition"
                              >
                                <LinkOutlined />
                                <span>Inspect Live Post</span>
                              </a>
                            ) : (
                              <span className="text-xs text-slate-400 italic">
                                Awaiting URL Submission
                              </span>
                            )}
                          </td>

                          {/* Feedback / Notes */}
                          <td className="py-4 px-4 align-top max-w-xs">
                            <div className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-200/60 leading-relaxed">
                              {t.feedback || "No feedback notes recorded."}
                            </div>
                          </td>

                          {/* Task State */}
                          <td className="py-4 px-4 align-top text-right whitespace-nowrap">
                            {renderTaskStatusBadge(t.status)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: CAMPAIGN SCOPE, GUIDELINES & BRAND INFO */}
        {dossierActiveTab === "scope" && (
          <div className="aos-fade-up grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Columns: Scope, Guidelines & Deliverables */}
            <div className="lg:col-span-2 space-y-6">
              {/* Campaign Summary & Scope Card */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <FileTextOutlined className="text-rose-600" />
                  <span>Campaign Summary & Objective</span>
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed bg-slate-50/80 p-4 rounded-xl border border-slate-200/60">
                  {selectedCampaign.description ||
                    "No formal campaign description has been specified by the brand sponsor."}
                </p>
              </div>

              {/* Creator Requirements & Guidelines Card */}
              {selectedCampaign.requirements && (
                <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
                  <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                    <SafetyCertificateOutlined className="text-emerald-600" />
                    <span>Creator Requirements & Deliverable Criteria</span>
                  </h3>
                  <p className="text-sm text-slate-700 leading-relaxed bg-slate-50/80 p-4 rounded-xl border border-slate-200/60">
                    {selectedCampaign.requirements}
                  </p>
                </div>
              )}

              {/* Target Audience & Deliverables Box */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Target Audience */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-2">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <TeamOutlined className="text-rose-600" />
                    Target Audience
                  </span>
                  <p className="text-xs text-slate-700 leading-relaxed font-medium">
                    {selectedCampaign.targetAudience ||
                      "General tech, lifestyle, and consumer demographics."}
                  </p>
                </div>

                {/* Content Types / Deliverables */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-2">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <TagOutlined className="text-blue-600" />
                    Content Deliverables
                  </span>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {contentTypes.length > 0 ? (
                      contentTypes.map((type, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 bg-slate-100 text-slate-800 rounded-lg text-xs font-semibold border border-slate-200"
                        >
                          {type}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-slate-400 italic">
                        Sponsored Posts, Video Integrations, Story Reels
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Brand Sponsor & Platform Specs */}
            <div className="space-y-6">
              {/* Brand Sponsor Card (No Email as requested) */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <ShopOutlined className="text-rose-600" />
                  Brand Sponsor Organization
                </span>

                <div className="flex items-center gap-3.5 bg-slate-50 p-4 rounded-xl border border-slate-200/60">
                  <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 overflow-hidden flex items-center justify-center font-bold text-slate-700 shadow-2xs shrink-0">
                    {brandImg ? (
                      <img
                        src={brandImg}
                        alt={brandName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ShopOutlined className="text-xl text-slate-400" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="font-extrabold text-base text-slate-900 truncate">
                      {brandName}
                    </div>
                    <div className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md mt-1 border border-emerald-200/70">
                      <CheckOutlined className="text-[10px]" />
                      <span>Verified Brand Sponsor</span>
                    </div>
                  </div>
                </div>

                <div className="text-xs text-slate-500 pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span>Campaign Created</span>
                  <strong className="text-slate-800">
                    {formatDate(selectedCampaign.createdAt)}
                  </strong>
                </div>
              </div>

              {/* Publishing Channels Breakdown */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <GlobalOutlined className="text-blue-600" />
                  Publishing Channels & Platform Specs
                </span>

                <div className="space-y-2">
                  {platforms.map((p, idx) => {
                    const config = getPlatformConfig(p);
                    return (
                      <div
                        key={idx}
                        className={`flex items-center justify-between p-3 rounded-xl border ${config.bg}`}
                      >
                        <div className="flex items-center gap-2 font-bold text-xs">
                          <span>{config.icon}</span>
                          <span>{config.label}</span>
                        </div>
                        <span className="text-[11px] font-semibold opacity-80">
                          Active Channel
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* In-Page Return CTA */}
              <div className="bg-gradient-to-br from-red-600 via-rose-600 to-pink-700 text-white p-5 rounded-2xl shadow-md shadow-rose-900/15 flex flex-col items-start justify-between gap-3">
                <div>
                  <h4 className="font-black text-sm text-white">
                    Finished Reviewing Dossier?
                  </h4>
                  <p className="text-xs text-rose-100 mt-0.5">
                    Return to the primary campaigns directory table to inspect or filter other brand initiatives.
                  </p>
                </div>
                <button
                  onClick={() => setSelectedCampaign(null)}
                  className="w-full py-2.5 bg-white hover:bg-rose-50 text-rose-700 font-bold text-xs rounded-xl transition cursor-pointer shadow-xs active:scale-95 text-center flex items-center justify-center gap-2"
                >
                  <ArrowLeftOutlined />
                  <span>Return to Campaigns Directory</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // VIEW 2: PRIMARY DIRECTORY TABLE VIEW
  // =========================================================================
  return (
    <div className="min-h-screen bg-slate-50/70 p-4 sm:p-6 lg:p-8 space-y-6 selection:bg-rose-600 selection:text-white">
      {/* Top Banner Header with AOS Fade-Down */}
      <div className="aos-fade-down flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/95 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-xs relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-80 h-full bg-gradient-to-l from-rose-50/70 via-red-50/30 to-transparent pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-red-600 via-rose-600 to-pink-600 flex items-center justify-center text-white shadow-md shadow-rose-500/25 transition-transform group-hover:scale-105">
              <FundProjectionScreenOutlined className="text-2xl" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 flex items-center gap-2.5">
                Campaigns Directory
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200/80 shadow-2xs">
                  Admin Hub
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
                Comprehensive overview of all brand marketing campaigns, target channels, timelines, and budgets.
              </p>
            </div>
          </div>
        </div>

        {/* Action button */}
        <div className="flex items-center gap-3 shrink-0 relative z-10">
          <button
            onClick={fetchCampaigns}
            disabled={loading}
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition flex items-center gap-2 cursor-pointer shadow-2xs active:scale-95"
            title="Refresh campaigns"
          >
            <ReloadOutlined className={loading ? "animate-spin" : ""} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* 4 Summary Stat Cards with AOS Staggered Entrance */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Campaigns */}
        <div className="aos-fade-up aos-delay-50 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs aos-hover-lift group">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Total Campaigns
            </span>
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center text-sm font-bold shadow-2xs">
              <FundProjectionScreenOutlined />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {stats.total}
          </div>
          <div className="mt-2 text-xs text-slate-500 font-medium">
            <span>Aggregated platform initiatives</span>
          </div>
        </div>

        {/* Active Campaigns */}
        <div className="aos-fade-up aos-delay-100 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs aos-hover-lift group">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Active Campaigns
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm font-bold shadow-2xs">
              <ThunderboltOutlined />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-600 tracking-tight">
            {stats.active}
          </div>
          <div className="mt-2 text-xs text-slate-500 font-medium">
            <span className="text-emerald-700 font-bold">Live</span> and accepting applications
          </div>
        </div>

        {/* Total Budget */}
        <div className="aos-fade-up aos-delay-150 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs aos-hover-lift group">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Total Budget Pool
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-sm font-bold shadow-2xs">
              <DollarOutlined />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {formatCurrency(stats.totalBudgetVal)}
          </div>
          <div className="mt-2 text-xs text-slate-500 font-medium">
            <span>Cumulative campaign values</span>
          </div>
        </div>

        {/* Completed Deals */}
        <div className="aos-fade-up aos-delay-200 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs aos-hover-lift group">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Completed Deals
            </span>
            <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center text-sm font-bold shadow-2xs">
              <CheckCircleFilled />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {stats.completed}
          </div>
          <div className="mt-2 text-xs text-slate-500 font-medium">
            <span>Successfully executed contracts</span>
          </div>
        </div>
      </div>

      {/* Filter and Control Toolbar with Responsive Flow */}
      <div className="aos-fade-up aos-delay-250 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Search Bar */}
          <div className="relative flex-1 max-w-lg">
            <SearchOutlined className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-base" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search campaigns by title, brand, or niche category..."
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

          {/* Filter Dropdowns */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-rose-500"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="paused">Paused</option>
              <option value="draft">Draft</option>
              <option value="completed">Completed</option>
            </select>

            {/* Category Filter */}
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-rose-500"
            >
              <option value="all">All Categories ({availableCategories.length})</option>
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            {/* Platform Filter */}
            <select
              value={platformFilter}
              onChange={(e) => setPlatformFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-rose-500"
            >
              <option value="all">All Channels</option>
              <option value="instagram">Instagram</option>
              <option value="youtube">YouTube</option>
              <option value="tiktok">TikTok</option>
              <option value="twitter">X (Twitter)</option>
            </select>

            {/* Reset Button */}
            {(searchTerm ||
              statusFilter !== "all" ||
              categoryFilter !== "all" ||
              platformFilter !== "all") && (
              <button
                onClick={() => {
                  setSearchTerm("");
                  setStatusFilter("all");
                  setCategoryFilter("all");
                  setPlatformFilter("all");
                }}
                className="px-3 py-2 text-xs font-bold text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-xl transition cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Area: Responsive Table (No Horizontal Overflow) */}
      {loading ? (
        <div className="aos-zoom-in bg-white rounded-2xl border border-slate-200 p-16 flex flex-col items-center justify-center text-center shadow-xs">
          <div className="w-12 h-12 rounded-full border-4 border-rose-200 border-t-rose-600 animate-spin mb-4" />
          <h3 className="text-base font-bold text-slate-800">
            Loading Campaigns Directory...
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Fetching active brand campaigns and publishing specifications
          </p>
        </div>
      ) : filteredCampaigns.length === 0 ? (
        <div className="aos-zoom-in bg-white rounded-2xl border border-slate-200/80 p-16 text-center shadow-xs">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 mx-auto flex items-center justify-center text-2xl mb-4">
            <FilterOutlined />
          </div>
          <h3 className="text-lg font-bold text-slate-800">
            No campaigns match your filters
          </h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto mt-1 mb-6">
            Try adjusting your search criteria, category, channel, or status filters.
          </p>
          <button
            onClick={() => {
              setSearchTerm("");
              setStatusFilter("all");
              setCategoryFilter("all");
              setPlatformFilter("all");
            }}
            className="px-5 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white rounded-xl text-xs font-bold transition cursor-pointer shadow-sm active:scale-95"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        /* ================= PROPER RESPONSIVE TABLE (NO HORIZONTAL SCROLL) ================= */
        <div className="aos-fade-up aos-delay-300 bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <table className="w-full text-left border-collapse table-auto">
            <thead>
              <tr className="bg-slate-50/90 border-b border-slate-200/80 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-3.5 px-4 font-bold w-2/5">Campaign & Brand Sponsor</th>
                <th className="py-3.5 px-4 font-bold w-1/5">Channels & Category</th>
                <th className="py-3.5 px-4 font-bold w-1/6">Budget Pool</th>
                <th className="py-3.5 px-4 font-bold w-1/6">Timeline & Status</th>
                <th className="py-3.5 px-4 font-bold text-right w-24">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
              {filteredCampaigns.map((camp, idx) => {
                const brand = camp.brandId || {};
                const brandName = brand.name || "Brand Partner";
                const brandImg = brand.profileImage || "";
                const platforms = Array.isArray(camp.platforms) ? camp.platforms : [];
                const minBudget = Number(camp.budget?.min) || Number(camp.budget) || 0;
                const maxBudget = Number(camp.budget?.max) || Number(camp.budget) || 0;

                return (
                  <tr
                    key={camp._id || camp.id || idx}
                    className="hover:bg-rose-50/20 transition-colors group"
                  >
                    {/* Column 1: Campaign Title + Brand Sponsor Combined for Clean Compact Flow */}
                    <td className="py-4 px-4 align-top">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center font-bold text-slate-700 shadow-2xs mt-0.5 group-hover:scale-105 transition-transform">
                          {brandImg ? (
                            <img
                              src={brandImg}
                              alt={brandName}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <ShopOutlined className="text-slate-400 text-base" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-extrabold text-slate-900 text-sm leading-snug group-hover:text-rose-600 transition-colors line-clamp-1">
                            {camp.name || camp.title || "Untitled Campaign"}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                            <span className="font-semibold text-slate-700 flex items-center gap-1">
                              <ShopOutlined className="text-[11px] text-slate-400" />
                              {brandName}
                            </span>
                            <span className="text-slate-300">•</span>
                            <span className="text-slate-400">
                              Created {formatDate(camp.createdAt)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Column 2: Channels & Niche Category */}
                    <td className="py-4 px-4 align-top">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-1">
                          {platforms.length > 0 ? (
                            platforms.map((p, pIdx) => {
                              const badge = getPlatformConfig(p);
                              return (
                                <span
                                  key={pIdx}
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border ${badge.bg}`}
                                >
                                  <span>{badge.icon}</span>
                                  <span>{badge.label}</span>
                                </span>
                              );
                            })
                          ) : (
                            <span className="text-[10px] text-slate-400 italic">All Channels</span>
                          )}
                        </div>
                        {camp.category && (
                          <div className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md inline-block">
                            {camp.category}
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Column 3: Budget Range */}
                    <td className="py-4 px-4 align-top">
                      <div className="font-black text-slate-900 text-sm">
                        {minBudget > 0 && maxBudget > 0 && minBudget !== maxBudget
                          ? `${formatCurrency(minBudget)} - ${formatCurrency(maxBudget)}`
                          : formatCurrency(maxBudget || minBudget || 0)}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">Budget Allocated</div>
                    </td>

                    {/* Column 4: Timeline & Status */}
                    <td className="py-4 px-4 align-top">
                      <div className="space-y-1.5">
                        <div>{renderStatusBadge(camp.status)}</div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-1">
                          <CalendarOutlined className="text-[10px] text-slate-400" />
                          <span>
                            {formatDate(camp.startDate)} → {formatDate(camp.endDate)}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Column 5: Action (In-Page Trigger) */}
                    <td className="py-4 px-4 align-top text-right">
                      <button
                        onClick={() => handleSelectCampaign(camp)}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-600 font-bold text-xs rounded-xl border border-slate-200/80 hover:border-rose-200 transition cursor-pointer inline-flex items-center gap-1.5 shadow-2xs active:scale-95"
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
              Showing <strong className="text-slate-800">{filteredCampaigns.length}</strong> of{" "}
              <strong className="text-slate-800">{campaigns.length}</strong> total brand campaigns
            </span>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-600">
                Filtered Pool: {formatCurrency(
                  filteredCampaigns.reduce(
                    (sum, c) => sum + (Number(c.budget?.max) || Number(c.budget) || 0),
                    0
                  )
                )}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
