import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import useAuthStore from "@stores/authStore";
import { message } from "antd";
import {
  EditOutlined,
  CameraOutlined,
  MailOutlined,
  EnvironmentOutlined,
  CalendarOutlined,
  TeamOutlined,
  RiseOutlined,
  DollarCircleOutlined,
  FolderOutlined,
  ThunderboltOutlined,
  GlobalOutlined,
  InstagramOutlined,
  YoutubeOutlined,
  VideoCameraOutlined,
  TwitterOutlined,
  FileTextOutlined,
  UserOutlined,
  LockOutlined,
  LinkOutlined,
  CheckCircleFilled,
  PlusOutlined,
  DeleteOutlined,
  WarningOutlined,
  CreditCardOutlined,
  TranslationOutlined,
  ClockCircleOutlined,
} from "@ant-design/icons";

// Predefined Category Suggestions
const POPULAR_CATEGORIES = [
  "Tech & Gadgets",
  "Lifestyle",
  "Fashion & Beauty",
  "Fitness & Health",
  "Gaming & Esports",
  "Travel & Adventure",
  "Food & Cooking",
  "Education & Finance",
  "Entertainment & Comedy",
  "Art & Design",
];

// Helper to format numbers (e.g., 1200 -> 1.2K, 1500000 -> 1.5M)
const formatMetric = (val) => {
  const num = Number(val) || 0;
  if (num >= 1_000_000) {
    return (num / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
  }
  if (num >= 1_000) {
    return (num / 1_000).toFixed(1).replace(/\.0$/, "") + "K";
  }
  return num.toLocaleString();
};

export default function InfluencerProfile() {
  const { user, updateUser } = useAuthStore();

  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");

  // Edit Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("basic"); // "basic", "social", "pricing", "work"
  const [saving, setSaving] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    bio: "",
    location: "",
    languages: "",
    category: [],
    customCategory: "",
    availability: true,
    // Social
    instagramUsername: "",
    instagramFollowers: 0,
    instagramEngagement: 0,
    youtubeChannel: "",
    youtubeSubscribers: 0,
    youtubeEngagement: 0,
    tiktokUsername: "",
    tiktokFollowers: 0,
    xUsername: "",
    xFollowers: 0,
    facebookFollowers: 0,
    // Pricing
    pricingPost: 0,
    pricingReel: 0,
    pricingStory: 0,
    // Work items (title, url, engagement)
    work: [],
  });

  // State for adding a new work item
  const [newWork, setNewWork] = useState({
    title: "",
    url: "",
    engagement: "",
  });

  // Avatar Upload State
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");

  // Fetch Influencer Profile
  const fetchProfile = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(API_PATHS.INFLUENCER.PROFILE, {
        withCredentials: true,
      });

      if (res.data?.success && res.data?.data) {
        setProfile(res.data.data);
        populateFormData(res.data.data);
      } else {
        setError(res.data?.message || "Failed to load influencer profile.");
      }
    } catch (err) {
      console.error("Error loading profile:", err);
      setError(
        err.response?.data?.message ||
          "Could not fetch profile. Please check connection."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // Populate formData from existing profile
  const populateFormData = (data) => {
    if (!data) return;
    const u = data.userId || user || {};

    const cats = Array.isArray(data.category)
      ? data.category
      : data.category
      ? [data.category]
      : [];

    const langs = Array.isArray(data.languages)
      ? data.languages.join(", ")
      : data.languages || "";

    const pastWorkItems = data.work || data.pastWork || [];

    setFormData({
      name: u.name || "",
      bio: data.bio || "",
      location: data.location || "",
      languages: langs,
      category: cats,
      customCategory: "",
      availability: data.availability !== undefined ? data.availability : true,

      // Social channels
      instagramUsername: data.instagram?.username || "",
      instagramFollowers: data.instagram?.followers || 0,
      instagramEngagement: data.instagram?.engagementRate || 0,

      youtubeChannel: data.youtube?.channel || "",
      youtubeSubscribers: data.youtube?.subscribers || 0,
      youtubeEngagement: data.youtube?.engagementRate || 0,

      tiktokUsername: data.tiktok?.username || "",
      tiktokFollowers: data.tiktok?.followers || 0,

      xUsername: data.X?.username || data.x?.username || data.twitter?.username || "",
      xFollowers: data.X?.followers || data.x?.followers || data.twitter?.followers || 0,

      facebookFollowers: data.facebook?.followers || 0,

      // Pricing
      pricingPost: data.pricing?.post || 0,
      pricingReel: data.pricing?.reel || 0,
      pricingStory: data.pricing?.story || 0,

      // Work items
      work: pastWorkItems.map((item) => ({
        title: item.title || "",
        url: item.url || "",
        engagement: item.engagement || item.engagementRate || "",
      })),
    });

    if (data.profileImage || u.profileImage) {
      setAvatarPreview(data.profileImage || u.profileImage);
    }
  };

  // Compute Total Audience
  const totalAudience = useMemo(() => {
    if (!profile) return 0;
    const ig = Number(profile.instagram?.followers) || 0;
    const yt = Number(profile.youtube?.subscribers) || 0;
    const tt = Number(profile.tiktok?.followers) || 0;
    const x = Number(profile.X?.followers || profile.x?.followers || profile.twitter?.followers) || 0;
    const fb = Number(profile.facebook?.followers) || 0;
    return ig + yt + tt + x + fb;
  }, [profile]);

  // Determine top channel
  const topChannel = useMemo(() => {
    if (!profile) return { name: "Instagram", followers: 0, icon: <InstagramOutlined /> };
    const channels = [
      { name: "Instagram", followers: profile.instagram?.followers || 0, icon: <InstagramOutlined className="text-pink-500" /> },
      { name: "YouTube", followers: profile.youtube?.subscribers || 0, icon: <YoutubeOutlined className="text-red-500" /> },
      { name: "TikTok", followers: profile.tiktok?.followers || 0, icon: <VideoCameraOutlined className="text-slate-800" /> },
      { name: "X / Twitter", followers: profile.X?.followers || profile.x?.followers || 0, icon: <TwitterOutlined className="text-sky-500" /> },
    ];
    channels.sort((a, b) => b.followers - a.followers);
    return channels[0];
  }, [profile]);

  // Compute Categories array
  const categories = useMemo(() => {
    if (!profile?.category) return [];
    return Array.isArray(profile.category) ? profile.category : [profile.category];
  }, [profile]);

  // Compute Languages array
  const languages = useMemo(() => {
    if (!profile?.languages) return [];
    if (Array.isArray(profile.languages)) return profile.languages;
    return String(profile.languages)
      .split(",")
      .map((l) => l.trim())
      .filter(Boolean);
  }, [profile]);

  // Compute Work array
  const works = useMemo(() => {
    return profile?.work || profile?.pastWork || [];
  }, [profile]);

  // Profile Completeness Score
  const completenessPercentage = useMemo(() => {
    if (!profile) return 0;
    let score = 0;
    if (profile.userId?.name) score += 15;
    if (profile.bio) score += 15;
    if (profile.location) score += 10;
    if (profile.category && profile.category.length > 0) score += 15;
    if (profile.instagram?.username || profile.youtube?.channel || profile.tiktok?.username) score += 20;
    if (profile.pricing?.post || profile.pricing?.reel) score += 10;
    const w = profile.work || profile.pastWork || [];
    if (w.length > 0) score += 15;
    return Math.min(100, score);
  }, [profile]);

  // Handle Category Pill Toggle
  const toggleCategory = (cat) => {
    setFormData((prev) => {
      const exists = prev.category.includes(cat);
      if (exists) {
        return { ...prev, category: prev.category.filter((c) => c !== cat) };
      } else {
        return { ...prev, category: [...prev.category, cat] };
      }
    });
  };

  const handleAddCustomCategory = (e) => {
    e.preventDefault();
    if (!formData.customCategory.trim()) return;
    const cat = formData.customCategory.trim();
    if (!formData.category.includes(cat)) {
      setFormData((prev) => ({
        ...prev,
        category: [...prev.category, cat],
        customCategory: "",
      }));
    } else {
      setFormData((prev) => ({ ...prev, customCategory: "" }));
    }
  };

  // Add a new work item to form state
  const handleAddNewWork = (e) => {
    e.preventDefault();
    if (!newWork.title.trim()) {
      message.error("Please enter a title for the work");
      return;
    }

    setFormData((prev) => ({
      ...prev,
      work: [
        ...prev.work,
        {
          title: newWork.title.trim(),
          url: newWork.url.trim(),
          engagement: newWork.engagement.trim(),
        },
      ],
    }));

    setNewWork({ title: "", url: "", engagement: "" });
    message.success("Work item added to list!");
  };

  // Remove a work item
  const handleRemoveWork = (index) => {
    setFormData((prev) => ({
      ...prev,
      work: prev.work.filter((_, idx) => idx !== index),
    }));
  };

  // Handle Avatar Change
  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        message.error("Image size must be less than 5MB");
        return;
      }
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  // Save Profile Changes
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const payload = new FormData();
      payload.append("name", formData.name);
      payload.append("bio", formData.bio);
      payload.append("location", formData.location);
      payload.append("availability", formData.availability);

      // Category
      formData.category.forEach((c) => payload.append("category[]", c));

      // Languages
      const langs = formData.languages
        .split(",")
        .map((l) => l.trim())
        .filter(Boolean);
      langs.forEach((l) => payload.append("languages[]", l));

      // Social Objects
      payload.append(
        "instagram",
        JSON.stringify({
          username: formData.instagramUsername.replace(/^@/, "").trim(),
          followers: Number(formData.instagramFollowers) || 0,
          engagementRate: Number(formData.instagramEngagement) || 0,
        })
      );

      payload.append(
        "youtube",
        JSON.stringify({
          channel: formData.youtubeChannel.trim(),
          subscribers: Number(formData.youtubeSubscribers) || 0,
          engagementRate: Number(formData.youtubeEngagement) || 0,
        })
      );

      payload.append(
        "tiktok",
        JSON.stringify({
          username: formData.tiktokUsername.replace(/^@/, "").trim(),
          followers: Number(formData.tiktokFollowers) || 0,
        })
      );

      payload.append(
        "X",
        JSON.stringify({
          username: formData.xUsername.replace(/^@/, "").trim(),
          followers: Number(formData.xFollowers) || 0,
        })
      );

      payload.append(
        "pricing",
        JSON.stringify({
          post: Number(formData.pricingPost) || 0,
          reel: Number(formData.pricingReel) || 0,
          story: Number(formData.pricingStory) || 0,
        })
      );

      // Work array (title, url, engagement)
      payload.append("work", JSON.stringify(formData.work || []));

      // Avatar
      if (avatarFile) {
        payload.append("profileImage", avatarFile);
      }

      const res = await axios.put(API_PATHS.INFLUENCER.PROFILE, payload, {
        headers: { "Content-Type": "multipart/form-data" },
        withCredentials: true,
      });

      if (res.data?.success && res.data?.data) {
        const updatedData = res.data.data;
        setProfile(updatedData);
        populateFormData(updatedData);

        if (user && formData.name) {
          updateUser({ ...user, name: formData.name });
        }

        setIsEditModalOpen(false);
        setAvatarFile(null);
        message.success("Profile updated successfully!");
      }
    } catch (err) {
      console.error("Error updating profile:", err);
      message.error(
        err.response?.data?.message || "Failed to update profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // Toggle Availability directly from the view page
  const handleToggleAvailability = async () => {
    if (!profile) return;
    const newStatus = !profile.availability;
    try {
      const res = await axios.put(
        API_PATHS.INFLUENCER.PROFILE,
        { availability: newStatus },
        { withCredentials: true }
      );
      if (res.data?.success && res.data?.data) {
        setProfile(res.data.data);
        setFormData((prev) => ({ ...prev, availability: newStatus }));
        message.success(
          newStatus
            ? "Status set to Available for Collaborations"
            : "Status set to Unavailable"
        );
      }
    } catch (err) {
      console.error("Error toggling availability:", err);
      message.error("Failed to update availability status.");
    }
  };

  return (
    <div className="min-h-full bg-slate-50/70 p-4 sm:p-6 lg:p-8 text-slate-900 selection:bg-red-500 selection:text-white">
      {/* Loading Skeleton State */}
      {loading ? (
        <div className="w-full space-y-6 animate-pulse">
          {/* Header Skeleton */}
          <div className="h-48 bg-white border border-slate-200 rounded-3xl p-6 flex items-center gap-6">
            <div className="w-24 h-24 bg-slate-200 rounded-2xl shrink-0" />
            <div className="flex-1 space-y-3">
              <div className="h-6 w-48 bg-slate-200 rounded-md" />
              <div className="h-4 w-64 bg-slate-200 rounded-md" />
              <div className="h-4 w-32 bg-slate-200 rounded-md" />
            </div>
          </div>
          {/* Grid Skeletons */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-28 bg-white border border-slate-200 rounded-2xl p-4" />
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 h-72 bg-white border border-slate-200 rounded-3xl" />
            <div className="h-72 bg-white border border-slate-200 rounded-3xl" />
          </div>
        </div>
      ) : error ? (
        /* Error State */
        <div className="max-w-md mx-auto my-16 p-8 bg-white border border-red-200 rounded-3xl text-center shadow-lg space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto text-2xl">
            <WarningOutlined />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Failed to Load Profile</h2>
          <p className="text-sm text-slate-500">{error}</p>
          <button
            onClick={fetchProfile}
            className="px-5 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 text-white font-bold text-sm rounded-xl shadow-md hover:shadow-lg transition-all cursor-pointer"
          >
            Try Again
          </button>
        </div>
      ) : (
        /* Main Profile View */
        <div className="w-full space-y-6">
          {/* Page Top Title & Actions */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
                <span>Creator Profile</span>
                <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-red-50 text-red-700 border border-red-200/70">
                  {profile?.verification === "verified" ? "Verified Partner" : "Creator Hub"}
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Manage your public creator showcase, rate cards, connected channels, and previous work.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  populateFormData(profile);
                  setActiveTab("basic");
                  setIsEditModalOpen(true);
                }}
                className="px-5 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-sm rounded-xl shadow-md shadow-red-600/20 hover:shadow-red-600/30 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center gap-2 cursor-pointer"
              >
                <EditOutlined />
                <span>Edit Profile</span>
              </button>
            </div>
          </div>

          {/* ===================== HERO PROFILE CARD ===================== */}
          <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs relative overflow-hidden">
            {/* Subtle Ambient Background */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-red-50/50 via-rose-50/20 to-transparent rounded-bl-full pointer-events-none -z-0" />

            <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center gap-6">
              {/* Profile Avatar */}
              <div className="relative group shrink-0">
                {profile?.profileImage || profile?.userId?.profileImage ? (
                  <img
                    src={profile.profileImage || profile.userId?.profileImage}
                    alt={profile.userId?.name || "Creator"}
                    className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border-2 border-slate-200 shadow-md"
                  />
                ) : (
                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-gradient-to-tr from-slate-900 to-slate-800 text-white font-black text-3xl flex items-center justify-center shadow-md border-2 border-slate-200">
                    {(profile?.userId?.name || "CR").substring(0, 2).toUpperCase()}
                  </div>
                )}

                <button
                  onClick={() => {
                    populateFormData(profile);
                    setActiveTab("basic");
                    setIsEditModalOpen(true);
                  }}
                  className="absolute -bottom-2 -right-2 p-2 bg-white text-slate-700 hover:text-red-600 rounded-xl shadow-md border border-slate-200 text-xs font-bold transition-all cursor-pointer"
                  title="Change avatar"
                >
                  <CameraOutlined />
                </button>
              </div>

              {/* Creator Basic Details */}
              <div className="flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                    {profile?.userId?.name || user?.name || "Creator Name"}
                  </h2>

                  {/* Verification Badge */}
                  {profile?.verification === "verified" ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200">
                      <CheckCircleFilled className="text-blue-500" />
                      <span>Verified Creator</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold border border-slate-200">
                      <ClockCircleOutlined className="text-slate-400" />
                      <span>{profile?.verification || "Pending Verification"}</span>
                    </span>
                  )}

                  {/* Availability Toggle Pill */}
                  <button
                    onClick={handleToggleAvailability}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all border cursor-pointer ${
                      profile?.availability
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100/80"
                        : "bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200"
                    }`}
                    title="Click to toggle availability status"
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        profile?.availability ? "bg-emerald-500 animate-pulse" : "bg-slate-400"
                      }`}
                    />
                    <span>{profile?.availability ? "Available for Work" : "Unavailable"}</span>
                  </button>
                </div>

                {/* Meta details */}
                <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500">
                  <span className="flex items-center gap-1">
                    <MailOutlined className="text-slate-400" />
                    <span>{profile?.userId?.email || user?.email || "No email"}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <EnvironmentOutlined className="text-slate-400" />
                    <span>{profile?.location || "Location not set"}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <CalendarOutlined className="text-slate-400" />
                    <span>Joined{" "}
                    {profile?.createdAt
                      ? new Date(profile.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          year: "numeric",
                        })
                      : "Recently"}</span>
                  </span>
                </div>

                {/* Categories */}
                {categories.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {categories.map((cat, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-red-50/80 text-red-700 border border-red-200/60"
                      >
                        {cat}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Completeness Bar */}
            <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="text-xs font-bold text-slate-700">Profile Completeness:</div>
                <div className="w-36 sm:w-48 h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200/60">
                  <div
                    className="h-full bg-gradient-to-r from-red-600 to-rose-500 rounded-full transition-all duration-500"
                    style={{ width: `${completenessPercentage}%` }}
                  />
                </div>
                <span className="text-xs font-extrabold text-slate-900">
                  {completenessPercentage}%
                </span>
              </div>

              {completenessPercentage < 100 && (
                <div className="text-xs text-slate-500">
                  Tip: Add your past work links and rates to attract top brand collaborations.
                </div>
              )}
            </div>
          </div>

          {/* ===================== 4 KEY METRIC STAT CARDS ===================== */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Stat 1: Total Reach */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 font-bold flex items-center justify-center text-xl shrink-0">
                <TeamOutlined />
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Total Audience
                </div>
                <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-0.5">
                  {formatMetric(totalAudience)}
                </div>
              </div>
            </div>

            {/* Stat 2: Top Channel */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 font-bold flex items-center justify-center text-xl shrink-0">
                {topChannel.icon}
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Top Channel
                </div>
                <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-0.5 truncate">
                  {topChannel.name}
                </div>
              </div>
            </div>

            {/* Stat 3: Avg Engagement */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 font-bold flex items-center justify-center text-xl shrink-0">
                <RiseOutlined />
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Top Engagement
                </div>
                <div className="text-xl sm:text-2xl font-black text-emerald-600 tracking-tight mt-0.5">
                  {Math.max(
                    profile?.instagram?.engagementRate || 0,
                    profile?.youtube?.engagementRate || 0
                  )}
                  %
                </div>
              </div>
            </div>

            {/* Stat 4: Starting Rate */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 font-bold flex items-center justify-center text-xl shrink-0">
                <DollarCircleOutlined />
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Starting Rate
                </div>
                <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-0.5">
                  {profile?.pricing?.post > 0
                    ? `$${profile.pricing.post}`
                    : profile?.pricing?.reel > 0
                    ? `$${profile.pricing.reel}`
                    : "Negotiable"}
                </div>
              </div>
            </div>
          </div>

          {/* ===================== PREVIOUS WORK SECTION ===================== */}
          <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2.5">
                  <FolderOutlined className="text-xl text-slate-700" />
                  <h3 className="font-extrabold text-lg sm:text-xl text-slate-900 tracking-tight">
                    Previous Work & Portfolio
                  </h3>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Showcase projects and content created outside platform collaborations with engagement details.
                </p>
              </div>

              <button
                onClick={() => {
                  populateFormData(profile);
                  setActiveTab("work");
                  setIsEditModalOpen(true);
                }}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-xs hover:shadow-md transition-all flex items-center gap-2 self-start sm:self-auto cursor-pointer"
              >
                <PlusOutlined />
                <span>Add Work</span>
              </button>
            </div>

            {/* Work Grid */}
            {works.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {works.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200/80 hover:bg-slate-100/60 hover:border-slate-300 transition-all flex flex-col justify-between group space-y-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-extrabold text-sm text-slate-900 group-hover:text-red-600 transition-colors leading-snug line-clamp-2">
                          {item.title}
                        </h4>
                      </div>

                      {item.engagement && (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200/70 text-xs font-bold">
                          <ThunderboltOutlined className="text-emerald-500" />
                          <span>{item.engagement}</span>
                        </div>
                      )}
                    </div>

                    {/* Action Link */}
                    <div className="pt-3 border-t border-slate-200/60 flex items-center justify-between">
                      {item.url ? (
                        <a
                          href={item.url.startsWith("http") ? item.url : `https://${item.url}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-bold text-red-600 hover:text-red-700 hover:underline flex items-center gap-1"
                        >
                          <span>View Work</span>
                          <LinkOutlined />
                        </a>
                      ) : (
                        <span className="text-xs text-slate-400 italic">No URL provided</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              /* Empty State */
              <div className="p-8 rounded-2xl bg-slate-50/50 border border-dashed border-slate-300 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto text-xl">
                  <FolderOutlined />
                </div>
                <h4 className="text-sm font-bold text-slate-800">No previous work added yet</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Add links and engagement metrics for your best external projects to showcase to brand partners.
                </p>
                <button
                  onClick={() => {
                    populateFormData(profile);
                    setActiveTab("work");
                    setIsEditModalOpen(true);
                  }}
                  className="px-4 py-2 bg-gradient-to-r from-red-600 to-rose-600 text-white font-bold text-xs rounded-xl shadow-xs hover:shadow-md transition-all cursor-pointer"
                >
                  + Add Work
                </button>
              </div>
            )}
          </div>

          {/* ===================== MAIN 2-COLUMN SECTION ===================== */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Columns: Social Media & Channels */}
            <div className="lg:col-span-2 space-y-6">
              {/* Connected Channels Grid */}
              <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xs">
                <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <GlobalOutlined className="text-lg text-slate-700" />
                    <h3 className="font-extrabold text-base sm:text-lg text-slate-900 tracking-tight">
                      Connected Channels & Reach
                    </h3>
                  </div>
                  <button
                    onClick={() => {
                      populateFormData(profile);
                      setActiveTab("social");
                      setIsEditModalOpen(true);
                    }}
                    className="text-xs font-bold text-red-600 hover:text-red-700 hover:underline cursor-pointer"
                  >
                    + Update Handles
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Instagram */}
                  <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/70 hover:bg-slate-100/50 transition-colors">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <InstagramOutlined className="text-pink-500 text-lg" />
                        <span className="text-xs font-bold text-slate-900">Instagram</span>
                      </div>
                      {profile?.instagram?.username ? (
                        <a
                          href={`https://instagram.com/${profile.instagram.username}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] font-bold text-red-600 hover:underline flex items-center gap-1"
                        >
                          @{profile.instagram.username} ↗
                        </a>
                      ) : (
                        <span className="text-[11px] font-semibold text-slate-400">Not linked</span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/60">
                      <div>
                        <div className="text-[10px] uppercase font-bold text-slate-400">Followers</div>
                        <div className="text-sm font-extrabold text-slate-900">
                          {formatMetric(profile?.instagram?.followers)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase font-bold text-slate-400">Engagement</div>
                        <div className="text-sm font-extrabold text-emerald-600">
                          {profile?.instagram?.engagementRate
                            ? `${profile.instagram.engagementRate}%`
                            : "—"}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* YouTube */}
                  <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/70 hover:bg-slate-100/50 transition-colors">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <YoutubeOutlined className="text-red-500 text-lg" />
                        <span className="text-xs font-bold text-slate-900">YouTube</span>
                      </div>
                      {profile?.youtube?.channel ? (
                        <span className="text-[11px] font-bold text-red-600 truncate max-w-[140px]">
                          {profile.youtube.channel}
                        </span>
                      ) : (
                        <span className="text-[11px] font-semibold text-slate-400">Not linked</span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/60">
                      <div>
                        <div className="text-[10px] uppercase font-bold text-slate-400">Subscribers</div>
                        <div className="text-sm font-extrabold text-slate-900">
                          {formatMetric(profile?.youtube?.subscribers)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase font-bold text-slate-400">Engagement</div>
                        <div className="text-sm font-extrabold text-emerald-600">
                          {profile?.youtube?.engagementRate
                            ? `${profile.youtube.engagementRate}%`
                            : "—"}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* TikTok */}
                  <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/70 hover:bg-slate-100/50 transition-colors">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <VideoCameraOutlined className="text-slate-800 text-lg" />
                        <span className="text-xs font-bold text-slate-900">TikTok</span>
                      </div>
                      {profile?.tiktok?.username ? (
                        <a
                          href={`https://tiktok.com/@${profile.tiktok.username}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] font-bold text-slate-800 hover:underline flex items-center gap-1"
                        >
                          @{profile.tiktok.username} ↗
                        </a>
                      ) : (
                        <span className="text-[11px] font-semibold text-slate-400">Not linked</span>
                      )}
                    </div>
                    <div className="pt-2 border-t border-slate-200/60">
                      <div className="text-[10px] uppercase font-bold text-slate-400">Followers</div>
                      <div className="text-sm font-extrabold text-slate-900">
                        {formatMetric(profile?.tiktok?.followers)}
                      </div>
                    </div>
                  </div>

                  {/* X / Twitter */}
                  <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/70 hover:bg-slate-100/50 transition-colors">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <TwitterOutlined className="text-sky-500 text-lg" />
                        <span className="text-xs font-bold text-slate-900">X (Twitter)</span>
                      </div>
                      {profile?.X?.username ? (
                        <a
                          href={`https://x.com/${profile.X.username}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] font-bold text-sky-600 hover:underline flex items-center gap-1"
                        >
                          @{profile.X.username} ↗
                        </a>
                      ) : (
                        <span className="text-[11px] font-semibold text-slate-400">Not linked</span>
                      )}
                    </div>
                    <div className="pt-2 border-t border-slate-200/60">
                      <div className="text-[10px] uppercase font-bold text-slate-400">Followers</div>
                      <div className="text-sm font-extrabold text-slate-900">
                        {formatMetric(profile?.X?.followers)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bio & Background Statement Card */}
              <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xs">
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <FileTextOutlined className="text-slate-700" />
                    <h3 className="font-extrabold text-base text-slate-900">About & Bio</h3>
                  </div>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                  {profile?.bio ||
                    "No biography provided yet. Click 'Edit Profile' to add your creator bio, brand pitching notes, and content style summary."}
                </p>
              </div>
            </div>

            {/* Right Column: Rate Card & Additional Details */}
            <div className="space-y-6">
              {/* Rate Card */}
              <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xs">
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <CreditCardOutlined className="text-slate-700" />
                    <h3 className="font-extrabold text-base text-slate-900">Rate Card</h3>
                  </div>
                  <button
                    onClick={() => {
                      populateFormData(profile);
                      setActiveTab("pricing");
                      setIsEditModalOpen(true);
                    }}
                    className="text-xs font-bold text-red-600 hover:text-red-700 hover:underline cursor-pointer"
                  >
                    Edit Rates
                  </button>
                </div>

                <div className="space-y-3.5">
                  <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-200/60">
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-lg bg-red-100 text-red-700 flex items-center justify-center text-xs font-bold">
                        POST
                      </span>
                      <div>
                        <div className="text-xs font-bold text-slate-900">Sponsored Feed Post</div>
                        <div className="text-[10px] text-slate-400">Single image or carousel</div>
                      </div>
                    </div>
                    <div className="text-sm font-black text-slate-900">
                      {profile?.pricing?.post > 0 ? `$${profile.pricing.post}` : "Quote"}
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-200/60">
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center text-xs font-bold">
                        REEL
                      </span>
                      <div>
                        <div className="text-xs font-bold text-slate-900">Dedicated Reel / Video</div>
                        <div className="text-[10px] text-slate-400">30-60 sec short video</div>
                      </div>
                    </div>
                    <div className="text-sm font-black text-slate-900">
                      {profile?.pricing?.reel > 0 ? `$${profile.pricing.reel}` : "Quote"}
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-200/60">
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center text-xs font-bold">
                        STORY
                      </span>
                      <div>
                        <div className="text-xs font-bold text-slate-900">Story + Link</div>
                        <div className="text-[10px] text-slate-400">24h story frame + link</div>
                      </div>
                    </div>
                    <div className="text-sm font-black text-slate-900">
                      {profile?.pricing?.story > 0 ? `$${profile.pricing.story}` : "Quote"}
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-400 flex items-center gap-1.5">
                  <LockOutlined className="text-slate-400" />
                  <span>Rates are shared with interested brand partners during campaign proposals.</span>
                </div>
              </div>

              {/* Languages & Demographics */}
              <div className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-xs space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                  <TranslationOutlined className="text-slate-700" />
                  <h3 className="font-extrabold text-base text-slate-900">Spoken Languages</h3>
                </div>

                {languages.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {languages.map((lang, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold border border-slate-200/70"
                      >
                        {lang}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">No languages specified yet.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================== EDIT PROFILE MODAL ===================== */}
      {isEditModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between shrink-0 bg-slate-50/50">
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                  Edit Creator Profile
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Update your details, metrics, work items, and collaboration rates
                </p>
              </div>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Modal Navigation Tabs */}
            <div className="flex border-b border-slate-200/80 px-6 bg-white shrink-0 overflow-x-auto">
              <button
                type="button"
                onClick={() => setActiveTab("basic")}
                className={`py-3 px-4 text-xs font-bold border-b-2 transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  activeTab === "basic"
                    ? "border-red-600 text-red-600"
                    : "border-transparent text-slate-500 hover:text-slate-900"
                }`}
              >
                <UserOutlined />
                <span>Basic Info</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("social")}
                className={`py-3 px-4 text-xs font-bold border-b-2 transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  activeTab === "social"
                    ? "border-red-600 text-red-600"
                    : "border-transparent text-slate-500 hover:text-slate-900"
                }`}
              >
                <GlobalOutlined />
                <span>Social Channels</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("pricing")}
                className={`py-3 px-4 text-xs font-bold border-b-2 transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  activeTab === "pricing"
                    ? "border-red-600 text-red-600"
                    : "border-transparent text-slate-500 hover:text-slate-900"
                }`}
              >
                <CreditCardOutlined />
                <span>Rate Card</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("work")}
                className={`py-3 px-4 text-xs font-bold border-b-2 transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  activeTab === "work"
                    ? "border-red-600 text-red-600"
                    : "border-transparent text-slate-500 hover:text-slate-900"
                }`}
              >
                <FolderOutlined />
                <span>Work & Portfolio</span>
              </button>
            </div>

            {/* Modal Form Body */}
            <form onSubmit={handleSaveProfile} className="flex-1 overflow-y-auto p-6 space-y-5">
              {/* TAB 1: BASIC INFO */}
              {activeTab === "basic" && (
                <div className="space-y-4">
                  {/* Avatar Upload Preview */}
                  <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
                    <div className="w-16 h-16 rounded-2xl overflow-hidden bg-slate-200 shrink-0 border">
                      {avatarPreview ? (
                        <img src={avatarPreview} alt="Preview" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center font-bold text-slate-400">
                          Avatar
                        </div>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-800 mb-1">
                        Profile Avatar
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarChange}
                        className="text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-red-50 file:text-red-700 hover:file:bg-red-100 cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* Name */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                      placeholder="e.g. Alex Rivera"
                    />
                  </div>

                  {/* Location */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                      Primary Location
                    </label>
                    <input
                      type="text"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                      placeholder="e.g. Los Angeles, CA, USA"
                    />
                  </div>

                  {/* Languages */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                      Spoken Languages (Comma separated)
                    </label>
                    <input
                      type="text"
                      value={formData.languages}
                      onChange={(e) => setFormData({ ...formData, languages: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
                      placeholder="e.g. English, Spanish, French"
                    />
                  </div>

                  {/* Bio */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                      Creator Bio
                    </label>
                    <textarea
                      rows={3}
                      value={formData.bio}
                      onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 resize-none"
                      placeholder="Describe your content niche, storytelling approach, and brand experience..."
                    />
                  </div>

                  {/* Categories */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                      Content Categories / Niches
                    </label>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {POPULAR_CATEGORIES.map((cat) => {
                        const isSelected = formData.category.includes(cat);
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => toggleCategory(cat)}
                            className={`px-3 py-1 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                              isSelected
                                ? "bg-red-600 text-white border-red-600 shadow-xs"
                                : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                            }`}
                          >
                            {isSelected ? "✓ " : "+ "}
                            {cat}
                          </button>
                        );
                      })}
                    </div>

                    {/* Custom Category Input */}
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={formData.customCategory}
                        onChange={(e) => setFormData({ ...formData, customCategory: e.target.value })}
                        placeholder="Add custom niche..."
                        className="flex-1 px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs"
                      />
                      <button
                        type="button"
                        onClick={handleAddCustomCategory}
                        className="px-4 py-1.5 bg-slate-800 text-white text-xs font-bold rounded-xl cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: SOCIAL CHANNELS */}
              {activeTab === "social" && (
                <div className="space-y-4">
                  {/* Instagram */}
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                    <div className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                      <InstagramOutlined className="text-pink-500" />
                      <span>Instagram Profile</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          Handle (@)
                        </label>
                        <input
                          type="text"
                          value={formData.instagramUsername}
                          onChange={(e) =>
                            setFormData({ ...formData, instagramUsername: e.target.value })
                          }
                          placeholder="e.g. alexrivera"
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          Followers Count
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={formData.instagramFollowers}
                          onChange={(e) =>
                            setFormData({ ...formData, instagramFollowers: e.target.value })
                          }
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          Engagement Rate (%)
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          min="0"
                          max="100"
                          value={formData.instagramEngagement}
                          onChange={(e) =>
                            setFormData({ ...formData, instagramEngagement: e.target.value })
                          }
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold"
                        />
                      </div>
                    </div>
                  </div>

                  {/* YouTube */}
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                    <div className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                      <YoutubeOutlined className="text-red-500" />
                      <span>YouTube Channel</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          Channel Name
                        </label>
                        <input
                          type="text"
                          value={formData.youtubeChannel}
                          onChange={(e) =>
                            setFormData({ ...formData, youtubeChannel: e.target.value })
                          }
                          placeholder="e.g. Alex Tech Hub"
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          Subscribers
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={formData.youtubeSubscribers}
                          onChange={(e) =>
                            setFormData({ ...formData, youtubeSubscribers: e.target.value })
                          }
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          Engagement Rate (%)
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          min="0"
                          max="100"
                          value={formData.youtubeEngagement}
                          onChange={(e) =>
                            setFormData({ ...formData, youtubeEngagement: e.target.value })
                          }
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold"
                        />
                      </div>
                    </div>
                  </div>

                  {/* TikTok & X */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* TikTok */}
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                      <div className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                        <VideoCameraOutlined className="text-slate-800" />
                        <span>TikTok</span>
                      </div>
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={formData.tiktokUsername}
                          onChange={(e) =>
                            setFormData({ ...formData, tiktokUsername: e.target.value })
                          }
                          placeholder="TikTok @handle"
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold"
                        />
                        <input
                          type="number"
                          min="0"
                          value={formData.tiktokFollowers}
                          onChange={(e) =>
                            setFormData({ ...formData, tiktokFollowers: e.target.value })
                          }
                          placeholder="Followers count"
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold"
                        />
                      </div>
                    </div>

                    {/* X */}
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                      <div className="font-bold text-xs text-slate-900 flex items-center gap-1.5">
                        <TwitterOutlined className="text-sky-500" />
                        <span>X (Twitter)</span>
                      </div>
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={formData.xUsername}
                          onChange={(e) =>
                            setFormData({ ...formData, xUsername: e.target.value })
                          }
                          placeholder="X @handle"
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold"
                        />
                        <input
                          type="number"
                          min="0"
                          value={formData.xFollowers}
                          onChange={(e) =>
                            setFormData({ ...formData, xFollowers: e.target.value })
                          }
                          placeholder="Followers count"
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: PRICING & AVAILABILITY */}
              {activeTab === "pricing" && (
                <div className="space-y-4">
                  {/* Availability Toggle */}
                  <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                    <div>
                      <div className="text-xs font-bold text-slate-900">
                        Available for Collaborations
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Allow brands to discover and send campaign invites to you
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.availability}
                        onChange={(e) =>
                          setFormData({ ...formData, availability: e.target.checked })
                        }
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
                    </label>
                  </div>

                  {/* Rate Card Inputs */}
                  <div className="space-y-3">
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-4">
                      <div>
                        <div className="text-xs font-bold text-slate-900">Sponsored Feed Post ($)</div>
                        <div className="text-[11px] text-slate-400">Standard single post rate</div>
                      </div>
                      <div className="relative w-32">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">
                          $
                        </span>
                        <input
                          type="number"
                          min="0"
                          value={formData.pricingPost}
                          onChange={(e) =>
                            setFormData({ ...formData, pricingPost: e.target.value })
                          }
                          className="w-full pl-7 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-black text-right"
                        />
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-4">
                      <div>
                        <div className="text-xs font-bold text-slate-900">Dedicated Reel / Video ($)</div>
                        <div className="text-[11px] text-slate-400">Short video deliverable rate</div>
                      </div>
                      <div className="relative w-32">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">
                          $
                        </span>
                        <input
                          type="number"
                          min="0"
                          value={formData.pricingReel}
                          onChange={(e) =>
                            setFormData({ ...formData, pricingReel: e.target.value })
                          }
                          className="w-full pl-7 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-black text-right"
                        />
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-4">
                      <div>
                        <div className="text-xs font-bold text-slate-900">Story + Link ($)</div>
                        <div className="text-[11px] text-slate-400">24h story frame rate</div>
                      </div>
                      <div className="relative w-32">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">
                          $
                        </span>
                        <input
                          type="number"
                          min="0"
                          value={formData.pricingStory}
                          onChange={(e) =>
                            setFormData({ ...formData, pricingStory: e.target.value })
                          }
                          className="w-full pl-7 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-black text-right"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: WORK (title, url, engagement) */}
              {activeTab === "work" && (
                <div className="space-y-6">
                  {/* Form to Add Work */}
                  <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="font-extrabold text-xs text-slate-900 flex items-center gap-1.5">
                        <PlusOutlined className="text-red-500" />
                        <span>Add Work Item</span>
                      </div>
                      <span className="text-[10px] text-slate-400">
                        Add external work (title, url, engagement)
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {/* Title */}
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Work Title *
                        </label>
                        <input
                          type="text"
                          value={newWork.title}
                          onChange={(e) => setNewWork({ ...newWork, title: e.target.value })}
                          placeholder="e.g. Wireless Headphone Unboxing & Review"
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold"
                        />
                      </div>

                      {/* URL */}
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          URL / Live Link
                        </label>
                        <input
                          type="url"
                          value={newWork.url}
                          onChange={(e) => setNewWork({ ...newWork, url: e.target.value })}
                          placeholder="https://instagram.com/reel/..."
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold"
                        />
                      </div>

                      {/* Engagement */}
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Engagement
                        </label>
                        <input
                          type="text"
                          value={newWork.engagement}
                          onChange={(e) => setNewWork({ ...newWork, engagement: e.target.value })}
                          placeholder="e.g. 7.5% or 150K Views"
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleAddNewWork}
                      className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <PlusOutlined />
                      <span>Add Work to List</span>
                    </button>
                  </div>

                  {/* List of Added Works */}
                  <div className="space-y-3">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Work Items ({formData.work?.length || 0})
                    </div>

                    {formData.work && formData.work.length > 0 ? (
                      <div className="space-y-2.5">
                        {formData.work.map((item, idx) => (
                          <div
                            key={idx}
                            className="p-3.5 rounded-2xl bg-white border border-slate-200 flex items-center justify-between gap-3"
                          >
                            <div className="space-y-1 flex-1">
                              <div className="font-extrabold text-xs text-slate-900">
                                {item.title}
                              </div>
                              <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                                {item.engagement && (
                                  <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-bold text-[10px]">
                                    ⚡ {item.engagement}
                                  </span>
                                )}
                                {item.url && (
                                  <a
                                    href={item.url.startsWith("http") ? item.url : `https://${item.url}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-red-600 hover:underline truncate max-w-[200px]"
                                  >
                                    {item.url} ↗
                                  </a>
                                )}
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleRemoveWork(idx)}
                              className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 text-xs font-bold cursor-pointer"
                              title="Remove work"
                            >
                              <DeleteOutlined />
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic">
                        No work items added yet. Fill out the form above to add your previous work.
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Modal Footer Controls */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 active:from-red-700 active:to-rose-700 text-white font-bold text-xs rounded-xl shadow-md shadow-red-600/25 hover:shadow-red-600/35 transition-all disabled:opacity-50 flex items-center gap-2 cursor-pointer"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
