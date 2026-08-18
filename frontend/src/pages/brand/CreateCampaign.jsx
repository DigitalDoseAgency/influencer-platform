import React, { useState, useMemo } from "react";
import { useNavigate, Link } from "react-router";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import useAuthStore from "@stores/authStore";
import { Tooltip, message } from "antd";
import {
  RocketOutlined,
  SaveOutlined,
  ArrowLeftOutlined,
  ReloadOutlined,
  CheckCircleFilled,
  InfoCircleOutlined,
  CalendarOutlined,
  DollarOutlined,
  TeamOutlined,
  FileTextOutlined,
  AppstoreOutlined,
  BulbOutlined,
  PlusOutlined,
  CloseOutlined,
  CheckOutlined,
  EyeOutlined,
  InstagramOutlined,
  YoutubeOutlined,
  TwitterOutlined,
  LinkedinOutlined,
  FacebookOutlined,
  SafetyCertificateOutlined,
  GlobalOutlined,
  FireOutlined,
} from "@ant-design/icons";

// Predefined platform options with authentic icons & theme styling
const PLATFORM_OPTIONS = [
  {
    id: "Instagram",
    name: "Instagram",
    color: "#E1306C",
    icon: (
      <svg className="w-4 h-4 text-pink-600" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
      </svg>
    ),
    badgeColor: "bg-pink-50 text-pink-700 border-pink-200",
  },
  {
    id: "YouTube",
    name: "YouTube",
    color: "#FF0000",
    icon: (
      <svg className="w-4 h-4 text-red-600" viewBox="0 0 24 24" fill="currentColor">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    ),
    badgeColor: "bg-red-50 text-red-700 border-red-200",
  },
  {
    id: "TikTok",
    name: "TikTok",
    color: "#000000",
    icon: (
      <svg className="w-4 h-4 text-slate-900" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.24 1.07-.14 1.61.24 1.64 1.82 2.89 3.5 2.72 1.41-.07 2.68-.97 3.18-2.28.24-.58.32-1.21.31-1.84V.02h-.18z" />
      </svg>
    ),
    badgeColor: "bg-slate-100 text-slate-800 border-slate-300",
  },
  {
    id: "X (Twitter)",
    name: "X (Twitter)",
    color: "#000000",
    icon: (
      <svg className="w-4 h-4 text-slate-900" viewBox="0 0 24 24" fill="currentColor">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
    badgeColor: "bg-sky-50 text-sky-700 border-sky-200",
  },
  {
    id: "LinkedIn",
    name: "LinkedIn",
    color: "#0A66C2",
    icon: (
      <svg className="w-4 h-4 text-blue-700" viewBox="0 0 24 24" fill="currentColor">
        <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
      </svg>
    ),
    badgeColor: "bg-blue-50 text-blue-700 border-blue-200",
  },
  {
    id: "Facebook",
    name: "Facebook",
    color: "#1877F2",
    icon: (
      <svg className="w-4 h-4 text-blue-600" viewBox="0 0 24 24" fill="currentColor">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
    badgeColor: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
];

// Suggested categories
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

// Common deliverable templates
const SUGGESTED_DELIVERABLES = [
  "Instagram Reel (30-60s)",
  "Instagram Story (3+ frames with link)",
  "Dedicated YouTube Video (5-10m)",
  "YouTube Shorts / Reel",
  "TikTok Video (Viral format)",
  "Carousel Post (5+ slides)",
  "Product Unboxing & Honest Review",
  "Sponsored Post / Tweet",
];

const CreateCampaign = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    category: "Tech & Gadgets",
    description: "",
    minBudget: "",
    maxBudget: "",
    platforms: ["Instagram"],
    contentTypes: ["Instagram Reel (30-60s)"],
    customContentType: "",
    requirements: "",
    targetAudience: "",
    startDate: "",
    endDate: "",
    applicationDeadline: "",
    status: "active", // "active" or "draft"
  });

  // Today's date string (YYYY-MM-DD) in local time
  const today = new Date().toLocaleDateString("en-CA");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successData, setSuccessData] = useState(null);

  // Field change handler
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
  };

  // Toggle Platform selection
  const handlePlatformToggle = (platformId) => {
    setFormData((prev) => {
      const exists = prev.platforms.includes(platformId);
      const updated = exists
        ? prev.platforms.filter((p) => p !== platformId)
        : [...prev.platforms, platformId];
      return { ...prev, platforms: updated };
    });
    if (error) setError("");
  };

  // Toggle Deliverable / Content Type selection
  const handleDeliverableToggle = (item) => {
    setFormData((prev) => {
      const exists = prev.contentTypes.includes(item);
      const updated = exists
        ? prev.contentTypes.filter((c) => c !== item)
        : [...prev.contentTypes, item];
      return { ...prev, contentTypes: updated };
    });
  };

  // Add custom deliverable tag
  const handleAddCustomContentType = (e) => {
    if (e) e.preventDefault();
    const val = formData.customContentType.trim();
    if (val && !formData.contentTypes.includes(val)) {
      setFormData((prev) => ({
        ...prev,
        contentTypes: [...prev.contentTypes, val],
        customContentType: "",
      }));
    }
  };

  // Remove content type
  const handleRemoveContentType = (item) => {
    setFormData((prev) => ({
      ...prev,
      contentTypes: prev.contentTypes.filter((c) => c !== item),
    }));
  };

  // Calculate completeness score for preview meter
  const calculateCompleteness = useMemo(() => {
    let score = 0;
    if (formData.name.trim()) score += 20;
    if (formData.category) score += 10;
    if (formData.description.trim()) score += 20;
    if (formData.platforms.length > 0) score += 15;
    if (formData.contentTypes.length > 0) score += 10;
    if (formData.minBudget || formData.maxBudget) score += 15;
    if (formData.applicationDeadline) score += 10;
    return Math.min(score, 100);
  }, [formData]);

  // Insert sample template for requirements
  const handleInsertTemplate = () => {
    const template = `🎯 Key Talking Points:
• Highlight key benefits, speed, and real-world usage.
• Showcase unboxing experience with clear product close-ups.

📌 Mandatory Deliverable Rules:
• Tag @${user?.name?.toLowerCase().replace(/\s+/g, "") || "brand"} in caption and first frame.
• Use hashtags: #Ad #Sponsored #BrandPartner #${formData.name.replace(/[^a-zA-Z0-9]/g, "").slice(0, 15) || "CampaignLaunch"}
• Include tracking link in bio/story swipe-up.
• Submit draft content for review 48h prior to publishing.`;

    setFormData((prev) => ({
      ...prev,
      requirements: template,
    }));
    message.info("Sample guidelines template inserted!");
  };

  // Reset form
  const handleReset = () => {
    if (window.confirm("Are you sure you want to clear all form fields?")) {
      setFormData({
        name: "",
        category: "Tech & Gadgets",
        description: "",
        minBudget: "",
        maxBudget: "",
        platforms: ["Instagram"],
        contentTypes: ["Instagram Reel (30-60s)"],
        customContentType: "",
        requirements: "",
        targetAudience: "",
        startDate: "",
        endDate: "",
        applicationDeadline: "",
        status: "active",
      });
      setError("");
      message.success("Form reset to defaults.");
    }
  };

  // Submit Handler
  const handleSubmit = async (targetStatus = null) => {
    setError("");

    // Validate required fields
    if (!formData.name.trim()) {
      setError("Please provide a campaign title/name.");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (!formData.category.trim()) {
      setError("Please select or enter a campaign niche/category.");
      return;
    }

    if (formData.platforms.length === 0) {
      setError("Please select at least one target platform (e.g., Instagram, YouTube).");
      return;
    }

    const minBudgetNum = Number(formData.minBudget) || 0;
    const maxBudgetNum = Number(formData.maxBudget) || 0;

    if (minBudgetNum < 0 || maxBudgetNum < 0) {
      setError("Budget compensation values cannot be negative.");
      return;
    }

    if (maxBudgetNum > 0 && minBudgetNum > maxBudgetNum) {
      setError("Minimum budget cannot be greater than maximum budget.");
      return;
    }

    // Date validation
    if (formData.applicationDeadline && formData.applicationDeadline < today) {
      setError("Application Deadline cannot be in the past.");
      return;
    }
    if (formData.startDate && formData.startDate < today) {
      setError("Campaign Start Date cannot be in the past.");
      return;
    }
    if (formData.endDate && formData.endDate < today) {
      setError("Campaign End Date cannot be in the past.");
      return;
    }
    if (formData.startDate && formData.endDate) {
      if (new Date(formData.startDate) > new Date(formData.endDate)) {
        setError("Campaign Start Date cannot be after End Date.");
        return;
      }
    }
    if (formData.applicationDeadline && formData.startDate) {
      if (new Date(formData.applicationDeadline) > new Date(formData.startDate)) {
        setError("Application Deadline cannot be after Campaign Start Date.");
        return;
      }
    }

    const finalStatus = targetStatus || formData.status;

    const payload = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      category: formData.category.trim(),
      budget: {
        min: minBudgetNum,
        max: maxBudgetNum || minBudgetNum,
      },
      platforms: formData.platforms,
      contentTypes: formData.contentTypes,
      requirements: formData.requirements.trim(),
      targetAudience: formData.targetAudience.trim(),
      startDate: formData.startDate ? formData.startDate : undefined,
      endDate: formData.endDate ? formData.endDate : undefined,
      applicationDeadline: formData.applicationDeadline
        ? formData.applicationDeadline
        : undefined,
      status: finalStatus,
    };

    setLoading(true);

    try {
      const response = await axios.post(API_PATHS.CAMPAIGN.CREATE, payload, {
        withCredentials: true,
      });

      if (response.data?.success) {
        setSuccessData(response.data.data);
        message.success(
          finalStatus === "active"
            ? "Campaign published to marketplace!"
            : "Campaign saved as draft!"
        );
      } else {
        setError(
          response.data?.message ||
            "Failed to create campaign. Please check inputs and try again."
        );
      }
    } catch (err) {
      console.error("Error creating campaign:", err);
      const errMsg =
        err.response?.data?.message ||
        err.message ||
        "An unexpected error occurred while creating the campaign.";
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/70 pb-16">
      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 flex items-start gap-3 shadow-xs animate-shake">
            <div className="w-6 h-6 rounded-full bg-rose-200/80 text-rose-700 flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold">
              !
            </div>
            <div className="flex-1 text-xs">
              <span className="font-bold block text-sm mb-0.5">Please check form errors:</span>
              <p className="text-rose-800">{error}</p>
            </div>
            <button
              type="button"
              onClick={() => setError("")}
              className="text-rose-500 hover:text-rose-800 text-sm font-bold"
            >
              <CloseOutlined />
            </button>
          </div>
        )}

        {/* Success Modal */}
        {successData && (
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-lg w-full p-7 sm:p-8 shadow-2xl border border-slate-200 text-center animate-scale-in relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600" />
              
              <div className="w-16 h-16 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-emerald-500/15 text-2xl">
                <CheckCircleFilled />
              </div>

              <h3 className="text-2xl font-black text-slate-950 tracking-tight mb-2">
                Campaign Created Successfully!
              </h3>
              <p className="text-slate-600 text-sm mb-6 max-w-sm mx-auto">
                Your campaign{" "}
                <span className="font-bold text-slate-900">
                  "{successData.name || formData.name}"
                </span>{" "}
                is now{" "}
                {successData.status === "active" ? (
                  <span className="text-emerald-700 font-bold">live on the marketplace</span>
                ) : (
                  <span className="text-amber-700 font-bold">saved as draft</span>
                )}
                .
              </p>

              {/* Summary Card */}
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 text-left text-xs text-slate-600 mb-6 space-y-2">
                <div className="flex justify-between items-center py-0.5 border-b border-slate-200/60">
                  <span className="font-semibold text-slate-500">Niche / Category:</span>
                  <span className="font-bold text-slate-900">{successData.category || formData.category}</span>
                </div>
                <div className="flex justify-between items-center py-0.5 border-b border-slate-200/60">
                  <span className="font-semibold text-slate-500">Platforms:</span>
                  <span className="font-bold text-slate-900">
                    {(successData.platforms || formData.platforms).join(", ")}
                  </span>
                </div>
                <div className="flex justify-between items-center py-0.5">
                  <span className="font-semibold text-slate-500">Publish Status:</span>
                  <span className="inline-flex items-center gap-1 font-bold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-full capitalize text-[11px]">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    {successData.status}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSuccessData(null);
                    setFormData({
                      name: "",
                      category: "Tech & Gadgets",
                      description: "",
                      minBudget: "",
                      maxBudget: "",
                      platforms: ["Instagram"],
                      contentTypes: ["Instagram Reel (30-60s)"],
                      customContentType: "",
                      requirements: "",
                      targetAudience: "",
                      startDate: "",
                      endDate: "",
                      applicationDeadline: "",
                      status: "active",
                    });
                  }}
                  className="flex-1 py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                >
                  Create Another
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/brand/my-campaigns")}
                  className="flex-1 py-3 px-4 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-xs rounded-xl shadow-md shadow-red-600/25 transition-all cursor-pointer"
                >
                  View My Campaigns →
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Main Campaign Form (8 Cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Section 1: Campaign Overview */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-7 shadow-xs hover:border-slate-300 transition-colors">
              <div className="flex items-center gap-3 pb-4 mb-6 border-b border-slate-100">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-red-600 to-rose-500 text-white flex items-center justify-center font-black text-sm shadow-md shadow-red-500/20">
                  1
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-slate-950 tracking-tight flex items-center gap-2">
                    <span>Campaign Overview & Identity</span>
                  </h2>
                  <p className="text-xs text-slate-500">
                    Essential details to attract relevant influencers
                  </p>
                </div>
              </div>

              <div className="space-y-5">
                {/* Campaign Title */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Campaign Title <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      name="name"
                      required
                      placeholder="e.g., Summer 2026 Activewear Launch & Product Showcase"
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all shadow-2xs"
                    />
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1.5 flex items-center gap-1">
                    <InfoCircleOutlined className="text-slate-400 text-xs" />
                    Clear, descriptive titles achieve 45% higher click-through rates.
                  </p>
                </div>

                {/* Category Selection */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                      Niche / Category <span className="text-red-500">*</span>
                    </label>
                    <span className="text-[11px] font-semibold text-slate-400">
                      Presets or Custom
                    </span>
                  </div>
                  
                  <div className="relative">
                    <input
                      type="text"
                      name="category"
                      list="category-suggestions"
                      placeholder="Select a suggestion below or type any custom niche (e.g., AI SaaS, Eco Skincare, Pet Care)..."
                      value={formData.category}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all shadow-2xs"
                    />
                  </div>
                  <datalist id="category-suggestions">
                    {SUGGESTED_CATEGORIES.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>

                  {/* Preset Suggestions & Custom Indicator */}
                  <div className="mt-2.5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        Popular Presets (Click to choose):
                      </span>
                      {formData.category && !SUGGESTED_CATEGORIES.includes(formData.category) && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md animate-fade-in">
                          <span>✨ Custom Niche Active:</span>
                          <span className="underline">{formData.category}</span>
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {SUGGESTED_CATEGORIES.map((cat) => {
                        const isSelected = formData.category === cat;
                        return (
                          <button
                            type="button"
                            key={cat}
                            onClick={() =>
                              setFormData((p) => ({ ...p, category: cat }))
                            }
                            className={`text-[11px] px-3 py-1 rounded-lg border transition-all cursor-pointer font-semibold ${
                              isSelected
                                ? "bg-red-50/90 border-red-400 text-red-700 shadow-2xs ring-1 ring-red-400/30"
                                : "bg-slate-50 border-slate-200/90 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                            }`}
                          >
                            {isSelected && <span className="mr-1">✓</span>}
                            {cat}
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        onClick={() => {
                          setFormData((p) => ({ ...p, category: "" }));
                        }}
                        className="text-[11px] px-3 py-1 rounded-lg border border-dashed border-slate-300 text-slate-500 hover:text-red-600 hover:border-red-300 bg-white transition-all cursor-pointer font-bold"
                      >
                        + Type Custom Niche
                      </button>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      Campaign Description & Goals
                    </label>
                    <span className="text-[11px] font-semibold text-slate-400">
                      {formData.description.length}/1000
                    </span>
                  </div>
                  <textarea
                    name="description"
                    rows={4}
                    maxLength={1000}
                    placeholder="Describe your brand mission, the product/service being featured, key marketing objectives, and the style of content you're aiming for..."
                    value={formData.description}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all shadow-2xs leading-relaxed"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Target Platforms & Deliverables */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-7 shadow-xs hover:border-slate-300 transition-colors">
              <div className="flex items-center gap-3 pb-4 mb-6 border-b border-slate-100">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-red-600 to-rose-500 text-white flex items-center justify-center font-black text-sm shadow-md shadow-red-500/20">
                  2
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-slate-950 tracking-tight flex items-center gap-2">
                    <span>Platforms & Deliverables</span>
                  </h2>
                  <p className="text-xs text-slate-500">
                    Select where creator content should be published
                  </p>
                </div>
              </div>

              {/* Target Platforms */}
              <div className="mb-6">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2.5">
                  Target Social Platforms <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {PLATFORM_OPTIONS.map((item) => {
                    const isSelected = formData.platforms.includes(item.id);
                    return (
                      <button
                        type="button"
                        key={item.id}
                        onClick={() => handlePlatformToggle(item.id)}
                        className={`flex items-center gap-2.5 p-3 rounded-xl border text-xs font-bold transition-all text-left cursor-pointer ${
                          isSelected
                            ? "bg-red-50/70 border-red-500 text-red-900 ring-2 ring-red-500/20 shadow-xs"
                            : "bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                        }`}
                      >
                        <div className="w-7 h-7 rounded-lg bg-white border border-slate-200/80 flex items-center justify-center shadow-2xs shrink-0">
                          {item.icon}
                        </div>
                        <span className="truncate">{item.name}</span>
                        {isSelected && (
                          <div className="w-4 h-4 rounded-full bg-red-600 text-white flex items-center justify-center text-[10px] ml-auto shrink-0 shadow-2xs">
                            <CheckOutlined />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Content Deliverables / Types */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Requested Content Formats & Deliverables
                </label>
                <p className="text-xs text-slate-500 mb-3">
                  Click to select deliverables or type custom formats:
                </p>

                {/* Deliverables quick pills */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {SUGGESTED_DELIVERABLES.map((deliv) => {
                    const isSelected = formData.contentTypes.includes(deliv);
                    return (
                      <button
                        type="button"
                        key={deliv}
                        onClick={() => handleDeliverableToggle(deliv)}
                        className={`text-xs px-3.5 py-1.5 rounded-full border font-semibold transition-all cursor-pointer ${
                          isSelected
                            ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                            : "bg-slate-100/80 text-slate-700 border-slate-200 hover:bg-slate-200/70"
                        }`}
                      >
                        <span className="mr-1">{isSelected ? "✓" : "+"}</span>
                        {deliv}
                      </button>
                    );
                  })}
                </div>

                {/* Selected Tags Box */}
                {formData.contentTypes.length > 0 && (
                  <div className="p-3.5 bg-slate-50 border border-slate-200/90 rounded-xl mb-4">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-2">
                      Selected Formats ({formData.contentTypes.length}):
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {formData.contentTypes.map((item) => (
                        <span
                          key={item}
                          className="inline-flex items-center gap-2 px-3 py-1 bg-white border border-slate-200/90 rounded-lg text-xs font-bold text-slate-800 shadow-2xs"
                        >
                          <span>{item}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveContentType(item)}
                            className="text-slate-400 hover:text-red-600 transition-colors focus:outline-none cursor-pointer"
                          >
                            <CloseOutlined className="text-[10px]" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Custom deliverable input */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Custom deliverable (e.g. 1 Podcast shoutout + 2 Tweets)"
                    value={formData.customContentType}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        customContentType: e.target.value,
                      }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddCustomContentType(e);
                      }
                    }}
                    className="flex-1 px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 shadow-2xs font-medium"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomContentType}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
                  >
                    <PlusOutlined className="text-xs" />
                    <span>Add</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Section 3: Budget & Timeline */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-7 shadow-xs hover:border-slate-300 transition-colors">
              <div className="flex items-center gap-3 pb-4 mb-6 border-b border-slate-100">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-red-600 to-rose-500 text-white flex items-center justify-center font-black text-sm shadow-md shadow-red-500/20">
                  3
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-slate-950 tracking-tight flex items-center gap-2">
                    <span>Budget & Key Dates</span>
                  </h2>
                  <p className="text-xs text-slate-500">
                    Compensation structure and application timeline
                  </p>
                </div>
              </div>

              {/* Budget Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Min Budget / Compensation ($)
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 font-bold text-sm pointer-events-none">
                      $
                    </span>
                    <input
                      type="number"
                      name="minBudget"
                      min="0"
                      step="10"
                      placeholder="500"
                      value={formData.minBudget}
                      onChange={handleChange}
                      className="w-full pl-8 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all shadow-2xs"
                    />
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    Starting compensation per creator
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Max Budget / Compensation ($)
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 font-bold text-sm pointer-events-none">
                      $
                    </span>
                    <input
                      type="number"
                      name="maxBudget"
                      min="0"
                      step="10"
                      placeholder="2500"
                      value={formData.maxBudget}
                      onChange={handleChange}
                      className="w-full pl-8 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all shadow-2xs"
                    />
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    Upper cap for top-tier creators
                  </span>
                </div>
              </div>

              {/* Timeline Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Application Deadline
                  </label>
                  <input
                    type="date"
                    name="applicationDeadline"
                    min={today}
                    value={formData.applicationDeadline}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 shadow-2xs"
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    Last day for applications
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Campaign Start Date
                  </label>
                  <input
                    type="date"
                    name="startDate"
                    min={formData.applicationDeadline || today}
                    value={formData.startDate}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 shadow-2xs"
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    Content production begins
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Campaign End Date
                  </label>
                  <input
                    type="date"
                    name="endDate"
                    min={formData.startDate || formData.applicationDeadline || today}
                    value={formData.endDate}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 shadow-2xs"
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    All deliverables published
                  </span>
                </div>
              </div>
            </div>

            {/* Section 4: Target Audience & Guidelines */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-7 shadow-xs hover:border-slate-300 transition-colors">
              <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-red-600 to-rose-500 text-white flex items-center justify-center font-black text-sm shadow-md shadow-red-500/20">
                    4
                  </div>
                  <div>
                    <h2 className="text-base font-extrabold text-slate-950 tracking-tight flex items-center gap-2">
                      <span>Audience & Content Guidelines</span>
                    </h2>
                    <p className="text-xs text-slate-500">
                      Specify demographics, talking points, and compliance
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleInsertTemplate}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200/80 transition-colors cursor-pointer"
                >
                  <BulbOutlined />
                  <span>Insert Template</span>
                </button>
              </div>

              <div className="space-y-5">
                {/* Target Audience */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Target Demographics & Audience Profile
                  </label>
                  <input
                    type="text"
                    name="targetAudience"
                    placeholder="e.g. Gen-Z & Young Professionals (18-35), Tech & Fitness Enthusiasts, North America & Europe"
                    value={formData.targetAudience}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all shadow-2xs"
                  />
                </div>

                {/* Specific Requirements / Guidelines */}
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      Brand Guidelines, Mandatory Hashtags & Rules
                    </label>
                    <button
                      type="button"
                      onClick={handleInsertTemplate}
                      className="sm:hidden text-xs text-red-600 font-bold"
                    >
                      + Template
                    </button>
                  </div>
                  <textarea
                    name="requirements"
                    rows={5}
                    placeholder="Outline mandatory hashtags (e.g. #Ad #BrandCollab), key talking points, audio/visual rules, review deadlines, and content approval criteria..."
                    value={formData.requirements}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all shadow-2xs leading-relaxed font-mono text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Bottom Actions Card */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Initial Status:
                </span>
                <div className="inline-flex rounded-xl border border-slate-200 p-1 bg-slate-100">
                  <button
                    type="button"
                    onClick={() =>
                      setFormData((p) => ({ ...p, status: "draft" }))
                    }
                    className={`px-3.5 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                      formData.status === "draft"
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    Draft
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setFormData((p) => ({ ...p, status: "active" }))
                    }
                    className={`px-3.5 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                      formData.status === "active"
                        ? "bg-red-600 text-white shadow-xs"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    Active
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => handleSubmit("draft")}
                  disabled={loading}
                  className="flex-1 sm:flex-none px-5 py-2.5 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 rounded-xl border border-slate-300 transition-all shadow-2xs cursor-pointer disabled:opacity-50"
                >
                  Save as Draft
                </button>
                <button
                  type="button"
                  onClick={() => handleSubmit("active")}
                  disabled={loading}
                  className="flex-1 sm:flex-none px-7 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 active:scale-[0.98] rounded-xl transition-all shadow-md shadow-red-600/25 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loading ? (
                    <span>Publishing...</span>
                  ) : (
                    <>
                      <RocketOutlined className="text-xs" />
                      <span>Publish Campaign Now</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT: Live Campaign Card Preview & Tips (4 Cols) */}
          <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-20">
            {/* Live Card Preview Box */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs">
              <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
                    Live Marketplace Preview
                  </h3>
                </div>
                <span className="text-[11px] text-slate-400 font-semibold">
                  Creator Feed View
                </span>
              </div>

              {/* Simulated Campaign Card */}
              <div className="border border-slate-200/90 rounded-2xl p-4 sm:p-5 bg-white hover:shadow-lg transition-all duration-300 relative overflow-hidden group">
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-red-600 via-rose-600 to-red-500" />

                {/* Brand & Category */}
                <div className="flex items-start justify-between gap-2 mb-3 mt-1">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-slate-900 to-slate-800 text-white font-bold text-xs flex items-center justify-center shadow-xs">
                      {user?.name
                        ? user.name.substring(0, 2).toUpperCase()
                        : "MD"}
                    </div>
                    <div>
                      <div className="flex items-center gap-1">
                        <h4 className="text-xs font-bold text-slate-900 leading-tight">
                          {user?.name || "Your Brand"}
                        </h4>
                        <span className="text-emerald-500 text-[11px]">✓</span>
                      </div>
                      <span className="text-[10px] font-medium text-slate-400">
                        Verified Partner
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] px-2.5 py-0.5 rounded-full font-bold bg-rose-50 text-rose-700 border border-rose-200/80">
                    {formData.category || "General"}
                  </span>
                </div>

                {/* Title */}
                <h3 className="font-extrabold text-slate-950 text-sm mb-2 line-clamp-2 leading-snug">
                  {formData.name || "Untitled Campaign Brief"}
                </h3>

                {/* Description Snippet */}
                <p className="text-xs text-slate-500 line-clamp-2 mb-3 leading-relaxed">
                  {formData.description ||
                    "Campaign description, creator deliverables, and mission parameters will appear here..."}
                </p>

                {/* Platform Icons */}
                <div className="flex items-center gap-1.5 mb-4 flex-wrap">
                  {formData.platforms.length > 0 ? (
                    formData.platforms.map((p) => {
                      const opt = PLATFORM_OPTIONS.find(
                        (item) => item.id === p
                      );
                      return (
                        <span
                          key={p}
                          className="inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-lg font-bold bg-white text-slate-800 border border-slate-200/90 shadow-2xs"
                        >
                          <span className="shrink-0">{opt?.icon}</span>
                          <span>{p}</span>
                        </span>
                      );
                    })
                  ) : (
                    <span className="text-[11px] text-slate-400 italic">
                      No platforms selected
                    </span>
                  )}
                </div>

                {/* Budget & Deadline footer */}
                <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">
                      Pay Range
                    </span>
                    <span className="text-xs font-black text-emerald-600">
                      {formData.minBudget || formData.maxBudget
                        ? `$${formData.minBudget || 0} - $${
                            formData.maxBudget || formData.minBudget || 0
                          }`
                        : "Negotiable"}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">
                      Apply By
                    </span>
                    <span className="text-xs font-bold text-slate-700">
                      {formData.applicationDeadline || "Open Deadline"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Completeness Meter */}
              <div className="mt-5 pt-4 border-t border-slate-100">
                <div className="flex justify-between items-center text-xs mb-1.5">
                  <span className="font-bold text-slate-700">
                    Brief Readiness
                  </span>
                  <span
                    className={`font-black ${
                      calculateCompleteness === 100
                        ? "text-emerald-600"
                        : "text-rose-600"
                    }`}
                  >
                    {calculateCompleteness}%
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden p-0.5">
                  <div
                    className={`h-full transition-all duration-300 rounded-full ${
                      calculateCompleteness === 100
                        ? "bg-gradient-to-r from-emerald-500 to-teal-500"
                        : "bg-gradient-to-r from-red-500 via-rose-500 to-rose-600"
                    }`}
                    style={{ width: `${calculateCompleteness}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Campaign Optimization Tips Card */}
            <div className="bg-gradient-to-br from-rose-50/90 via-red-50/50 to-amber-50/60 border border-rose-200/70 rounded-2xl p-5 shadow-2xs">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-rose-950 mb-2.5 flex items-center gap-1.5">
                <BulbOutlined className="text-rose-600 text-sm" />
                <span>Creator Attraction Tips</span>
              </h4>
              <ul className="text-xs text-slate-700 space-y-2.5 font-medium">
                <li className="flex items-start gap-2">
                  <span className="text-rose-600 font-bold">•</span>
                  <span>
                    Briefs with specific video lengths & frames receive 3.4x higher acceptance rates.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-rose-600 font-bold">•</span>
                  <span>
                    Transparent budget ranges accelerate creator applications by over 50%.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-rose-600 font-bold">•</span>
                  <span>
                    Include key talking points early to ensure brand safety and message consistency.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateCampaign;
