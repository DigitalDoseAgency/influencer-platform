import React, { useState, useEffect, useMemo } from "react";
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
  DollarCircleOutlined,
  CalendarOutlined,
  SendOutlined,
  SearchOutlined,
  CheckCircleFilled,
  WarningOutlined,
  ShopOutlined,
  TagOutlined,
  CloseOutlined,
  FileTextOutlined,
  LinkOutlined,
} from "@ant-design/icons";

const PLATFORM_ICONS = {
  instagram: {
    icon: <InstagramOutlined className="text-pink-500 text-xs" />,
    label: "Instagram",
    color: "text-pink-700 bg-pink-50 border-pink-200",
  },
  youtube: {
    icon: <YoutubeOutlined className="text-red-500 text-xs" />,
    label: "YouTube",
    color: "text-red-700 bg-red-50 border-red-200",
  },
  linkedin: {
    icon: <LinkedinOutlined className="text-blue-500 text-xs" />,
    label: "LinkedIn",
    color: "text-blue-700 bg-blue-50 border-blue-200",
  },
  facebook: {
    icon: <FacebookOutlined className="text-indigo-500 text-xs" />,
    label: "Facebook",
    color: "text-indigo-700 bg-indigo-50 border-indigo-200",
  },
};

const getPlatformInfo = (name = "") => {
  const key = String(name).toLowerCase().trim();
  for (const [k, val] of Object.entries(PLATFORM_ICONS)) {
    if (key.includes(k)) return val;
  }
  return {
    icon: <GlobalOutlined className="text-slate-500 text-xs" />,
    label: name || "Social",
    color: "text-slate-700 bg-slate-100 border-slate-200",
  };
};

// Helper to format budget safely whether it is a number or object { min, max }
const formatBudget = (budget) => {
  if (!budget) return "Negotiable";
  if (typeof budget === "number") return `$${budget.toLocaleString()}`;
  if (typeof budget === "object") {
    const rawMin = Number(budget.min) || 0;
    const rawMax = Number(budget.max) || 0;
    const min = rawMin > 0 && rawMax > 0 ? Math.min(rawMin, rawMax) : (rawMin || rawMax || 0);
    const max = rawMin > 0 && rawMax > 0 ? Math.max(rawMin, rawMax) : (rawMax || rawMin || 0);
    if (min > 0 && max > 0) {
      return min === max
        ? `$${min.toLocaleString()}`
        : `$${min.toLocaleString()} - $${max.toLocaleString()}`;
    }
    if (min > 0) return `From $${min.toLocaleString()}`;
    if (max > 0) return `Up to $${max.toLocaleString()}`;
    return "Negotiable";
  }
  return String(budget);
};

const Campaings = () => {
  const { user } = useAuthStore();

  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedPlatform, setSelectedPlatform] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  // Selected campaign for detail / apply modal
  const [selectedCampaign, setSelectedCampaign] = useState(null);

  // Application submission state inside modal
  const [applyData, setApplyData] = useState({
    pitch: "",
    proposedDeliverables: "",
    proposedPrice: "",
  });
  const [submittingApply, setSubmittingApply] = useState(false);
  const [applyError, setApplyError] = useState("");

  // Fetch all campaigns
  const fetchCampaigns = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await axios.get(API_PATHS.CAMPAIGN.EXPLORE, {
        withCredentials: true,
      });

      if (response.data?.success) {
        setCampaigns(response.data.data || []);
      } else {
        setError(response.data?.message || "Failed to load campaigns.");
      }
    } catch (err) {
      console.error("Error fetching campaigns:", err);
      setError(
        err.response?.data?.message ||
          "Could not fetch marketplace campaigns. Please check your connection."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  // Track which campaigns the influencer already applied to
  const [myApplications, setMyApplications] = useState([]);
  useEffect(() => {
    const fetchMyApps = async () => {
      try {
        const res = await axios.get(API_PATHS.CAMPAIGN.MY_APPLICATIONS, {
          withCredentials: true,
        });
        if (res.data?.success) {
          setMyApplications(res.data.data || []);
        }
      } catch (err) {
        console.warn("Could not load influencer applications:", err);
      }
    };
    fetchMyApps();
  }, []);

  const appliedCampaignIds = useMemo(() => {
    const set = new Set();
    myApplications.forEach((app) => {
      const cId = app.campaignId?._id || app.campaignId || app.campaign?._id;
      if (cId) set.add(String(cId));
    });
    return set;
  }, [myApplications]);

  // Extract unique categories
  const availableCategories = useMemo(() => {
    const set = new Set();
    campaigns.forEach((c) => {
      if (c.category) set.add(c.category);
    });
    return Array.from(set);
  }, [campaigns]);

  // Filter and Sort Campaigns
  const filteredCampaigns = useMemo(() => {
    return campaigns
      .filter((camp) => {
        // Status filter: Only published / active
        const st = (camp.status || "published").toLowerCase();
        if (st === "draft" || st === "archived") return false;

        // Search Term
        if (searchTerm.trim()) {
          const query = searchTerm.toLowerCase().trim();
          const title = (camp.name || camp.title || "").toLowerCase();
          const brand = (
            camp.brandId?.name ||
            camp.brand_name ||
            camp.companyName ||
            ""
          ).toLowerCase();
          const desc = (camp.description || "").toLowerCase();
          const cat = (camp.category || "").toLowerCase();

          const matches =
            title.includes(query) ||
            brand.includes(query) ||
            desc.includes(query) ||
            cat.includes(query);

          if (!matches) return false;
        }

        // Category Filter
        if (selectedCategory !== "all") {
          if (
            (camp.category || "").toLowerCase() !==
            selectedCategory.toLowerCase()
          ) {
            return false;
          }
        }

        // Platform Filter
        if (selectedPlatform !== "all") {
          const platforms = (camp.platforms || []).map((p) =>
            p.toLowerCase()
          );
          if (!platforms.some((p) => p.includes(selectedPlatform.toLowerCase()))) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "budget_high") {
          const aMax = a.budget?.max || a.budget?.min || 0;
          const bMax = b.budget?.max || b.budget?.min || 0;
          return bMax - aMax;
        }
        if (sortBy === "deadline") {
          if (!a.applicationDeadline) return 1;
          if (!b.applicationDeadline) return -1;
          return (
            new Date(a.applicationDeadline) - new Date(b.applicationDeadline)
          );
        }
        // Default: newest
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      });
  }, [campaigns, searchTerm, selectedCategory, selectedPlatform, sortBy]);

  // Format deadline badge
  const getDeadlineBadge = (deadlineStr) => {
    if (!deadlineStr)
      return { text: "Open", color: "bg-slate-100 text-slate-600" };
    const deadline = new Date(deadlineStr);
    const now = new Date();
    const diffDays = Math.ceil((deadline - now) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { text: "Closed", color: "bg-red-50 text-red-700 border-red-200" };
    }
    if (diffDays === 0) {
      return {
        text: "Closes Today",
        color: "bg-amber-100 text-amber-800 border-amber-300 font-bold",
      };
    }
    if (diffDays <= 3) {
      return {
        text: `${diffDays}d left`,
        color: "bg-amber-50 text-amber-700 border-amber-200 font-bold",
      };
    }
    return {
      text: deadline.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      }),
      color: "bg-slate-100 text-slate-700 border-slate-200",
    };
  };

  // Open apply modal
  const handleOpenModal = (camp) => {
    setSelectedCampaign(camp);
    const minBud = Number(camp.budget?.min) || 0;
    const maxBud = Number(camp.budget?.max) || minBud;
    const defaultPrice = minBud > 0 ? minBud : maxBud > 0 ? maxBud : "";

    setApplyData({
      pitch: "",
      proposedDeliverables: (camp.contentTypes || []).join(", "),
      proposedPrice: defaultPrice ? String(defaultPrice) : "",
    });
    setApplyError("");
  };

  // Submit Application Pitch
  const handleApplySubmit = async (e) => {
    e.preventDefault();
    if (!selectedCampaign) return;

    if (!applyData.pitch.trim()) {
      setApplyError(
        "Please write a short pitch to introduce your creative ideas.",
      );
      return;
    }

    const priceNum = Number(applyData.proposedPrice);
    if (isNaN(priceNum) || priceNum <= 0) {
      setApplyError("Please enter a valid proposed price quote greater than $0.");
      return;
    }

    const minBud = Number(selectedCampaign.budget?.min) || 0;
    const maxBud = Number(selectedCampaign.budget?.max) || 0;

    if (minBud > 0 && priceNum < minBud) {
      setApplyError(
        `Proposed price ($${priceNum.toLocaleString()}) cannot be below the campaign minimum budget of $${minBud.toLocaleString()}.`,
      );
      return;
    }

    if (maxBud > 0 && priceNum > maxBud) {
      setApplyError(
        `Proposed price ($${priceNum.toLocaleString()}) cannot exceed the campaign maximum budget of $${maxBud.toLocaleString()}.`,
      );
      return;
    }

    setSubmittingApply(true);
    setApplyError("");

    try {
      const campId = selectedCampaign._id || selectedCampaign.id;
      const res = await axios.post(
        API_PATHS.CAMPAIGN.APPLY(campId),
        {
          pitch: applyData.pitch.trim(),
          proposedDeliverables: applyData.proposedDeliverables.trim(),
          proposedPrice: priceNum,
        },
        { withCredentials: true },
      );

      if (res.data?.success) {
        message.success("Application submitted successfully to the brand!");
        setMyApplications((prev) => [
          ...prev,
          res.data.data || { campaignId: campId },
        ]);
        setSelectedCampaign(null);
      } else {
        setApplyError(res.data?.message || "Failed to submit application.");
      }
    } catch (err) {
      console.error("Apply error:", err);
      setApplyError(
        err.response?.data?.message ||
          "Failed to submit application. You might have already applied.",
      );
    } finally {
      setSubmittingApply(false);
    }
  };

  return (
    <div className="min-h-full pb-16 bg-slate-50 text-slate-900">
      {/* Header Banner */}
      <div className="bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-6 shadow-xs">
        <div className="w-full flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
              <span>Creator Hub</span>
              <span>/</span>
              <span className="text-red-600">Marketplace</span>
              <span>/</span>
              <span className="text-slate-800">Explore Campaigns</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
              <span>Explore Campaigns</span>
              <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                {campaigns.length} Opportunities
              </span>
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Browse paid brand collaborations, submit pitches, and secure
              sponsored partnerships.
            </p>
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-80">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <SearchOutlined className="text-sm" />
            </span>
            <input
              type="text"
              placeholder="Search by brand, keywords, niche..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-8 py-2.5 bg-white border border-slate-300 rounded text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all shadow-xs"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="w-full px-4 sm:px-6 lg:px-8 pt-6">
        {/* Filters Bar */}
        <div className="bg-white border border-slate-200 rounded p-4 mb-6 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          {/* Category Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 lg:pb-0 scrollbar-none">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === "all"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              All Categories
            </button>
            {availableCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-slate-900 text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Platform & Sort dropdowns */}
          <div className="flex items-center gap-3 self-end lg:self-auto shrink-0">
            {/* Platform Filter */}
            <select
              value={selectedPlatform}
              onChange={(e) => setSelectedPlatform(e.target.value)}
              className="px-3 py-1.5 bg-white border border-slate-300 rounded text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 cursor-pointer"
            >
              <option value="all">All Platforms</option>
              <option value="instagram">Instagram</option>
              <option value="youtube">YouTube</option>
              <option value="linkedin">LinkedIn</option>
              <option value="facebook">Facebook</option>
            </select>

            {/* Sort Dropdown */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-1.5 bg-white border border-slate-300 rounded text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 cursor-pointer"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="budget_high">Sort: Highest Budget</option>
              <option value="deadline">Sort: Closing Soon</option>
            </select>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 rounded bg-red-50 border border-red-200 text-red-800 flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-3 text-sm">
              <WarningOutlined className="text-red-600 text-lg" />
              <span>{error}</span>
            </div>
            <button
              onClick={fetchCampaigns}
              className="px-3 py-1 bg-red-600 text-white text-xs font-bold rounded hover:bg-red-700 cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading State Skeleton */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs animate-pulse space-y-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-200 rounded-full shrink-0" />
                  <div className="space-y-1.5 flex-1">
                    <div className="h-3.5 bg-slate-200 rounded w-24" />
                    <div className="h-3 bg-slate-100 rounded w-16" />
                  </div>
                  <div className="h-5 bg-slate-200 rounded-full w-14" />
                </div>
                <div className="h-5 bg-slate-200 rounded w-4/5" />
                <div className="h-12 bg-slate-100 rounded w-full" />
                <div className="pt-3 border-t border-slate-100 flex justify-between">
                  <div className="h-4 bg-slate-200 rounded w-20" />
                  <div className="h-7 bg-slate-200 rounded w-24" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredCampaigns.length === 0 ? (
          /* Empty State */
          <div className="bg-white border border-slate-200 rounded-lg p-12 text-center shadow-xs">
            <div className="w-16 h-16 bg-slate-100 text-slate-500 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
              <SearchOutlined className="text-2xl text-slate-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-1">
              No campaigns found
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto mb-6">
              {searchTerm ||
              selectedCategory !== "all" ||
              selectedPlatform !== "all"
                ? "No published campaigns match your current filters. Try resetting the search or category filters."
                : "There are currently no published campaigns in the marketplace. Check back soon for exciting new opportunities!"}
            </p>
            {(searchTerm ||
              selectedCategory !== "all" ||
              selectedPlatform !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setSelectedCategory("all");
                  setSelectedPlatform("all");
                }}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded transition-colors cursor-pointer"
              >
                Clear All Filters
              </button>
            )}
          </div>
        ) : (
          /* Campaigns Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCampaigns.map((camp) => {
              const campId = camp._id || camp.id;
              const brandName =
                camp.brandId?.name ||
                camp.brand_name ||
                camp.companyName ||
                "Brand Partner";
              const brandAvatar = camp.brandId?.profileImage;
              const minBud = camp.budget?.min || 0;
              const maxBud = camp.budget?.max || minBud;
              const deadlineBadge = getDeadlineBadge(camp.applicationDeadline);
              const isApplied = appliedCampaignIds.has(String(campId));

              return (
                <div
                  key={campId}
                  className="bg-white border border-slate-200 hover:border-slate-300 rounded-xl hover:shadow-md transition-all duration-200 flex flex-col justify-between overflow-hidden group"
                >
                  <div className="p-5 pb-3">
                    {/* Brand Info & Category */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {brandAvatar ? (
                          <img
                            src={brandAvatar}
                            alt={brandName}
                            className="w-9 h-9 rounded-full object-cover border border-slate-200"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center shrink-0">
                            {brandName.substring(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <h4 className="text-xs font-bold text-slate-900 truncate">
                            {brandName}
                          </h4>
                          <span className="text-[10px] text-slate-400 block truncate">
                            Verified Brand
                          </span>
                        </div>
                      </div>

                      <span className="text-[10px] px-2 py-0.5 rounded font-semibold bg-red-50 text-red-700 border border-red-200 shrink-0">
                        {camp.category || "General"}
                      </span>
                    </div>

                    {/* Campaign Title */}
                    <h3 className="font-bold text-slate-900 text-base mb-1.5 line-clamp-2 group-hover:text-red-600 transition-colors">
                      {camp.name || camp.title || "Untitled Campaign"}
                    </h3>

                    {/* Description Snippet */}
                    <p className="text-xs text-slate-600 line-clamp-2 mb-3">
                      {camp.description || "No description provided."}
                    </p>

                    {/* Platform Tags */}
                    <div className="flex flex-wrap items-center gap-1.5 mb-3">
                      {(camp.platforms || []).map((p) => {
                        const info = getPlatformInfo(p);
                        return (
                          <span
                            key={p}
                            className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded border font-medium ${info.color}`}
                          >
                            <span>{info.icon}</span>
                            <span>{p}</span>
                          </span>
                        );
                      })}
                    </div>

                    {/* Deliverable Tags snippet */}
                    {(camp.contentTypes || []).length > 0 && (
                      <div className="flex items-center gap-1 text-[11px] text-slate-500 overflow-hidden text-ellipsis whitespace-nowrap mb-2">
                        <span className="font-semibold text-slate-700">
                          Deliverables:
                        </span>
                        <span className="truncate">
                          {camp.contentTypes.join(", ")}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Card Footer: Budget, Deadline & CTA */}
                  <div className="bg-slate-50/80 border-t border-slate-100 p-4 pt-3 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">
                        Compensation
                      </span>
                      <span className="text-sm font-black text-emerald-600">
                        {minBud > 0 || maxBud > 0
                          ? minBud === maxBud
                            ? `$${minBud}`
                            : `$${minBud} - $${maxBud}`
                          : "Negotiable"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded border font-medium ${deadlineBadge.color}`}
                      >
                        {deadlineBadge.text}
                      </span>

                      <button
                        type="button"
                        disabled={isApplied}
                        onClick={() => !isApplied && handleOpenModal(camp)}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shadow-xs ${
                          isApplied
                            ? "bg-slate-200 text-slate-500 cursor-not-allowed border border-slate-300 opacity-75"
                            : "bg-red-600 hover:bg-red-700 active:bg-red-800 text-white shadow-red-600/20 cursor-pointer"
                        }`}
                      >
                        {isApplied ? "Applied ✓" : "View & Apply"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Campaign Details & Quick Apply Modal */}
      {selectedCampaign && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl border border-slate-200 animate-scaleIn">
            {/* Modal Header */}
            <div className="flex items-start justify-between pb-4 mb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-xs">
                  {(
                    selectedCampaign.brandId?.name ||
                    selectedCampaign.brand_name ||
                    "DD"
                  )
                    .substring(0, 2)
                    .toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-rose-50 text-red-700 border border-rose-200 uppercase">
                      {selectedCampaign.category || "General"}
                    </span>
                    <span className="text-xs text-slate-400">
                      {selectedCampaign.brandId?.name || "Brand Partner"}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-slate-900 leading-snug">
                    {selectedCampaign.name || selectedCampaign.title}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCampaign(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Campaign Specifications Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-[10px] font-bold uppercase text-slate-400 block">
                  Budget
                </span>
                <span className="text-sm font-black text-emerald-600">
                  {formatBudget(selectedCampaign.budget)}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-[10px] font-bold uppercase text-slate-400 block">
                  Deadline
                </span>
                <span className="text-xs font-bold text-slate-800">
                  {selectedCampaign.applicationDeadline
                    ? new Date(selectedCampaign.applicationDeadline).toLocaleDateString()
                    : "Open"}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                <span className="text-[10px] font-bold uppercase text-slate-400 block">
                  Platforms
                </span>
                <span className="text-xs font-bold text-slate-800">
                  {(selectedCampaign.platforms || []).join(", ") || "All"}
                </span>
              </div>
            </div>

            {/* Campaign Brief */}
            <div className="mb-6 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Campaign Brief & Requirements
              </h4>
              <p className="text-xs sm:text-sm text-slate-700 whitespace-pre-wrap leading-relaxed p-4 rounded-xl bg-slate-50 border border-slate-100">
                {selectedCampaign.description ||
                  selectedCampaign.requirements ||
                  "No detailed requirements provided."}
              </p>
            </div>

            {/* Pitch / Application Form */}
            <form onSubmit={handleApplySubmit} className="space-y-4 pt-2 border-t border-slate-100">
              <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <SendOutlined className="text-red-500" />
                <span>Submit Your Pitch to Brand</span>
              </h4>

              {applyError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
                  <WarningOutlined />
                  <span>{applyError}</span>
                </div>
              )}

              {/* Pitch */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Creative Pitch & Value Proposition *
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Explain why you're a great fit for this campaign, your content style, audience demographics, or concepts..."
                  value={applyData.pitch}
                  onChange={(e) =>
                    setApplyData({ ...applyData, pitch: e.target.value })
                  }
                  className="w-full p-3 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500 shadow-2xs"
                />
              </div>

              {/* Deliverables & Price Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Deliverables You'll Provide
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 1 Reel + 2 Stories"
                    value={applyData.proposedDeliverables}
                    onChange={(e) =>
                      setApplyData({
                        ...applyData,
                        proposedDeliverables: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500 shadow-2xs"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-slate-700">
                      Your Proposed Price ($) *
                    </label>
                    <span className="text-[11px] font-bold text-red-600">
                      {formatBudget(selectedCampaign.budget)}
                    </span>
                  </div>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                      $
                    </span>
                    <input
                      type="number"
                      required
                      min={
                        Number(selectedCampaign.budget?.min) || 1
                      }
                      max={
                        Number(selectedCampaign.budget?.max) || undefined
                      }
                      placeholder={
                        Number(selectedCampaign.budget?.min)
                          ? `Min $${Number(selectedCampaign.budget.min)}`
                          : "e.g. 250"
                      }
                      value={applyData.proposedPrice}
                      onChange={(e) =>
                        setApplyData({
                          ...applyData,
                          proposedPrice: e.target.value,
                        })
                      }
                      className="w-full pl-7 pr-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500 shadow-2xs"
                    />
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">
                    {Number(selectedCampaign.budget?.min) > 0 &&
                    Number(selectedCampaign.budget?.max) > 0
                      ? `Quote must be between $${Number(selectedCampaign.budget.min).toLocaleString()} and $${Number(selectedCampaign.budget.max).toLocaleString()}`
                      : Number(selectedCampaign.budget?.min) > 0
                      ? `Minimum rate quote: $${Number(selectedCampaign.budget.min).toLocaleString()}`
                      : "Enter your proposed compensation rate"}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-2 flex items-center justify-end">
                <button
                  type="submit"
                  disabled={submittingApply}
                  className="px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 disabled:opacity-50 transition-all shadow-md shadow-red-600/20 cursor-pointer flex items-center gap-1.5"
                >
                  <SendOutlined />
                  <span>{submittingApply ? "Sending Pitch..." : "Submit Proposal"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Campaings;
