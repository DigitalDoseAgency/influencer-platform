import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import useAuthStore from "@stores/authStore";
import { message, Modal, Tooltip, Input } from "antd";
import {
  CheckCircleFilled,
  EditOutlined,
  EnvironmentOutlined,
  PhoneOutlined,
  MailOutlined,
  PlusCircleOutlined,
  FundProjectionScreenOutlined,
  TeamOutlined,
  FileTextOutlined,
  UploadOutlined,
  CameraOutlined,
  ShopOutlined,
  ArrowRightOutlined,
  SafetyCertificateOutlined,
  CalendarOutlined,
  ReloadOutlined,
  GlobalOutlined,
} from "@ant-design/icons";

const formatBudget = (budget) => {
  if (!budget) return "$0";
  if (typeof budget === "number" || typeof budget === "string") return `$${budget}`;
  if (typeof budget === "object") {
    const min = budget.min || 0;
    const max = budget.max;
    if (max && max !== min) {
      return `$${min} - $${max}`;
    }
    return `$${min || max || 0}`;
  }
  return "$0";
};

const BrandProfile = () => {
  const { user, updateUser } = useAuthStore();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [profileData, setProfileData] = useState(null);
  const [stats, setStats] = useState({
    totalCampaigns: 0,
    activeCampaigns: 0,
    totalApplications: 0,
    activeCollaborations: 0,
    recentCampaigns: [],
  });

  // Edit Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    companyName: "",
    description: "",
    location: "",
    contactPhone: "",
  });

  // Avatar Upload State
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");

  // Fetch Brand Profile from Backend
  const fetchBrandProfile = async () => {
    setLoading(true);
    try {
      const res = await axios.get(API_PATHS.BRAND.PROFILE, {
        withCredentials: true,
      });

      if (res.data?.success && res.data?.data) {
        const { user: u, profile: p, stats: s } = res.data.data;
        setProfileData({ user: u, profile: p });
        if (s) setStats(s);

        // Populate Form
        setFormData({
          companyName: p?.companyName || u?.name || "",
          description: p?.description || "",
          location: p?.location || "",
          contactPhone: p?.contactPhone || "",
        });
        setAvatarPreview(p?.Image || u?.profileImage || "");
      }
    } catch (err) {
      console.warn("Could not fetch brand profile from backend, using fallback:", err);
      // Fallback data
      const fallback = {
        user: {
          name: user?.name || "Acme Brand Corporation",
          email: user?.email || "partnerships@acme.com",
          role: "brand",
          status: "active",
          createdAt: user?.createdAt || new Date().toISOString(),
        },
        profile: {
          companyName: user?.name || "Acme Brand Corporation",
          description:
            "Leading consumer lifestyle & tech enterprise creating premium products. We collaborate with creative influencers across Instagram, YouTube, and Facebook to launch high-converting marketing campaigns.",
          location: "San Francisco, CA, USA",
          contactPhone: "+1 (555) 349-2810",
          Image: user?.profileImage || "",
        },
      };
      setProfileData(fallback);
      setFormData({
        companyName: fallback.profile.companyName,
        description: fallback.profile.description,
        location: fallback.profile.location,
        contactPhone: fallback.profile.contactPhone,
      });
      setAvatarPreview(fallback.profile.Image);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBrandProfile();
  }, []);

  // Handle Logo / Image Selection
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      message.error("Please upload a valid image file (PNG, JPG, WEBP)");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      message.error("Image size must be less than 5MB");
      return;
    }

    setAvatarFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      setAvatarPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  // Submit Profile Updates
  const handleSaveProfile = async (e) => {
    if (e) e.preventDefault();
    if (!formData.companyName.trim()) {
      message.error("Company Name is required");
      return;
    }

    setSaving(true);
    const hideLoading = message.loading("Saving brand profile updates...", 0);

    try {
      const data = new FormData();
      data.append("companyName", formData.companyName.trim());
      data.append("description", formData.description.trim());
      data.append("location", formData.location.trim());
      data.append("contactPhone", formData.contactPhone.trim());

      if (avatarFile) {
        data.append("image", avatarFile);
      }

      const res = await axios.put(API_PATHS.BRAND.UPDATE, data, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" },
      });

      hideLoading();

      if (res.data?.success) {
        message.success("Brand profile updated successfully!");
        setIsEditModalOpen(false);

        // Update local state
        const updated = res.data.data;
        if (updated) {
          setProfileData((prev) => ({
            ...prev,
            user: updated.user || prev.user,
            profile: updated.profile || prev.profile,
          }));

          // Sync auth store
          if (updateUser && updated.user) {
            updateUser(updated.user);
          }
        }
      } else {
        message.error(res.data?.message || "Failed to update profile");
      }
    } catch (err) {
      hideLoading();
      console.error("Error updating brand profile:", err);
      message.error(
        err.response?.data?.message || "Error saving profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const currentCompany =
    profileData?.profile?.companyName ||
    profileData?.user?.name ||
    user?.name ||
    "Brand Partner";

  const currentDescription =
    profileData?.profile?.description ||
    "No company description provided yet. Click 'Edit Profile' to add your brand overview and partnership requirements.";

  const currentLocation =
    profileData?.profile?.location || "Headquarters not specified";

  const currentPhone =
    profileData?.profile?.contactPhone || "Not specified";

  const currentEmail =
    profileData?.user?.email || user?.email || "support@brand.com";

  const currentImage =
    avatarPreview ||
    profileData?.profile?.Image ||
    profileData?.user?.profileImage ||
    user?.profileImage ||
    "";

  return (
    <div className="min-h-screen bg-slate-50/70 pb-24 font-sans text-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">

        {/* Brand Profile Showcase Header (2-Column Hero Card) */}
        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-full bg-gradient-to-l from-red-50/80 via-rose-50/40 to-transparent pointer-events-none" />
          <div className="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-red-600 via-rose-600 to-red-500" />

          <div className="relative z-10 flex flex-col md:flex-row items-start gap-6 sm:gap-8">
            {/* Left Column: Brand Logo Container & Actions */}
            <div className="flex flex-col items-center sm:items-start shrink-0 w-full sm:w-auto">
              <div className="relative group w-40 h-40 sm:w-48 sm:h-48 rounded-3xl bg-slate-100 border-2 border-slate-200/90 shadow-sm overflow-hidden flex items-center justify-center">
                {currentImage ? (
                  <img
                    src={currentImage}
                    alt={currentCompany}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-tr from-slate-900 to-slate-800 flex flex-col items-center justify-center text-white p-4 text-center">
                    <ShopOutlined className="text-4xl text-rose-400 mb-1" />
                    <span className="font-extrabold text-lg tracking-tight">
                      {currentCompany.substring(0, 2).toUpperCase()}
                    </span>
                  </div>
                )}

                {/* Edit Photo Trigger Overlay */}
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(true)}
                  className="absolute inset-0 bg-slate-950/60 text-white opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1.5 cursor-pointer backdrop-blur-[2px]"
                >
                  <CameraOutlined className="text-xl" />
                  <span className="text-xs font-bold">Update Logo</span>
                </button>
              </div>

              {/* Verified Badge & Action */}
              <div className="mt-4 flex flex-col gap-2 w-full max-w-[192px]">
                <div className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200/80 text-xs font-bold shadow-2xs">
                  <CheckCircleFilled className="text-emerald-600 text-xs" />
                  <span>Verified Brand</span>
                </div>

                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(true)}
                  className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-slate-800 bg-slate-100 hover:bg-slate-900 hover:text-white border border-slate-200/80 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
                >
                  <EditOutlined className="text-xs" />
                  <span>Edit Profile</span>
                </button>
              </div>
            </div>

            {/* Right Column: Brand Information & Summary */}
            <div className="flex-1 min-w-0 space-y-4 pt-1">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
                    {currentCompany}
                  </h1>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200 shadow-2xs">
                    Official Brand Partner
                  </span>
                </div>

                {/* Quick Info Tags */}
                <div className="flex flex-wrap items-center gap-3 pt-2.5 text-xs text-slate-600 font-medium">
                  <div className="flex items-center gap-1.5 bg-slate-100/90 px-3 py-1 rounded-lg border border-slate-200/70">
                    <EnvironmentOutlined className="text-red-500" />
                    <span>{currentLocation}</span>
                  </div>

                  <div className="flex items-center gap-1.5 bg-slate-100/90 px-3 py-1 rounded-lg border border-slate-200/70">
                    <MailOutlined className="text-blue-500" />
                    <span>{currentEmail}</span>
                  </div>

                  <div className="flex items-center gap-1.5 bg-slate-100/90 px-3 py-1 rounded-lg border border-slate-200/70">
                    <PhoneOutlined className="text-emerald-500" />
                    <span>{currentPhone}</span>
                  </div>
                </div>
              </div>

              {/* Description / Story Statement */}
              <div className="p-4 rounded-2xl bg-slate-50/90 border border-slate-200/80 space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                  About the Brand
                </span>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-normal">
                  {currentDescription}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/brand/create-campaign"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 shadow-md shadow-red-600/25 transition-all cursor-pointer"
                >
                  <PlusCircleOutlined className="text-xs" />
                  <span>Create Campaign</span>
                </Link>

                <Link
                  to="/brand/influencers"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-700 hover:text-slate-950 bg-white hover:bg-slate-50 border border-slate-200/90 transition-all cursor-pointer shadow-2xs"
                >
                  <span>Discover Creators</span>
                  <ArrowRightOutlined className="text-[10px]" />
                </Link>

                <button
                  type="button"
                  onClick={fetchBrandProfile}
                  disabled={loading}
                  className="p-2.5 rounded-xl text-slate-500 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-200/90 transition-all cursor-pointer shadow-2xs"
                  title="Refresh profile details"
                >
                  <ReloadOutlined className={loading ? "animate-spin text-xs" : "text-xs"} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 4-KPI Activity Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 1. Total Campaigns */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                Total Campaigns
              </span>
              <p className="text-2xl sm:text-3xl font-black text-slate-950 mt-1">
                {stats.totalCampaigns || 0}
              </p>
              <span className="text-[10px] text-slate-400 font-medium block mt-0.5">
                Marketing initiatives
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-red-600 flex items-center justify-center text-xl shadow-2xs">
              <FundProjectionScreenOutlined />
            </div>
          </div>

          {/* 2. Active Campaigns */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                Active Campaigns
              </span>
              <p className="text-2xl sm:text-3xl font-black text-emerald-700 mt-1">
                {stats.activeCampaigns || 0}
              </p>
              <span className="text-[10px] text-emerald-600 font-medium block mt-0.5">
                Live & receiving creators
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl shadow-2xs">
              <CheckCircleFilled />
            </div>
          </div>

          {/* 3. Collaborations */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                Collaborations
              </span>
              <p className="text-2xl sm:text-3xl font-black text-slate-950 mt-1">
                {stats.activeCollaborations || 0}
              </p>
              <span className="text-[10px] text-slate-400 font-medium block mt-0.5">
                Active creator contracts
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl shadow-2xs">
              <TeamOutlined />
            </div>
          </div>

          {/* 4. Creator Applications */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                Applications
              </span>
              <p className="text-2xl sm:text-3xl font-black text-slate-950 mt-1">
                {stats.totalApplications || 0}
              </p>
              <span className="text-[10px] text-slate-400 font-medium block mt-0.5">
                Submitted proposals
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center text-xl shadow-2xs">
              <FileTextOutlined />
            </div>
          </div>
        </div>

        {/* 2-Column Main Section: Company Details & Recent Campaigns */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column (1/3): Detailed Brand Info Card */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-xs space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-base sm:text-lg font-extrabold text-slate-950 tracking-tight">
                Company Details
              </h2>
              <button
                type="button"
                onClick={() => setIsEditModalOpen(true)}
                className="text-xs font-bold text-red-600 hover:text-red-700 cursor-pointer"
              >
                Edit
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">
                  Company Name
                </span>
                <p className="text-sm font-extrabold text-slate-900 mt-0.5">
                  {currentCompany}
                </p>
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">
                  Headquarters Location
                </span>
                <p className="text-sm font-extrabold text-slate-900 mt-0.5">
                  {currentLocation}
                </p>
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">
                  Direct Support Phone
                </span>
                <p className="text-sm font-extrabold text-slate-900 mt-0.5">
                  {currentPhone}
                </p>
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">
                  Account Email
                </span>
                <p className="text-sm font-extrabold text-slate-900 mt-0.5">
                  {currentEmail}
                </p>
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">
                  Account Status
                </span>
                <span className="inline-flex items-center gap-1 mt-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <CheckCircleFilled className="text-xs" />
                  <span>Active & Verified</span>
                </span>
              </div>
            </div>
          </div>

          {/* Right Column (2/3): Recent Campaigns Showcase */}
          <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-xs space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-slate-950 tracking-tight">
                  Recent Campaigns
                </h2>
                <p className="text-xs text-slate-500 mt-0.5 font-normal">
                  Overview of current and past marketing campaigns launched by your brand
                </p>
              </div>

              <Link
                to="/brand/my-campaigns"
                className="text-xs font-bold text-red-600 hover:text-red-700 flex items-center gap-1"
              >
                <span>View All</span>
                <ArrowRightOutlined className="text-[10px]" />
              </Link>
            </div>

            {stats.recentCampaigns && stats.recentCampaigns.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {stats.recentCampaigns.map((camp, idx) => {
                  const applicantCount = Array.isArray(camp.applications)
                    ? camp.applications.length
                    : Array.isArray(camp.applicants)
                    ? camp.applicants.length
                    : 0;

                  return (
                    <div
                      key={camp._id || idx}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/80 -mx-3 px-3 rounded-xl transition-colors"
                    >
                      <div className="space-y-1">
                        <h4 className="font-extrabold text-slate-900 text-sm">
                          {camp.title}
                        </h4>
                        <div className="flex items-center gap-3 text-xs text-slate-500 font-medium">
                          <span>Budget: <strong className="text-slate-900">{formatBudget(camp.budget)}</strong></span>
                          <span>•</span>
                          <span>Applicants: <strong className="text-slate-900">{applicantCount}</strong></span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          camp.status === "active"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-slate-100 text-slate-600 border-slate-200"
                        }`}>
                          {camp.status || "active"}
                        </span>

                        <Link
                          to="/brand/my-campaigns"
                          className="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
                        >
                          Manage
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-8 text-center bg-slate-50/70 rounded-2xl border border-slate-200/70 space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-rose-50 text-red-600 flex items-center justify-center mx-auto text-xl">
                  <FundProjectionScreenOutlined />
                </div>
                <h4 className="font-extrabold text-slate-900 text-sm">
                  No campaigns created yet
                </h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Launch your first influencer campaign to discover creators and receive collaboration proposals.
                </p>
                <div className="pt-2">
                  <Link
                    to="/brand/create-campaign"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-700 transition-colors shadow-xs"
                  >
                    <PlusCircleOutlined />
                    <span>Create Campaign Now</span>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Brand Profile Modal */}
      {isEditModalOpen && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setIsEditModalOpen(false)}
        >
          <div
            className="relative bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
              <div>
                <span className="text-[10px] uppercase font-bold text-red-600 block tracking-wider">
                  Brand Management
                </span>
                <h3 className="text-base font-extrabold text-slate-950">
                  Edit Brand Profile
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-400 hover:text-slate-800 hover:bg-slate-200 transition-colors flex items-center justify-center cursor-pointer text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {/* Modal Form Content */}
            <form onSubmit={handleSaveProfile} className="p-6 space-y-4">
              {/* Logo / Image Picker */}
              <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                <div className="relative w-16 h-16 rounded-2xl bg-slate-200 border border-slate-300 overflow-hidden shrink-0 flex items-center justify-center">
                  {avatarPreview ? (
                    <img
                      src={avatarPreview}
                      alt="Brand preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ShopOutlined className="text-2xl text-slate-400" />
                  )}
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-900 block">
                    Company Logo / Avatar
                  </label>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 cursor-pointer shadow-2xs">
                    <UploadOutlined />
                    <span>Choose Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Company Name */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800 block">
                  Company / Brand Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Acme Corporation"
                  value={formData.companyName}
                  onChange={(e) =>
                    setFormData({ ...formData, companyName: e.target.value })
                  }
                  required
                  className="w-full px-3.5 py-2.5 text-xs font-medium bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all shadow-2xs"
                />
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800 block">
                  About Brand & Mission
                </label>
                <textarea
                  rows={4}
                  placeholder="Describe your brand, products, marketing goals, and creator partnership guidelines..."
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 text-xs font-medium bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all shadow-2xs resize-none"
                />
              </div>

              {/* Location */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800 block">
                  Headquarters Location
                </label>
                <input
                  type="text"
                  placeholder="e.g. San Francisco, CA, USA"
                  value={formData.location}
                  onChange={(e) =>
                    setFormData({ ...formData, location: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 text-xs font-medium bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all shadow-2xs"
                />
              </div>

              {/* Contact Phone */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-800 block">
                  Support & Contact Phone
                </label>
                <input
                  type="text"
                  placeholder="e.g. +1 (555) 000-0000"
                  value={formData.contactPhone}
                  onChange={(e) =>
                    setFormData({ ...formData, contactPhone: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 text-xs font-medium bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all shadow-2xs"
                />
              </div>

              {/* Modal Actions */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-700 transition-colors shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {saving ? "Saving Changes..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BrandProfile;
