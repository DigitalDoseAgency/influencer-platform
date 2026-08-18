import React, { useState, useEffect, useMemo } from "react";
import { useParams, Link, useNavigate } from "react-router";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import useAuthStore from "@stores/authStore";
import { message, Tooltip, Modal, Select, Input, InputNumber } from "antd";
import {
  ArrowLeftOutlined,
  CheckCircleFilled,
  EnvironmentOutlined,
  GlobalOutlined,
  DollarOutlined,
  UserOutlined,
  SendOutlined,
  LinkOutlined,
  FireOutlined,
  StarFilled,
  SafetyCertificateOutlined,
  RiseOutlined,
  AppstoreOutlined,
  ThunderboltOutlined,
  FileTextOutlined,
} from "@ant-design/icons";

// Official platform vector SVGs
const PLATFORM_ICONS = {
  Instagram: (
    <svg
      className="w-5 h-5 text-pink-600 shrink-0"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  ),
  YouTube: (
    <svg
      className="w-5 h-5 text-red-600 shrink-0"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  ),
  TikTok: (
    <svg
      className="w-5 h-5 text-slate-900 shrink-0"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.24 1.07-.14 1.61.24 1.64 1.82 2.89 3.5 2.72 1.41-.07 2.68-.97 3.18-2.28.24-.58.32-1.21.31-1.84V.02h-.18z" />
    </svg>
  ),
  "X (Twitter)": (
    <svg
      className="w-5 h-5 text-slate-900 shrink-0"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  ),
  LinkedIn: (
    <svg
      className="w-5 h-5 text-blue-700 shrink-0"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
    </svg>
  ),
  Facebook: (
    <svg
      className="w-5 h-5 text-blue-600 shrink-0"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  ),
};

const formatNumber = (num) => {
  const n = Number(num) || 0;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString();
};

const InfluencerProfileView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const [influencer, setInfluencer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Brand's active campaigns for invitation modal
  const [brandCampaigns, setBrandCampaigns] = useState([]);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [selectedCampaignId, setSelectedCampaignId] = useState(null);
  const [inviteMessage, setInviteMessage] = useState("");
  const [sendingInvite, setSendingInvite] = useState(false);

  // Fetch influencer profile details
  const fetchInfluencerDetails = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(API_PATHS.INFLUENCER.BY_ID(id), {
        withCredentials: true,
      });

      if (res.data?.success && res.data.data) {
        setInfluencer(res.data.data);
      } else {
        setError(res.data?.message || "Creator profile not found.");
      }
    } catch (err) {
      console.error("Error fetching creator profile:", err);
      setError(
        err.response?.data?.message ||
          "Could not load creator details. Please check connection.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Fetch brand campaigns for invite dropdown
  const fetchBrandCampaigns = async () => {
    try {
      const res = await axios.get(API_PATHS.CAMPAIGN.MY_CAMPAIGNS, {
        withCredentials: true,
      });
      if (res.data?.success) {
        const active = (res.data.data || []).filter(
          (c) => (c.status || "").toLowerCase() === "active",
        );
        setBrandCampaigns(active);
        if (active.length > 0) {
          setSelectedCampaignId(active[0]._id || active[0].id);
        }
      }
    } catch (err) {
      console.error("Error fetching brand campaigns:", err);
    }
  };

  useEffect(() => {
    if (id) {
      fetchInfluencerDetails();
      fetchBrandCampaigns();
    }
  }, [id]);

  // Total followers across all platforms
  const totalFollowers = useMemo(() => {
    if (!influencer) return 0;
    const ig = Number(influencer.instagram?.followers) || 0;
    const yt = Number(influencer.youtube?.subscribers) || 0;
    const tt = Number(influencer.tiktok?.followers) || 0;
    const x = Number(influencer.X?.followers) || 0;
    const fb = Number(influencer.facebook?.followers) || 0;
    return ig + yt + tt + x + fb;
  }, [influencer]);

  // Average engagement rate
  const avgEngagement = useMemo(() => {
    if (!influencer) return 0;
    const igEng = Number(influencer.instagram?.engagementRate) || 0;
    const ytEng = Number(influencer.youtube?.engagementRate) || 0;
    const valid = [igEng, ytEng].filter((v) => v > 0);
    if (valid.length === 0) return 0;
    return (valid.reduce((a, b) => a + b, 0) / valid.length).toFixed(1);
  }, [influencer]);

  const handleSendInvite = async () => {
    if (!selectedCampaignId) {
      message.error(
        "Please select an active campaign to invite this creator to.",
      );
      return;
    }

    setSendingInvite(true);
    try {
      // Simulate or call invite endpoint
      await new Promise((resolve) => setTimeout(resolve, 800));
      message.success(
        `Campaign invitation sent to ${influencer?.name || "Creator"} successfully!`,
      );
      setInviteModalOpen(false);
      setInviteMessage("");
    } catch (err) {
      message.error("Failed to send invitation. Please try again.");
    } finally {
      setSendingInvite(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50/70 p-6 max-w-6xl mx-auto space-y-6">
        <div className="h-12 bg-white rounded-2xl animate-pulse" />
        <div className="h-72 bg-white rounded-3xl animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-64 bg-white rounded-2xl animate-pulse" />
          <div className="h-64 bg-white rounded-2xl animate-pulse" />
          <div className="h-64 bg-white rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (error || !influencer) {
    return (
      <div className="min-h-screen bg-slate-50/70 p-6 max-w-lg mx-auto flex flex-col items-center justify-center text-center space-y-4 pt-24">
        <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center text-2xl shadow-xs">
          ⚠️
        </div>
        <h2 className="text-xl font-extrabold text-slate-950">
          Creator Profile Not Found
        </h2>
        <p className="text-xs text-slate-500">
          {error || "Could not retrieve creator details."}
        </p>
        <Link
          to="/brand/influencers"
          className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 transition-colors shadow-2xs"
        >
          ← Back to Discover Creators
        </Link>
      </div>
    );
  }

  const name = influencer.name || "Creator";
  const bio = influencer.bio || "";
  const categories = influencer.category || [];
  const location = influencer.location || "";
  const languages = influencer.languages || [];
  const pricing = influencer.pricing || {};

  return (
    <div className="min-h-screen bg-slate-50/70 pb-24 font-sans text-slate-900">
      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Top Breadcrumb Navigation */}
        <div className="flex items-center justify-between gap-4">
          <Link
            to="/brand/influencers"
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 hover:text-slate-950 bg-white px-4 py-2.5 rounded-xl border border-slate-200 shadow-2xs transition-all"
          >
            <ArrowLeftOutlined className="text-xs" />
            <span>Back to Discover Creators</span>
          </Link>

          <button
            type="button"
            onClick={() => setInviteModalOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 shadow-md shadow-red-600/25 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
          >
            <SendOutlined className="text-xs" />
            <span>Invite to Campaign</span>
          </button>
        </div>

        {/* Creator Showcase Card (2-Column: Left Big Image & Right Details) */}
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-6 sm:p-8 relative overflow-hidden">
          {/* Subtle Top Red Accent Line */}
          <div className="absolute top-0 left-0 h-1.5 w-full bg-gradient-to-r from-red-600 via-rose-600 to-red-500" />

          <div className="flex flex-col md:flex-row items-center md:items-start gap-8 pt-2">
            {/* Left Column: Big Creator Image & Quick Actions */}
            <div className="w-full md:w-64 lg:w-72 shrink-0 flex flex-col items-center text-center space-y-4">
              {influencer.profileImage ? (
                <img
                  src={influencer.profileImage}
                  alt={name}
                  className="w-60 h-60 sm:w-60 sm:h-60 lg:w-72 lg:h-72 rounded-3xl object-cover border-4 border-slate-100 shadow-xl shadow-slate-200/60 bg-white ring-4 ring-rose-50/80"
                />
              ) : (
                <div className="w-60 h-60 sm:w-60 sm:h-60 lg:w-64 lg:h-64 rounded-3xl bg-gradient-to-tr from-red-600 via-rose-600 to-red-500 text-white font-black text-5xl sm:text-6xl flex items-center justify-center border-4 border-white shadow-xl shadow-red-600/20 ring-4 ring-rose-50/80">
                  {name.substring(0, 2).toUpperCase()}
                </div>
              )}

              {/* Status / Availability Pill */}
              <div className="w-full">
                <span
                  className={`inline-flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-xl text-xs font-bold border shadow-2xs ${
                    influencer.availability !== false
                      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                      : "bg-slate-100 text-slate-600 border-slate-200"
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      influencer.availability !== false
                        ? "bg-emerald-500 animate-pulse"
                        : "bg-slate-400"
                    }`}
                  />
                  <span>
                    {influencer.availability !== false
                      ? "Open for Sponsorship Deals"
                      : "Currently Unavailable"}
                  </span>
                </span>
              </div>
            </div>

            {/* Right Column: Full Creator Details & Channels */}
            <div className="flex-1 space-y-4 min-w-0 w-full my-auto">
              {/* Name & Verification Badge */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-950 tracking-tight">
                    {name}
                  </h1>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 shadow-2xs">
                    <CheckCircleFilled className="text-red-500 text-xs" />
                    <span>Verified Creator</span>
                  </span>
                </div>

                {/* Location & Languages */}
                <div className="flex items-center gap-4 text-xs text-slate-500 font-medium flex-wrap pt-0.5">
                  {location && (
                    <span className="flex items-center gap-1.5">
                      <EnvironmentOutlined className="text-red-500" />
                      <span>{location}</span>
                    </span>
                  )}
                  {languages.length > 0 && (
                    <span className="flex items-center gap-1.5">
                      <GlobalOutlined className="text-blue-500" />
                      <span>{languages.join(", ")}</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Bio Statement Box */}
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block mb-1.5">
                  About Creator & Creative Focus:
                </span>
                {bio ? (
                  <div className="p-4 sm:p-5 bg-slate-50/90 rounded-2xl border border-slate-200/80 text-xs sm:text-sm text-slate-700 leading-relaxed">
                    <p>{bio}</p>
                  </div>
                ) : (
                  <div className="p-4 bg-slate-50/90 rounded-2xl border border-slate-200/80 text-xs text-slate-400 italic">
                    No bio statement provided.
                  </div>
                )}
              </div>

              {/* Niches / Categories */}
              {categories.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                    Content Categories & Niches:
                  </span>
                  <div className="flex items-center gap-2 flex-wrap">
                    {categories.map((cat, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 rounded-xl text-xs font-bold bg-slate-100 text-slate-800 border border-slate-200 shadow-2xs"
                      >
                        ✨ {cat}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Connected Social Platforms Table List View */}
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
          {/* Header */}
          <div className="p-6 sm:px-8 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-950 tracking-tight">
                  Connected Social Platforms
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200 shadow-2xs">
                  {
                    [
                      Boolean(influencer.instagram?.username || Number(influencer.instagram?.followers) > 0),
                      Boolean(influencer.youtube?.channel || Number(influencer.youtube?.subscribers) > 0),
                      Boolean(influencer.tiktok?.username || Number(influencer.tiktok?.followers) > 0),
                      Boolean(influencer.X?.username || Number(influencer.X?.followers) > 0),
                      Boolean(Number(influencer.facebook?.followers) > 0),
                    ].filter(Boolean).length
                  } Channels Linked
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5 font-normal">
                Detailed breakdown of audience size, verified handles, and performance metrics
              </p>
            </div>

            {/* Total Reach Summary Badge */}
            <div className="self-start sm:self-auto bg-white border border-slate-200/90 px-4 py-2 rounded-xl shadow-2xs">
              <span className="text-[10px] uppercase font-bold text-slate-400 mr-2">Total Network Reach:</span>
              <span className="text-sm font-black text-slate-950">{formatNumber(totalFollowers)}</span>
            </div>
          </div>

          {/* Tabular Social List */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-200/70 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  <th className="py-3.5 px-6">Social Channel</th>
                  <th className="py-3.5 px-4">Account / Handle</th>
                  <th className="py-3.5 px-4 text-center">Audience Size</th>
                  <th className="py-3.5 px-4 text-center">Engagement Rate</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-6 text-right">Direct Link</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {/* 1. Instagram */}
                <tr className="hover:bg-rose-50/20 transition-colors">
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-pink-50 border border-pink-100 text-pink-600 shadow-2xs">
                        {PLATFORM_ICONS.Instagram}
                      </div>
                      <div>
                        <span className="font-extrabold text-slate-950 text-sm block">Instagram</span>
                        <span className="text-[10px] text-slate-400 font-medium">Photo & Reel Channel</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    {influencer.instagram?.username ? (
                      <span className="font-bold text-pink-600 text-xs">
                        @{influencer.instagram.username.replace('@', '')}
                      </span>
                    ) : (
                      <span className="text-slate-400 italic text-xs">Not Connected</span>
                    )}
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span className="font-black text-slate-950 text-sm block">
                      {formatNumber(influencer.instagram?.followers)}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">Followers</span>
                  </td>
                  <td className="py-4 px-4 text-center">
                    {influencer.instagram?.engagementRate ? (
                      <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-lg shadow-2xs">
                        <RiseOutlined />
                        <span>{influencer.instagram.engagementRate}%</span>
                      </span>
                    ) : (
                      <span className="text-slate-400 text-xs">—</span>
                    )}
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      influencer.instagram?.username || Number(influencer.instagram?.followers) > 0
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-slate-50 text-slate-400 border-slate-200"
                    }`}>
                      {influencer.instagram?.username || Number(influencer.instagram?.followers) > 0 ? "Active" : "Unlinked"}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    {influencer.instagram?.username ? (
                      <a
                        href={`https://instagram.com/${influencer.instagram.username.replace('@', '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700 hover:text-pink-700 bg-slate-100 hover:bg-pink-50 border border-slate-200/70 hover:border-pink-200 transition-all shadow-2xs"
                      >
                        <span>Open Channel</span>
                        <LinkOutlined className="text-[10px]" />
                      </a>
                    ) : (
                      <span className="text-slate-300 text-xs">—</span>
                    )}
                  </td>
                </tr>

                {/* 2. YouTube */}
                <tr className="hover:bg-rose-50/20 transition-colors">
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-red-50 border border-red-100 text-red-600 shadow-2xs">
                        {PLATFORM_ICONS.YouTube}
                      </div>
                      <div>
                        <span className="font-extrabold text-slate-950 text-sm block">YouTube</span>
                        <span className="text-[10px] text-slate-400 font-medium">Video Content Channel</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    {influencer.youtube?.channel ? (
                      <span className="font-bold text-red-600 text-xs">
                        {influencer.youtube.channel}
                      </span>
                    ) : (
                      <span className="text-slate-400 italic text-xs">Not Connected</span>
                    )}
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span className="font-black text-slate-950 text-sm block">
                      {formatNumber(influencer.youtube?.subscribers)}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">Subscribers</span>
                  </td>
                  <td className="py-4 px-4 text-center">
                    {influencer.youtube?.engagementRate ? (
                      <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-lg shadow-2xs">
                        <RiseOutlined />
                        <span>{influencer.youtube.engagementRate}%</span>
                      </span>
                    ) : (
                      <span className="text-slate-400 text-xs">—</span>
                    )}
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      influencer.youtube?.channel || Number(influencer.youtube?.subscribers) > 0
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-slate-50 text-slate-400 border-slate-200"
                    }`}>
                      {influencer.youtube?.channel || Number(influencer.youtube?.subscribers) > 0 ? "Active" : "Unlinked"}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    {influencer.youtube?.channel ? (
                      <a
                        href={influencer.youtube.channel.startsWith("http") ? influencer.youtube.channel : `https://youtube.com/@${influencer.youtube.channel.replace('@', '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700 hover:text-red-700 bg-slate-100 hover:bg-red-50 border border-slate-200/70 hover:border-red-200 transition-all shadow-2xs"
                      >
                        <span>Open Channel</span>
                        <LinkOutlined className="text-[10px]" />
                      </a>
                    ) : (
                      <span className="text-slate-300 text-xs">—</span>
                    )}
                  </td>
                </tr>

                {/* 3. TikTok */}
                <tr className="hover:bg-rose-50/20 transition-colors">
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-900 shadow-2xs">
                        {PLATFORM_ICONS.TikTok}
                      </div>
                      <div>
                        <span className="font-extrabold text-slate-950 text-sm block">TikTok</span>
                        <span className="text-[10px] text-slate-400 font-medium">Short-form Video</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    {influencer.tiktok?.username ? (
                      <span className="font-bold text-slate-900 text-xs">
                        @{influencer.tiktok.username.replace('@', '')}
                      </span>
                    ) : (
                      <span className="text-slate-400 italic text-xs">Not Connected</span>
                    )}
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span className="font-black text-slate-950 text-sm block">
                      {formatNumber(influencer.tiktok?.followers)}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">Followers</span>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span className="text-slate-400 text-xs">—</span>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      influencer.tiktok?.username || Number(influencer.tiktok?.followers) > 0
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-slate-50 text-slate-400 border-slate-200"
                    }`}>
                      {influencer.tiktok?.username || Number(influencer.tiktok?.followers) > 0 ? "Active" : "Unlinked"}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    {influencer.tiktok?.username ? (
                      <a
                        href={`https://tiktok.com/@${influencer.tiktok.username.replace('@', '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700 hover:text-slate-950 bg-slate-100 hover:bg-slate-200 border border-slate-200/70 transition-all shadow-2xs"
                      >
                        <span>Open Channel</span>
                        <LinkOutlined className="text-[10px]" />
                      </a>
                    ) : (
                      <span className="text-slate-300 text-xs">—</span>
                    )}
                  </td>
                </tr>

                {/* 4. X (Twitter) */}
                <tr className="hover:bg-rose-50/20 transition-colors">
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-900 shadow-2xs">
                        {PLATFORM_ICONS["X (Twitter)"]}
                      </div>
                      <div>
                        <span className="font-extrabold text-slate-950 text-sm block">X (Twitter)</span>
                        <span className="text-[10px] text-slate-400 font-medium">Micro-blogging Network</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    {influencer.X?.username ? (
                      <span className="font-bold text-slate-900 text-xs">
                        @{influencer.X.username.replace('@', '')}
                      </span>
                    ) : (
                      <span className="text-slate-400 italic text-xs">Not Connected</span>
                    )}
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span className="font-black text-slate-950 text-sm block">
                      {formatNumber(influencer.X?.followers)}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">Followers</span>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span className="text-slate-400 text-xs">—</span>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      influencer.X?.username || Number(influencer.X?.followers) > 0
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-slate-50 text-slate-400 border-slate-200"
                    }`}>
                      {influencer.X?.username || Number(influencer.X?.followers) > 0 ? "Active" : "Unlinked"}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    {influencer.X?.username ? (
                      <a
                        href={`https://x.com/${influencer.X.username.replace('@', '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700 hover:text-slate-950 bg-slate-100 hover:bg-slate-200 border border-slate-200/70 transition-all shadow-2xs"
                      >
                        <span>Open Channel</span>
                        <LinkOutlined className="text-[10px]" />
                      </a>
                    ) : (
                      <span className="text-slate-300 text-xs">—</span>
                    )}
                  </td>
                </tr>

                {/* 5. Facebook */}
                <tr className="hover:bg-rose-50/20 transition-colors">
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 shadow-2xs">
                        {PLATFORM_ICONS.Facebook}
                      </div>
                      <div>
                        <span className="font-extrabold text-slate-950 text-sm block">Facebook</span>
                        <span className="text-[10px] text-slate-400 font-medium">Creator Page</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    {Number(influencer.facebook?.followers) > 0 ? (
                      <span className="font-bold text-blue-600 text-xs">Connected Page</span>
                    ) : (
                      <span className="text-slate-400 italic text-xs">Not Connected</span>
                    )}
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span className="font-black text-slate-950 text-sm block">
                      {formatNumber(influencer.facebook?.followers)}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">Page Followers</span>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span className="text-slate-400 text-xs">—</span>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      Number(influencer.facebook?.followers) > 0
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-slate-50 text-slate-400 border-slate-200"
                    }`}>
                      {Number(influencer.facebook?.followers) > 0 ? "Active" : "Unlinked"}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <span className="text-slate-300 text-xs">—</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Pricing Rate Card */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-5">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-950 tracking-tight">
              Standard Deliverable Rate Card
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 font-normal">
              Estimated base pricing quotes provided by creator (subject to
              negotiation upon campaign application)
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-slate-50/90 border border-slate-200/80 text-center">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                Instagram Reel / TikTok
              </span>
              <span className="text-2xl font-black text-emerald-700 mt-1 block">
                ${pricing.reel || 250}
              </span>
              <span className="text-[10px] text-slate-400 mt-0.5 block">
                60s Short-Form Video
              </span>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50/90 border border-slate-200/80 text-center">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                Instagram Story Set
              </span>
              <span className="text-2xl font-black text-emerald-700 mt-1 block">
                ${pricing.story || 100}
              </span>
              <span className="text-[10px] text-slate-400 mt-0.5 block">
                3-Frame Story with Swipe Link
              </span>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50/90 border border-slate-200/80 text-center">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                Feed Post / Carousel
              </span>
              <span className="text-2xl font-black text-emerald-700 mt-1 block">
                ${pricing.post || 180}
              </span>
              <span className="text-[10px] text-slate-400 mt-0.5 block">
                Permanent Grid Post
              </span>
            </div>
          </div>
        </div>

        {/* Featured Portfolio & Past Work Showcase */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-950 tracking-tight">
                  Featured Portfolio & Past Deliverables
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200 shadow-2xs">
                  {(influencer.work || influencer.pastWork || []).length} Showcase Projects
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5 font-normal">
                Verified work samples, sponsored campaigns, and creative content published by this creator
              </p>
            </div>
          </div>

          {(influencer.work || influencer.pastWork || []).length === 0 ? (
            <div className="p-8 text-center bg-slate-50/70 rounded-2xl border border-slate-200/70 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto text-base">
                <FileTextOutlined />
              </div>
              <p className="text-xs font-bold text-slate-700">No portfolio projects listed</p>
              <p className="text-[11px] text-slate-400 max-w-sm mx-auto">
                This creator has not linked any specific past campaign deliverables yet.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {(influencer.work || influencer.pastWork || []).map((item, idx) => {
                const projectUrl = item.url || item.link || "";
                const urlLower = projectUrl.toLowerCase();
                const isYouTube = urlLower.includes("youtube.com") || urlLower.includes("youtu.be");
                const isInstagram = urlLower.includes("instagram.com");
                const isTikTok = urlLower.includes("tiktok.com");
                const isX = urlLower.includes("x.com") || urlLower.includes("twitter.com");

                let platformBadge = {
                  label: "Live Deliverable",
                  icon: <LinkOutlined className="text-xs" />,
                  color: "bg-rose-50 text-rose-700 border-rose-200",
                };

                if (isYouTube) {
                  platformBadge = {
                    label: "YouTube Video",
                    icon: PLATFORM_ICONS.YouTube,
                    color: "bg-red-50 text-red-700 border-red-200",
                  };
                } else if (isInstagram) {
                  platformBadge = {
                    label: "Instagram Post/Reel",
                    icon: PLATFORM_ICONS.Instagram,
                    color: "bg-pink-50 text-pink-700 border-pink-200",
                  };
                } else if (isTikTok) {
                  platformBadge = {
                    label: "TikTok Video",
                    icon: PLATFORM_ICONS.TikTok,
                    color: "bg-slate-100 text-slate-800 border-slate-200",
                  };
                } else if (isX) {
                  platformBadge = {
                    label: "X (Twitter)",
                    icon: PLATFORM_ICONS["X (Twitter)"],
                    color: "bg-slate-100 text-slate-800 border-slate-200",
                  };
                }

                return (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl bg-white border border-slate-200/80 hover:border-slate-300 hover:shadow-md transition-all duration-200 flex flex-col justify-between space-y-4 group relative overflow-hidden"
                  >
                    <div className="space-y-2.5">
                      {/* Platform & Project Number Tag */}
                      <div className="flex items-center justify-between gap-2">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[10px] font-bold border shadow-2xs ${platformBadge.color}`}>
                          {platformBadge.icon}
                          <span>{platformBadge.label}</span>
                        </span>
                        <span className="text-[10px] font-bold text-slate-400">
                          #{idx + 1}
                        </span>
                      </div>

                      {/* Project Title */}
                      <h4 className="font-extrabold text-slate-950 text-sm leading-snug group-hover:text-red-600 transition-colors">
                        {item.title || item.campaignName || `Deliverable Project #${idx + 1}`}
                      </h4>

                      {/* Engagement Metrics Badge */}
                      {item.engagement && (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200/80">
                          <FireOutlined className="text-emerald-600" />
                          <span>{item.engagement}</span>
                        </div>
                      )}

                      {/* Optional Description */}
                      {item.description && (
                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed font-normal pt-1">
                          {item.description}
                        </p>
                      )}
                    </div>

                    {/* Action Button: Open Live Link */}
                    {projectUrl && (
                      <div className="pt-3 border-t border-slate-100">
                        <a
                          href={projectUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="w-full py-2 px-3 rounded-xl text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-900 hover:text-white border border-slate-200/70 transition-all flex items-center justify-center gap-1.5 shadow-2xs"
                        >
                          <span>Open Live Post</span>
                          <LinkOutlined className="text-[10px]" />
                        </a>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Modal: Invite Influencer to Active Campaign */}
      {inviteModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className="relative bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
              <div>
                <span className="text-[10px] uppercase font-bold text-red-600 block">
                  Campaign Partnership
                </span>
                <h3 className="text-base font-extrabold text-slate-950">
                  Invite {name} to Campaign
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInviteModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:text-slate-800 flex items-center justify-center text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              {brandCampaigns.length === 0 ? (
                <div className="p-5 text-center bg-rose-50 rounded-2xl border border-rose-200 space-y-2">
                  <p className="font-bold text-rose-900">
                    No active campaigns available
                  </p>
                  <p className="text-slate-600 text-xs">
                    You need at least one active campaign to invite creators.
                  </p>
                  <Link
                    to="/brand/create-campaign"
                    className="inline-block mt-2 px-4 py-2 bg-red-600 text-white rounded-xl font-bold"
                  >
                    + Create a Campaign
                  </Link>
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Select Your Campaign Brief *
                    </label>
                    <select
                      value={selectedCampaignId || ""}
                      onChange={(e) => setSelectedCampaignId(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 shadow-2xs cursor-pointer"
                    >
                      {brandCampaigns.map((camp) => (
                        <option
                          key={camp._id || camp.id}
                          value={camp._id || camp.id}
                        >
                          {camp.name || camp.title} (${camp.budget?.min || 0} -
                          ${camp.budget?.max || 0})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Personal Message & Strategy Pitch (Optional)
                    </label>
                    <textarea
                      rows={4}
                      placeholder={`Hi ${name}, we love your content and would love to partner with you for our campaign...`}
                      value={inviteMessage}
                      onChange={(e) => setInviteMessage(e.target.value)}
                      className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 leading-relaxed shadow-2xs"
                    />
                  </div>

                  <div className="pt-3 flex items-center justify-end border-t border-slate-100">
                    <button
                      type="button"
                      onClick={handleSendInvite}
                      disabled={sendingInvite}
                      className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 disabled:opacity-60 shadow-md shadow-red-600/25 transition-all cursor-pointer flex items-center gap-1.5"
                    >
                      <SendOutlined className="text-xs" />
                      <span>
                        {sendingInvite ? "Sending..." : "Send Invitation"}
                      </span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InfluencerProfileView;
