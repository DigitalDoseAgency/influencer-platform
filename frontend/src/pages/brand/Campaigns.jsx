import React, { useEffect, useState, useMemo } from "react";
import { Link, useNavigate } from "react-router";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import useAuthStore from "@stores/authStore";
import { Tooltip, message, Popconfirm } from "antd";
import SocialWall from "@components/SocialWall";
import {
  RocketOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  CalendarOutlined,
  DollarOutlined,
  TeamOutlined,
  FileTextOutlined,
  CheckCircleFilled,
  CloseOutlined,
  CheckOutlined,
  SearchOutlined,
  ReloadOutlined,
  AppstoreOutlined,
  BarsOutlined,
  FundProjectionScreenOutlined,
  InfoCircleOutlined,
  SafetyCertificateOutlined,
  BulbOutlined,
  FireOutlined,
  CopyOutlined,
  ArrowRightOutlined,
  ClockCircleOutlined,
  TagOutlined,
  UsergroupAddOutlined,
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

const ALL_PLATFORMS = ["Instagram", "YouTube", "LinkedIn", "Facebook"];

const SUGGESTED_CATEGORIES = [
  "Tech & Gadgets",
  "Fashion & Apparel",
  "Beauty & Skincare",
  "Fitness & Health",
  "Gaming & Esports",
  "Food & Beverage",
  "Travel & Hospitality",
  "Finance & Crypto",
  "SaaS & AI Tools",
  "Education & EdTech",
  "Lifestyle & Vlogs",
  "Automotive & EVs",
  "Pet Care & Animals",
  "Home & Interior",
  "Music & Entertainment",
];

const SUGGESTED_DELIVERABLES = [
  "Instagram Reel (30-60s)",
  "Instagram Story (3+ frames with link)",
  "Dedicated YouTube Video (5-10m)",
  "YouTube Shorts / Reel",
  "Carousel Post (5+ slides)",
  "Product Unboxing & Honest Review",
  "Sponsored Brand Article",
];

const getPlatformIcon = (platform = "") => {
  const p = platform.trim();
  for (const [key, icon] of Object.entries(PLATFORM_ICONS)) {
    if (key.toLowerCase() === p.toLowerCase()) return icon;
  }
  return <span className="text-xs">🌐</span>;
};

const Campaigns = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedPlatform, setSelectedPlatform] = useState("all");
  const [viewMode, setViewMode] = useState("grid"); // "grid" or "list"

  // Modals state
  const [selectedCampaign, setSelectedCampaign] = useState(null); // Full Detail Modal
  const [editingCampaign, setEditingCampaign] = useState(null); // Edit Modal
  const [editFormData, setEditFormData] = useState({});
  const [customDeliverable, setCustomDeliverable] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  // Deliverables Social Wall state for selected campaign
  const [campaignDeliverables, setCampaignDeliverables] = useState([]);
  const [loadingDeliverables, setLoadingDeliverables] = useState(false);

  // Fetch campaign deliverables when selectedCampaign changes
  useEffect(() => {
    if (!selectedCampaign) {
      setCampaignDeliverables([]);
      return;
    }
    const campId = selectedCampaign._id || selectedCampaign.id;
    if (!campId) return;

    const fetchDeliverables = async () => {
      setLoadingDeliverables(true);
      try {
        const res = await axios.get(API_PATHS.TASKS.BY_CAMPAIGN(campId), {
          withCredentials: true,
        });
        if (res.data?.success && Array.isArray(res.data.data)) {
          const items = [];
          res.data.data.forEach((t) => {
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
                    title: details.title || t.title || "Campaign Deliverable",
                    url: s.url.trim(),
                    link: s.url.trim(),
                    platform: s.platform || details.platform || t.platform || "Social Media",
                    description: details.description || t.description || "",
                    status: t.status || details.status,
                    influencerName: t.influencerId?.name || "Creator",
                  });
                }
              });
            } else {
              const u = t.submissionUrl || details.submissionUrl || t.url || details.url;
              if (u && typeof u === "string" && u.trim()) {
                items.push({
                  title: details.title || t.title || "Campaign Deliverable",
                  url: u.trim(),
                  link: u.trim(),
                  platform: details.platform || t.platform || "Social Media",
                  description: details.description || t.description || "",
                  status: t.status || details.status,
                  influencerName: t.influencerId?.name || "Creator",
                });
              }
            }
          });
          setCampaignDeliverables(items);
        }
      } catch (err) {
        console.warn("Could not fetch campaign deliverables:", err);
      } finally {
        setLoadingDeliverables(false);
      }
    };
    fetchDeliverables();
  }, [selectedCampaign]);

  // Fetch campaigns
  const fetchMyCampaigns = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await axios.get(API_PATHS.CAMPAIGN.MY_CAMPAIGNS, {
        withCredentials: true,
      });

      if (response.data?.success) {
        setCampaigns(response.data.data || []);
      } else {
        setError(response.data?.message || "Failed to load campaigns.");
      }
    } catch (err) {
      console.error("Error fetching brand campaigns:", err);
      setError(
        err.response?.data?.message ||
          "Could not load campaigns. Please verify connection."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyCampaigns();
  }, []);

  // Delete Campaign
  const handleDeleteCampaign = async (campaignId, e) => {
    if (e) e.stopPropagation();
    setDeletingId(campaignId);
    try {
      const response = await axios.delete(API_PATHS.CAMPAIGN.BY_ID(campaignId), {
        withCredentials: true,
      });
      if (response.data?.success) {
        setCampaigns((prev) => prev.filter((c) => (c._id || c.id) !== campaignId));
        if (selectedCampaign && (selectedCampaign._id || selectedCampaign.id) === campaignId) {
          setSelectedCampaign(null);
        }
        if (editingCampaign && (editingCampaign._id || editingCampaign.id) === campaignId) {
          setEditingCampaign(null);
        }
        message.success("Campaign deleted successfully");
      } else {
        message.error(response.data?.message || "Failed to delete campaign.");
      }
    } catch (err) {
      console.error("Error deleting campaign:", err);
      message.error(err.response?.data?.message || "Failed to delete campaign.");
    } finally {
      setDeletingId(null);
    }
  };

  // Open Edit Modal
  const handleOpenEdit = (campaign, e) => {
    if (e) e.stopPropagation();
    setEditingCampaign(campaign);
    setEditFormData({
      name: campaign.name || campaign.title || "",
      category: campaign.category || "Tech & Gadgets",
      description: campaign.description || "",
      minBudget: campaign.budget?.min ?? "",
      maxBudget: campaign.budget?.max ?? "",
      platforms: campaign.platforms || ["Instagram"],
      contentTypes: campaign.contentTypes || [],
      requirements: campaign.requirements || "",
      targetAudience: campaign.targetAudience || "",
      startDate: campaign.startDate ? campaign.startDate.split("T")[0] : "",
      endDate: campaign.endDate ? campaign.endDate.split("T")[0] : "",
      applicationDeadline: campaign.applicationDeadline
        ? campaign.applicationDeadline.split("T")[0]
        : "",
      status: campaign.status || "active",
    });
  };

  // Toggle platform in edit form
  const handleToggleEditPlatform = (platform) => {
    setEditFormData((prev) => {
      const exists = prev.platforms.includes(platform);
      return {
        ...prev,
        platforms: exists
          ? prev.platforms.filter((p) => p !== platform)
          : [...prev.platforms, platform],
      };
    });
  };

  // Toggle deliverable in edit form
  const handleToggleEditDeliverable = (deliv) => {
    setEditFormData((prev) => {
      const exists = prev.contentTypes.includes(deliv);
      return {
        ...prev,
        contentTypes: exists
          ? prev.contentTypes.filter((d) => d !== deliv)
          : [...prev.contentTypes, deliv],
      };
    });
  };

  // Add custom deliverable in edit form
  const handleAddCustomDeliverable = () => {
    const val = customDeliverable.trim();
    if (val && !editFormData.contentTypes.includes(val)) {
      setEditFormData((prev) => ({
        ...prev,
        contentTypes: [...prev.contentTypes, val],
      }));
      setCustomDeliverable("");
    }
  };

  // Save Edit Campaign Submit
  const handleSaveEdit = async () => {
    if (!editFormData.name.trim()) {
      message.error("Campaign name is required.");
      return;
    }
    if (editFormData.platforms.length === 0) {
      message.error("Select at least one target platform.");
      return;
    }

    const campaignId = editingCampaign._id || editingCampaign.id;
    setSavingEdit(true);

    const payload = {
      name: editFormData.name.trim(),
      description: editFormData.description.trim(),
      category: editFormData.category.trim(),
      budget: {
        min: Number(editFormData.minBudget) || 0,
        max: Number(editFormData.maxBudget) || Number(editFormData.minBudget) || 0,
      },
      platforms: editFormData.platforms,
      contentTypes: editFormData.contentTypes,
      requirements: editFormData.requirements.trim(),
      targetAudience: editFormData.targetAudience.trim(),
      startDate: editFormData.startDate || undefined,
      endDate: editFormData.endDate || undefined,
      applicationDeadline: editFormData.applicationDeadline || undefined,
      status: editFormData.status,
    };

    try {
      const response = await axios.put(
        API_PATHS.CAMPAIGN.BY_ID(campaignId),
        payload,
        { withCredentials: true }
      );

      if (response.data?.success) {
        const updated = response.data.data;
        setCampaigns((prev) =>
          prev.map((c) => ((c._id || c.id) === campaignId ? { ...c, ...updated } : c))
        );
        if (selectedCampaign && (selectedCampaign._id || selectedCampaign.id) === campaignId) {
          setSelectedCampaign((prev) => ({ ...prev, ...updated }));
        }
        message.success("Campaign updated successfully!");
        setEditingCampaign(null);
      } else {
        message.error(response.data?.message || "Failed to update campaign.");
      }
    } catch (err) {
      console.error("Error updating campaign:", err);
      message.error(err.response?.data?.message || "Update failed. Try again.");
    } finally {
      setSavingEdit(false);
    }
  };

  // Quick Status Toggle (from detail modal)
  const handleQuickStatusChange = async (campaignId, newStatus) => {
    try {
      const response = await axios.put(
        API_PATHS.CAMPAIGN.BY_ID(campaignId),
        { status: newStatus },
        { withCredentials: true }
      );
      if (response.data?.success) {
        setCampaigns((prev) =>
          prev.map((c) => ((c._id || c.id) === campaignId ? { ...c, status: newStatus } : c))
        );
        if (selectedCampaign && (selectedCampaign._id || selectedCampaign.id) === campaignId) {
          setSelectedCampaign((prev) => ({ ...prev, status: newStatus }));
        }
        message.success(`Campaign status updated to ${newStatus}`);
      }
    } catch (err) {
      message.error("Failed to update status.");
    }
  };

  // Filtered campaigns
  const filteredCampaigns = useMemo(() => {
    return campaigns.filter((camp) => {
      const matchesStatus =
        statusFilter === "all" ||
        (camp.status || "draft").toLowerCase() === statusFilter.toLowerCase();

      const searchLower = searchTerm.toLowerCase();
      const matchesSearch =
        !searchTerm ||
        (camp.name || camp.title || "").toLowerCase().includes(searchLower) ||
        (camp.category || "").toLowerCase().includes(searchLower) ||
        (camp.description || "").toLowerCase().includes(searchLower) ||
        (camp.platforms || []).some((p) => p.toLowerCase().includes(searchLower));

      const matchesPlatform =
        selectedPlatform === "all" ||
        (camp.platforms || []).some((p) => p.toLowerCase() === selectedPlatform.toLowerCase());

      return matchesStatus && matchesSearch && matchesPlatform;
    });
  }, [campaigns, statusFilter, searchTerm, selectedPlatform]);

  // Aggregate Stats
  const stats = useMemo(() => {
    let totalBudgetSum = 0;
    campaigns.forEach((c) => {
      totalBudgetSum += Number(c.budget?.max || c.budget?.min || 0);
    });

    return {
      total: campaigns.length,
      active: campaigns.filter((c) => (c.status || "draft") === "active").length,
      draft: campaigns.filter((c) => (c.status || "draft") === "draft").length,
      completed: campaigns.filter((c) => (c.status || "draft") === "completed").length,
      totalBudget: totalBudgetSum,
    };
  }, [campaigns]);

  // Status badge styling helper
  const getStatusBadge = (status = "draft") => {
    switch (status.toLowerCase()) {
      case "active":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "draft":
        return "bg-slate-100 text-slate-700 border-slate-300";
      case "paused":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "completed":
        return "bg-blue-50 text-blue-700 border-blue-200";
      default:
        return "bg-slate-100 text-slate-600 border-slate-200";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/70 pb-20 font-sans text-slate-900">
      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        
        {/* Brand Spotlight Hero Header Banner */}
        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 shadow-xs relative overflow-hidden">
          {/* Subtle Ambient Backlight Glows */}
          <div className="absolute top-0 right-0 w-80 h-full bg-gradient-to-l from-red-50/70 via-rose-50/40 to-transparent pointer-events-none" />
          <div className="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-red-600 via-rose-600 to-red-500" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            {/* Left: Brand Identity Info */}
            <div className="flex items-start sm:items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-red-600 via-rose-600 to-red-500 text-white font-black text-xl flex items-center justify-center shadow-md shadow-red-600/20 ring-4 ring-rose-50 shrink-0">
                {user?.name ? user.name.substring(0, 2).toUpperCase() : "MD"}
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-950">
                    {user?.name || "Official Brand"}
                  </h1>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                    <CheckCircleFilled className="text-xs text-emerald-500" />
                    Verified Brand Partner
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 font-normal">
                  Manage active marketplace briefs, review submissions, and track influencer partnerships
                </p>
              </div>
            </div>

            {/* Right: Quick Action Controls */}
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/brand/applications"
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-700 hover:text-slate-950 bg-slate-100/80 hover:bg-slate-200/70 border border-slate-200/90 transition-all flex items-center gap-2 shadow-2xs"
              >
                <UsergroupAddOutlined className="text-rose-600" />
                <span>Review Applications</span>
              </Link>
              <Link
                to="/brand/create-campaign"
                className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 shadow-md shadow-red-600/25 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2"
              >
                <PlusOutlined className="text-xs" />
                <span>Launch New Campaign</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Dynamic Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Total */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md transition-all flex items-center justify-between group">
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Total Campaigns
              </span>
              <span className="text-2xl sm:text-3xl font-black text-slate-950 mt-1 block">
                {stats.total}
              </span>
              <span className="text-[11px] text-slate-500 font-medium">
                Created on Platform
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-red-50 group-hover:bg-red-600 text-red-600 group-hover:text-white flex items-center justify-center font-bold text-lg transition-colors shadow-2xs">
              <FundProjectionScreenOutlined />
            </div>
          </div>

          {/* Card 2: Live Active */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md transition-all flex items-center justify-between group">
            <div>
              <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider block">
                Live & Active
              </span>
              <span className="text-2xl sm:text-3xl font-black text-emerald-700 mt-1 block">
                {stats.active}
              </span>
              <span className="text-[11px] text-slate-500 font-medium flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Open for Creators
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 group-hover:bg-emerald-600 text-emerald-600 group-hover:text-white flex items-center justify-center font-bold text-lg transition-colors shadow-2xs">
              <RocketOutlined />
            </div>
          </div>

          {/* Card 3: Drafts */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md transition-all flex items-center justify-between group">
            <div>
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                Draft Briefs
              </span>
              <span className="text-2xl sm:text-3xl font-black text-slate-700 mt-1 block">
                {stats.draft}
              </span>
              <span className="text-[11px] text-slate-400 font-medium">
                Not Published Yet
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-slate-100 group-hover:bg-slate-800 text-slate-700 group-hover:text-white flex items-center justify-center font-bold text-lg transition-colors shadow-2xs">
              <FileTextOutlined />
            </div>
          </div>

          {/* Card 4: Total Budget Value */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md transition-all flex items-center justify-between group">
            <div>
              <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider block">
                Committed Budget
              </span>
              <span className="text-2xl sm:text-3xl font-black text-slate-950 mt-1 block">
                ${stats.totalBudget.toLocaleString()}
              </span>
              <span className="text-[11px] text-slate-500 font-medium">
                Across all listings
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-blue-50 group-hover:bg-blue-600 text-blue-600 group-hover:text-white flex items-center justify-center font-bold text-lg transition-colors shadow-2xs">
              <DollarOutlined />
            </div>
          </div>
        </div>

        {/* Filter & Control Bar */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            {/* Status Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: "all", label: `All (${campaigns.length})` },
                { id: "active", label: `Active (${stats.active})` },
                { id: "draft", label: `Drafts (${stats.draft})` },
                { id: "completed", label: `Completed (${stats.completed})` },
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

            {/* Search and View Toggle */}
            <div className="flex items-center gap-2.5">
              {/* Search Box */}
              <div className="relative flex-1 sm:w-72">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <SearchOutlined className="text-xs" />
                </span>
                <input
                  type="text"
                  placeholder="Search by title, niche, platform..."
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

              {/* Platform Filter Dropdown */}
              <select
                value={selectedPlatform}
                onChange={(e) => setSelectedPlatform(e.target.value)}
                className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 shadow-2xs cursor-pointer"
              >
                <option value="all">All Channels</option>
                {ALL_PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>

              {/* View Grid/List toggle */}
              <div className="inline-flex rounded-xl border border-slate-200 p-0.5 bg-slate-100/90 shrink-0">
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
              onClick={fetchMyCampaigns}
              className="px-3 py-1 bg-red-600 text-white text-xs font-bold rounded-lg hover:bg-red-700"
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
                  <div className="h-5 w-16 bg-slate-200 rounded-full" />
                </div>
                <div className="h-5 w-3/4 bg-slate-200 rounded" />
                <div className="h-12 w-full bg-slate-100 rounded-xl" />
                <div className="flex gap-2">
                  <div className="h-6 w-16 bg-slate-100 rounded-lg" />
                  <div className="h-6 w-16 bg-slate-100 rounded-lg" />
                </div>
                <div className="pt-3 border-t border-slate-100 flex justify-between">
                  <div className="h-4 w-20 bg-slate-200 rounded" />
                  <div className="h-4 w-20 bg-slate-200 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredCampaigns.length === 0 ? (
          /* Empty State */
          <div className="bg-white border border-slate-200/90 rounded-3xl p-12 text-center shadow-xs">
            <div className="w-16 h-16 bg-rose-50 text-red-600 rounded-2xl flex items-center justify-center mx-auto mb-4 text-2xl shadow-xs">
              <FundProjectionScreenOutlined />
            </div>
            <h3 className="text-lg font-black text-slate-900 mb-1">
              {searchTerm || statusFilter !== "all" || selectedPlatform !== "all"
                ? "No matching campaigns found"
                : "No campaigns created yet"}
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto mb-6 leading-relaxed">
              {searchTerm || statusFilter !== "all" || selectedPlatform !== "all"
                ? "Try clearing filters or search queries to view your campaigns."
                : "Launch high-converting creator campaigns and start matching with verified talent today."}
            </p>
            {searchTerm || statusFilter !== "all" || selectedPlatform !== "all" ? (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setStatusFilter("all");
                  setSelectedPlatform("all");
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
                <PlusOutlined className="text-xs" />
                <span>Create Your First Campaign</span>
              </Link>
            )}
          </div>
        ) : viewMode === "grid" ? (
          /* Grid View */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCampaigns.map((campaign) => {
              const campId = campaign._id || campaign.id;
              const isDeleting = deletingId === campId;
              const minBud = campaign.budget?.min || 0;
              const maxBud = campaign.budget?.max || minBud;

              return (
                <div
                  key={campId}
                  onClick={() => setSelectedCampaign(campaign)}
                  className="bg-white border border-slate-200/90 hover:border-slate-300 rounded-2xl hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden cursor-pointer relative group"
                >
                  {/* Top Colored Accent Stripe */}
                  <div className="h-1.5 bg-gradient-to-r from-red-600 via-rose-600 to-red-500 group-hover:h-2 transition-all duration-300" />

                  {/* Card Main Body */}
                  <div className="p-5 sm:p-6 pb-4">
                    {/* Header: Category & Status Badge */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200/80 truncate">
                        {campaign.category || "General"}
                      </span>
                      <span
                        className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider border capitalize ${getStatusBadge(
                          campaign.status
                        )}`}
                      >
                        {campaign.status || "Draft"}
                      </span>
                    </div>

                    {/* Campaign Title */}
                    <h3 className="font-extrabold text-slate-950 text-base mb-2 line-clamp-2 leading-snug group-hover:text-red-600 transition-colors">
                      {campaign.name || campaign.title || "Untitled Campaign"}
                    </h3>

                    {/* Description Snippet */}
                    <p className="text-xs text-slate-500 line-clamp-2 mb-4 leading-relaxed font-normal">
                      {campaign.description || "No description provided."}
                    </p>

                    {/* Platform Badges with SVGs */}
                    <div className="flex flex-wrap items-center gap-1.5 mb-3">
                      {(campaign.platforms || []).length > 0 ? (
                        campaign.platforms.map((p) => (
                          <span
                            key={p}
                            className="inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1 bg-slate-50 border border-slate-200/80 rounded-lg font-bold text-slate-800 shadow-2xs"
                          >
                            {getPlatformIcon(p)}
                            <span>{p}</span>
                          </span>
                        ))
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">No channels specified</span>
                      )}
                    </div>

                    {/* Deliverable snippet tags */}
                    {(campaign.contentTypes || []).length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-2">
                        {campaign.contentTypes.slice(0, 2).map((c) => (
                          <span
                            key={c}
                            className="text-[10px] px-2 py-0.5 bg-slate-100/90 text-slate-600 rounded-md font-medium truncate max-w-[170px]"
                          >
                            • {c}
                          </span>
                        ))}
                        {campaign.contentTypes.length > 2 && (
                          <span className="text-[10px] px-1.5 py-0.5 bg-slate-100 text-slate-500 rounded font-bold">
                            +{campaign.contentTypes.length - 2} more
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Card Bottom Meta & Quick Action Buttons */}
                  <div className="bg-slate-50/80 border-t border-slate-100 p-4 sm:px-5">
                    {/* Budget & Deadline Row */}
                    <div className="flex items-center justify-between text-xs mb-3">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">
                          Budget Range
                        </span>
                        <span className="font-extrabold text-emerald-600 text-sm">
                          {minBud > 0 || maxBud > 0
                            ? minBud === maxBud
                              ? `$${minBud}`
                              : `$${minBud} - $${maxBud}`
                            : "Negotiable"}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">
                          Deadline
                        </span>
                        <span className="font-bold text-slate-700">
                          {campaign.applicationDeadline
                            ? new Date(campaign.applicationDeadline).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })
                            : "Open"}
                        </span>
                      </div>
                    </div>

                    {/* Action Buttons Row */}
                    <div className="flex items-center justify-between pt-2.5 border-t border-slate-200/70">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedCampaign(campaign);
                        }}
                        className="text-xs font-bold text-slate-700 hover:text-red-600 transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        <EyeOutlined className="text-slate-400 group-hover:text-red-500" />
                        <span>Inspect Brief</span>
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => handleOpenEdit(campaign, e)}
                          className="p-1.5 rounded-lg text-slate-600 hover:text-slate-950 hover:bg-slate-200/70 transition-colors cursor-pointer text-xs font-bold inline-flex items-center gap-1"
                          title="Edit Campaign"
                        >
                          <EditOutlined className="text-sm text-slate-600" />
                          <span>Edit</span>
                        </button>

                        <Popconfirm
                          title="Delete Campaign?"
                          description="Are you sure you want to permanently delete this campaign?"
                          onConfirm={(e) => handleDeleteCampaign(campId, e)}
                          okText="Yes, Delete"
                          cancelText="Cancel"
                          okButtonProps={{ danger: true }}
                        >
                          <button
                            type="button"
                            onClick={(e) => e.stopPropagation()}
                            disabled={isDeleting}
                            className="p-1.5 rounded-lg text-rose-600 hover:text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer text-xs disabled:opacity-50"
                            title="Delete Campaign"
                          >
                            <DeleteOutlined className="text-sm" />
                          </button>
                        </Popconfirm>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* List / Table View */
          <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-50 border-b border-slate-200/80 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="py-3.5 px-4">Campaign Title</th>
                    <th className="py-3.5 px-4">Niche</th>
                    <th className="py-3.5 px-4">Platforms</th>
                    <th className="py-3.5 px-4">Budget Range</th>
                    <th className="py-3.5 px-4">Deadline</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {filteredCampaigns.map((campaign) => {
                    const campId = campaign._id || campaign.id;
                    const minBud = campaign.budget?.min || 0;
                    const maxBud = campaign.budget?.max || minBud;

                    return (
                      <tr
                        key={campId}
                        onClick={() => setSelectedCampaign(campaign)}
                        className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                      >
                        <td className="py-3.5 px-4 font-bold text-slate-900 max-w-xs truncate">
                          {campaign.name || campaign.title || "Untitled"}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600">
                          <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 text-[10px] font-bold border border-rose-200/70">
                            {campaign.category || "General"}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-1">
                            {(campaign.platforms || []).map((p) => (
                              <span key={p} title={p} className="p-1 rounded bg-slate-100">
                                {getPlatformIcon(p)}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-bold text-emerald-600">
                          {minBud > 0 || maxBud > 0
                            ? minBud === maxBud
                              ? `$${minBud}`
                              : `$${minBud} - $${maxBud}`
                            : "Negotiable"}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600">
                          {campaign.applicationDeadline
                            ? new Date(campaign.applicationDeadline).toLocaleDateString()
                            : "Open"}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider border capitalize ${getStatusBadge(
                              campaign.status
                            )}`}
                          >
                            {campaign.status || "Draft"}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSelectedCampaign(campaign)}
                              className="p-1.5 text-slate-600 hover:text-red-600 hover:bg-slate-100 rounded cursor-pointer"
                              title="View"
                            >
                              <EyeOutlined />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => handleOpenEdit(campaign, e)}
                              className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded cursor-pointer"
                              title="Edit"
                            >
                              <EditOutlined />
                            </button>
                            <Popconfirm
                              title="Delete Campaign?"
                              onConfirm={(e) => handleDeleteCampaign(campId, e)}
                              okText="Delete"
                              cancelText="Cancel"
                              okButtonProps={{ danger: true }}
                            >
                              <button
                                type="button"
                                className="p-1.5 text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded cursor-pointer"
                                title="Delete"
                              >
                                <DeleteOutlined />
                              </button>
                            </Popconfirm>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* ===================== FULL DETAIL INSPECTION MODAL ===================== */}
      {selectedCampaign && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 animate-scale-in overflow-hidden">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex items-start justify-between gap-4 bg-slate-50/50">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] px-2.5 py-0.5 rounded-full font-bold bg-rose-50 text-rose-700 border border-rose-200/80">
                    {selectedCampaign.category || "General"}
                  </span>
                  <span
                    className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider border capitalize ${getStatusBadge(
                      selectedCampaign.status
                    )}`}
                  >
                    {selectedCampaign.status || "Draft"}
                  </span>
                </div>
                <h2 className="text-xl font-extrabold text-slate-950 tracking-tight leading-snug">
                  {selectedCampaign.name || selectedCampaign.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCampaign(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center text-sm font-bold transition-colors cursor-pointer"
              >
                <CloseOutlined />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-6 overflow-y-auto space-y-5 text-xs text-slate-700">
              {/* Quick Status Control Ribbon */}
              <div className="p-3 bg-slate-100/90 rounded-2xl flex flex-wrap items-center justify-between gap-3 border border-slate-200/70">
                <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <ClockCircleOutlined />
                  <span>Update Live Status:</span>
                </span>
                <div className="flex items-center gap-1.5">
                  {["active", "draft", "paused", "completed"].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() =>
                        handleQuickStatusChange(
                          selectedCampaign._id || selectedCampaign.id,
                          st
                        )
                      }
                      className={`px-3 py-1 rounded-lg text-xs font-bold capitalize transition-all cursor-pointer ${
                        (selectedCampaign.status || "draft").toLowerCase() === st
                          ? "bg-slate-900 text-white shadow-2xs"
                          : "bg-white text-slate-600 hover:bg-slate-200 border border-slate-200/80"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div>
                <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] mb-1.5 flex items-center gap-1.5">
                  <FileTextOutlined className="text-red-500" />
                  <span>Campaign Mission & Description</span>
                </h4>
                <p className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 text-slate-700 leading-relaxed whitespace-pre-line text-xs font-normal">
                  {selectedCampaign.description || "No description provided."}
                </p>
              </div>

              {/* Channels & Deliverables Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80">
                  <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] mb-2">
                    Target Channels
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {(selectedCampaign.platforms || []).map((p) => (
                      <span
                        key={p}
                        className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-800 shadow-2xs"
                      >
                        {getPlatformIcon(p)}
                        <span>{p}</span>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80">
                  <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] mb-2">
                    Deliverable Formats
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {(selectedCampaign.contentTypes || []).map((c) => (
                      <span
                        key={c}
                        className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-700 shadow-2xs"
                      >
                        • {c}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Budget & Timeline */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-200/80">
                <div>
                  <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px] block">
                    Budget Compensation
                  </span>
                  <span className="font-black text-emerald-600 text-sm mt-0.5 block">
                    ${selectedCampaign.budget?.min || 0} - $
                    {selectedCampaign.budget?.max || selectedCampaign.budget?.min || 0}
                  </span>
                </div>
                <div>
                  <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px] block">
                    Application Deadline
                  </span>
                  <span className="font-bold text-slate-800 text-xs mt-0.5 block">
                    {selectedCampaign.applicationDeadline
                      ? new Date(selectedCampaign.applicationDeadline).toLocaleDateString()
                      : "Open Deadline"}
                  </span>
                </div>
                <div>
                  <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px] block">
                    Campaign Timeline
                  </span>
                  <span className="font-bold text-slate-800 text-xs mt-0.5 block">
                    {selectedCampaign.startDate
                      ? `${new Date(selectedCampaign.startDate).toLocaleDateString()} → ${
                          selectedCampaign.endDate
                            ? new Date(selectedCampaign.endDate).toLocaleDateString()
                            : "Ongoing"
                        }`
                      : "Flexible Schedule"}
                  </span>
                </div>
              </div>

              {/* Audience Demographics */}
              {selectedCampaign.targetAudience && (
                <div>
                  <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] mb-1.5">
                    Target Audience Demographics
                  </h4>
                  <p className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 text-slate-700">
                    {selectedCampaign.targetAudience}
                  </p>
                </div>
              )}

              {/* Rules & Guidelines */}
              {selectedCampaign.requirements && (
                <div>
                  <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] mb-1.5">
                    Guidelines, Rules & Mandatory Tags
                  </h4>
                  <p className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 text-slate-700 leading-relaxed whitespace-pre-line font-mono text-[11px]">
                    {selectedCampaign.requirements}
                  </p>
                </div>
              )}

              {/* Campaign Deliverables & Social Wall */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FireOutlined className="text-red-500 text-sm" />
                    <h4 className="font-extrabold text-slate-950 uppercase tracking-wider text-[11px]">
                      Campaign Deliverables & Social Wall
                    </h4>
                    {campaignDeliverables.length > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                        {campaignDeliverables.length}{" "}
                        {campaignDeliverables.length === 1 ? "Post" : "Posts"}
                      </span>
                    )}
                  </div>
                  {loadingDeliverables && (
                    <span className="text-[10px] text-slate-400 font-medium">
                      Loading deliverable posts...
                    </span>
                  )}
                </div>

                <SocialWall
                  items={campaignDeliverables}
                  title="Campaign Deliverables Feed"
                  subtitle="Live video and post embeds submitted across collaborations for this campaign brief"
                  showControls={true}
                />
              </div>
            </div>

            {/* Modal Footer Actions */}
            <div className="p-5 border-t border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-3">
              <Link
                to={`/brand/applications?campaignId=${selectedCampaign._id || selectedCampaign.id}`}
                className="text-xs font-bold text-rose-600 hover:text-rose-700 flex items-center gap-1.5"
              >
                <UsergroupAddOutlined />
                <span>View Creator Applications for this campaign →</span>
              </Link>

              <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={() => {
                    const camp = selectedCampaign;
                    setSelectedCampaign(null);
                    handleOpenEdit(camp);
                  }}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <EditOutlined />
                  <span>Edit Full Brief</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================== IN-PLACE EDIT CAMPAIGN MODAL ===================== */}
      {editingCampaign && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 animate-scale-in overflow-hidden">
            {/* Edit Header */}
            <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center font-bold text-base shadow-xs">
                  <EditOutlined />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-slate-950 tracking-tight">
                    Edit Campaign Brief
                  </h2>
                  <p className="text-xs text-slate-500">
                    Update parameters, budget, dates, and creator requirements
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setEditingCampaign(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center text-sm font-bold cursor-pointer"
              >
                <CloseOutlined />
              </button>
            </div>

            {/* Edit Form Body */}
            <div className="p-6 overflow-y-auto space-y-5 text-xs text-slate-700">
              {/* Campaign Title */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Campaign Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={editFormData.name}
                  onChange={(e) =>
                    setEditFormData((p) => ({ ...p, name: e.target.value }))
                  }
                  className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 shadow-2xs"
                />
              </div>

              {/* Niche / Category */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Niche / Category
                </label>
                <input
                  type="text"
                  list="edit-category-suggestions"
                  value={editFormData.category}
                  onChange={(e) =>
                    setEditFormData((p) => ({ ...p, category: e.target.value }))
                  }
                  placeholder="Select preset or type custom..."
                  className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 shadow-2xs"
                />
                <datalist id="edit-category-suggestions">
                  {SUGGESTED_CATEGORIES.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {SUGGESTED_CATEGORIES.slice(0, 8).map((cat) => (
                    <button
                      type="button"
                      key={cat}
                      onClick={() =>
                        setEditFormData((p) => ({ ...p, category: cat }))
                      }
                      className={`text-[10px] px-2.5 py-1 rounded-lg border transition-all cursor-pointer font-semibold ${
                        editFormData.category === cat
                          ? "bg-red-50 border-red-300 text-red-700 font-bold"
                          : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Description & Goals
                </label>
                <textarea
                  rows={4}
                  value={editFormData.description}
                  onChange={(e) =>
                    setEditFormData((p) => ({
                      ...p,
                      description: e.target.value,
                    }))
                  }
                  className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 text-xs font-normal focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 shadow-2xs leading-relaxed"
                />
              </div>

              {/* Platforms */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  Target Channels
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {ALL_PLATFORMS.map((plat) => {
                    const isSelected = editFormData.platforms?.includes(plat);
                    return (
                      <button
                        type="button"
                        key={plat}
                        onClick={() => handleToggleEditPlatform(plat)}
                        className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                          isSelected
                            ? "bg-red-50/80 border-red-500 text-red-900 ring-2 ring-red-500/20 shadow-2xs"
                            : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        {getPlatformIcon(plat)}
                        <span className="truncate">{plat}</span>
                        {isSelected && (
                          <span className="ml-auto text-red-600 text-xs">✓</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Deliverables */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Content Deliverables
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2.5">
                  {SUGGESTED_DELIVERABLES.map((deliv) => {
                    const isSelected = editFormData.contentTypes?.includes(deliv);
                    return (
                      <button
                        type="button"
                        key={deliv}
                        onClick={() => handleToggleEditDeliverable(deliv)}
                        className={`text-[11px] px-3 py-1 rounded-full border transition-all cursor-pointer font-semibold ${
                          isSelected
                            ? "bg-slate-900 text-white border-slate-900 shadow-2xs"
                            : "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200"
                        }`}
                      >
                        {isSelected ? "✓ " : "+ "}
                        {deliv}
                      </button>
                    );
                  })}
                </div>

                {/* Custom deliverable adder */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Add custom format..."
                    value={customDeliverable}
                    onChange={(e) => setCustomDeliverable(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddCustomDeliverable();
                      }
                    }}
                    className="flex-1 px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomDeliverable}
                    className="px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Budget Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Min Budget ($)
                  </label>
                  <input
                    type="number"
                    value={editFormData.minBudget}
                    onChange={(e) =>
                      setEditFormData((p) => ({
                        ...p,
                        minBudget: e.target.value,
                      }))
                    }
                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Max Budget ($)
                  </label>
                  <input
                    type="number"
                    value={editFormData.maxBudget}
                    onChange={(e) =>
                      setEditFormData((p) => ({
                        ...p,
                        maxBudget: e.target.value,
                      }))
                    }
                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold"
                  />
                </div>
              </div>

              {/* Timeline Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Deadline
                  </label>
                  <input
                    type="date"
                    value={editFormData.applicationDeadline}
                    onChange={(e) =>
                      setEditFormData((p) => ({
                        ...p,
                        applicationDeadline: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={editFormData.startDate}
                    onChange={(e) =>
                      setEditFormData((p) => ({
                        ...p,
                        startDate: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={editFormData.endDate}
                    onChange={(e) =>
                      setEditFormData((p) => ({
                        ...p,
                        endDate: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium"
                  />
                </div>
              </div>

              {/* Status Selector */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Publishing Status
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {["active", "draft", "paused", "completed"].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() =>
                        setEditFormData((p) => ({ ...p, status: st }))
                      }
                      className={`py-2 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer ${
                        editFormData.status === st
                          ? "bg-slate-900 text-white shadow-2xs"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Guidelines */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Guidelines & Mandatory Rules
                </label>
                <textarea
                  rows={4}
                  value={editFormData.requirements}
                  onChange={(e) =>
                    setEditFormData((p) => ({
                      ...p,
                      requirements: e.target.value,
                    }))
                  }
                  className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono"
                />
              </div>
            </div>

            {/* Edit Footer */}
            <div className="p-5 border-t border-slate-100 bg-slate-50/50 flex items-center justify-end">
              <button
                type="button"
                onClick={handleSaveEdit}
                disabled={savingEdit}
                className="px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 shadow-md shadow-red-600/25 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {savingEdit ? (
                  <span>Saving...</span>
                ) : (
                  <>
                    <CheckOutlined className="text-xs" />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Campaigns;
