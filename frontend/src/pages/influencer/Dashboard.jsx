import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import useAuthStore from "@stores/authStore";
import {
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  WalletOutlined,
  UsergroupAddOutlined,
  TeamOutlined,
  FileTextOutlined,
  RiseOutlined,
  ReloadOutlined,
  ArrowRightOutlined,
  FundProjectionScreenOutlined,
  IdcardOutlined,
  CompassOutlined,
  LinkOutlined,
} from "@ant-design/icons";

// Currency formatter
const formatCurrency = (val) => {
  const num = Number(val) || 0;
  return `$${num.toLocaleString()}`;
};

// Number formatter (e.g. 1.2K, 3.4M)
const formatNumber = (val) => {
  const num = Number(val) || 0;
  if (num >= 1_000_000)
    return (num / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
  if (num >= 1_000) return (num / 1_000).toFixed(1).replace(/\.0$/, "") + "K";
  return num.toLocaleString();
};

// Date formatter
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

// Custom Tooltip for Earnings Area Chart
const CustomEarningsTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 text-white p-3 rounded-2xl shadow-xl border border-slate-800 text-xs space-y-1.5 min-w-[150px]">
        <p className="font-bold text-slate-300 border-b border-slate-800 pb-1">
          {label}
        </p>
        <div className="flex items-center justify-between gap-3 text-red-400">
          <span className="flex items-center gap-1.5 font-medium">
            <span className="w-2 h-2 rounded-full bg-red-500" />
            <span>Earnings:</span>
          </span>
          <span className="font-extrabold text-white">
            {formatCurrency(payload[0].value)}
          </span>
        </div>
      </div>
    );
  }
  return null;
};

// Custom Tooltip for Audience Donut Chart
const CustomAudienceTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <div className="bg-slate-900 text-white p-3 rounded-2xl shadow-xl border border-slate-800 text-xs min-w-[140px]">
        <p className="font-bold text-slate-300">{data.name}</p>
        <div className="flex items-center justify-between gap-2 mt-1">
          <span className="text-slate-400">Audience:</span>
          <span className="font-extrabold text-red-400">
            {formatNumber(data.value)}
          </span>
        </div>
      </div>
    );
  }
  return null;
};

export default function InfluencerDashboard() {
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [collaborations, setCollaborations] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState("monthly"); // "weekly" | "monthly"

  // Fetch Live Creator Dashboard Data for Authenticated User
  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [profileRes, collabRes, appRes] = await Promise.all([
        axios
          .get(API_PATHS.INFLUENCER.PROFILE, { withCredentials: true })
          .catch(() => ({ data: { data: null } })),
        axios
          .get(API_PATHS.COLLABORATION.MY_COLLABORATIONS, {
            withCredentials: true,
          })
          .catch(() => ({ data: { data: [] } })),
        axios
          .get(API_PATHS.CAMPAIGN.MY_APPLICATIONS, { withCredentials: true })
          .catch(() => ({ data: { data: [] } })),
      ]);

      setProfile(profileRes.data?.data || null);
      setCollaborations(
        Array.isArray(collabRes.data?.data) ? collabRes.data.data : [],
      );
      setApplications(Array.isArray(appRes.data?.data) ? appRes.data.data : []);
    } catch (err) {
      console.error("Error loading creator dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Compute Live Actual Statistics from Authenticated User's Data
  const stats = useMemo(() => {
    // Total Contract Value from actual collaborations
    const totalContractValue = collaborations.reduce(
      (sum, c) =>
        sum +
        (Number(c.agreedAmount) || Number(c.applicationId?.proposedPrice) || 0),
      0,
    );

    // Paid / Completed
    const paidCompleted = collaborations
      .filter(
        (c) =>
          c.paymentStatus === "released" ||
          c.paymentStatus === "paid" ||
          c.status === "completed",
      )
      .reduce(
        (sum, c) =>
          sum +
          (Number(c.agreedAmount) ||
            Number(c.applicationId?.proposedPrice) ||
            0),
        0,
      );

    // In Progress / Pending Release
    const inProcessing = Math.max(0, totalContractValue - paidCompleted);

    const activeCollabsCount = collaborations.filter(
      (c) => (c.status || "active") === "active" || c.status === "submitted",
    ).length;

    // Real Audience calculation from user's linked profile
    const igFollowers =
      Number(
        profile?.instagramAccount?.followersCount ||
          profile?.instagram?.followers,
      ) || 0;
    const ytSubscribers = Number(profile?.youtubeAccount?.subscriberCount) || 0;
    const fbFollowers = Number(profile?.facebook?.followers) || 0;
    const totalAudience = igFollowers + ytSubscribers + fbFollowers;

    // Real Application acceptance rate
    const acceptedApps = applications.filter(
      (a) => a.status === "accepted",
    ).length;
    const acceptanceRate = applications.length
      ? Math.round((acceptedApps / applications.length) * 100)
      : 0;

    return {
      totalContractValue,
      paidCompleted,
      inProcessing,
      activeCollabsCount,
      totalCollaborations: collaborations.length,
      totalApplications: applications.length,
      acceptedApps,
      acceptanceRate,
      totalAudience,
    };
  }, [collaborations, applications, profile]);

  // Chart 1: Real Audience Breakdown by Connected Channel
  const audienceChannelData = useMemo(() => {
    const channels = [];

    const igFollowers =
      Number(
        profile?.instagramAccount?.followersCount ||
          profile?.instagram?.followers,
      ) || 0;
    const igHandle =
      profile?.instagramAccount?.username || profile?.instagram?.username || "";
    if (igFollowers > 0 || igHandle) {
      channels.push({
        name: "Instagram",
        value: igFollowers,
        color: "#E1306C",
        handle: igHandle ? `@${igHandle.replace(/^@/, "")}` : "Connected",
      });
    }

    const ytSubs = Number(profile?.youtubeAccount?.subscriberCount) || 0;
    const ytHandle =
      profile?.youtubeAccount?.handle || profile?.youtubeAccount?.title || "";
    if (ytSubs > 0 || ytHandle) {
      channels.push({
        name: "YouTube",
        value: ytSubs,
        color: "#FF0000",
        handle: ytHandle || "Connected",
      });
    }

    return channels;
  }, [profile]);

  // Chart 2: Real Earnings & Deal Trajectory computed from actual collaborations
  const earningsTrendData = useMemo(() => {
    const now = new Date();

    if (timeframe === "weekly") {
      const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const result = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(now.getDate() - i);
        const dayKey = days[d.getDay()];

        // Compute actual collaboration earnings created on this day
        const dayEarnings = collaborations.reduce((sum, c) => {
          if (!c.createdAt) return sum;
          const cd = new Date(c.createdAt);
          if (cd.toDateString() === d.toDateString()) {
            return (
              sum +
              (Number(c.agreedAmount) ||
                Number(c.applicationId?.proposedPrice) ||
                0)
            );
          }
          return sum;
        }, 0);

        result.push({
          name: dayKey,
          earnings: dayEarnings,
        });
      }
      return result;
    }

    // 6-Month rolling view
    const monthNames = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    const result = [];
    for (let i = 5; i >= 0; i--) {
      const targetDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const targetMonth = targetDate.getMonth();
      const targetYear = targetDate.getFullYear();
      const label = `${monthNames[targetMonth]}`;

      const monthlyEarnings = collaborations.reduce((sum, c) => {
        if (!c.createdAt) return sum;
        const cd = new Date(c.createdAt);
        if (cd.getMonth() === targetMonth && cd.getFullYear() === targetYear) {
          return (
            sum +
            (Number(c.agreedAmount) ||
              Number(c.applicationId?.proposedPrice) ||
              0)
          );
        }
        return sum;
      }, 0);

      result.push({
        name: label,
        earnings: monthlyEarnings,
      });
    }
    return result;
  }, [timeframe, collaborations]);

  // Recent 4 Collaborations
  const recentCollaborations = useMemo(() => {
    return [...collaborations]
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .slice(0, 4);
  }, [collaborations]);

  // Recent 4 Applications
  const recentApplications = useMemo(() => {
    return [...applications]
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .slice(0, 4);
  }, [applications]);

  // Helper for collaboration price
  const getCollabPrice = (c) => {
    return (
      Number(c.agreedAmount) || Number(c.applicationId?.proposedPrice) || 0
    );
  };

  return (
    <div className="min-h-screen bg-slate-50/70 pb-24 font-sans text-slate-900 selection:bg-red-500 selection:text-white">
      <div className="w-full px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Top Header Banner */}
        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 shadow-xs relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="absolute top-0 right-0 w-80 h-full bg-gradient-to-l from-red-50/60 to-transparent pointer-events-none" />
          <div className="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-red-600 via-rose-600 to-red-500" />

          <div className="relative z-10 space-y-1">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
                Creator Studio Dashboard
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200/70 shadow-2xs">
                {profile?.verification === "verified"
                  ? "Verified Creator"
                  : "Influencer Portal"}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 font-normal">
              Welcome back{user?.name ? `, ${user.name}` : ""}! Track your brand
              partnerships, audience reach, pending deliverables, and earnings
              payouts.
            </p>
          </div>

          <div className="relative z-10 flex items-center gap-3 shrink-0 self-start md:self-auto">
            <button
              type="button"
              onClick={fetchDashboardData}
              disabled={loading}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all flex items-center gap-2 cursor-pointer shadow-2xs disabled:opacity-50"
            >
              <ReloadOutlined
                className={loading ? "animate-spin text-xs" : "text-xs"}
              />
              <span>Refresh</span>
            </button>

            <Link
              to="/influencer/campaigns"
              className="px-5 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-bold rounded-xl shadow-md shadow-red-600/20 hover:shadow-red-600/30 transition-all flex items-center gap-2 cursor-pointer"
            >
              <CompassOutlined className="text-sm" />
              <span>Explore Campaigns</span>
            </Link>
          </div>
        </div>

        {/* 4 Primary KPI Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 1. Total Contracted Earnings */}
          <div
            onClick={() => navigate("/influencer/payments")}
            className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-center justify-between hover:border-emerald-400 hover:shadow-md transition-all group cursor-pointer"
          >
            <div>
              <span className="text-[10px] uppercase font-bold text-emerald-800 tracking-wider block">
                Total Earnings
              </span>
              <p className="text-2xl sm:text-3xl font-black text-slate-950 mt-1">
                {formatCurrency(stats.totalContractValue)}
              </p>
              <div className="mt-1 flex items-center gap-2 text-[10px]">
                <span className="text-emerald-600 font-bold">
                  {formatCurrency(stats.paidCompleted)} Cleared
                </span>
                <span>•</span>
                <span className="text-amber-600 font-semibold">
                  {formatCurrency(stats.inProcessing)} In Progress
                </span>
              </div>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl shadow-2xs group-hover:scale-105 transition-transform">
              <WalletOutlined />
            </div>
          </div>

          {/* 2. Total Audience Reach */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-center justify-between hover:border-red-300 transition-all group">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                Audience Reach
              </span>
              <p className="text-2xl sm:text-3xl font-black text-slate-950 mt-1">
                {formatNumber(stats.totalAudience)}
              </p>
              <span className="text-[10px] text-slate-400 font-medium block mt-0.5">
                {audienceChannelData.length > 0
                  ? `${audienceChannelData.length} channels connected`
                  : "0 channels linked"}
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-red-600 flex items-center justify-center text-xl shadow-2xs group-hover:scale-105 transition-transform">
              <UsergroupAddOutlined />
            </div>
          </div>

          {/* 3. Active Brand Partnerships */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-center justify-between hover:border-blue-300 transition-all group">
            <div>
              <span className="text-[10px] uppercase font-bold text-blue-700 tracking-wider block">
                Active Deals
              </span>
              <p className="text-2xl sm:text-3xl font-black text-blue-600 mt-1">
                {stats.activeCollabsCount}
              </p>
              <span className="text-[10px] text-blue-600 font-medium block mt-0.5">
                {stats.totalCollaborations} lifetime brand contracts
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl shadow-2xs group-hover:scale-105 transition-transform">
              <TeamOutlined />
            </div>
          </div>

          {/* 4. Proposals & Win Rate */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-center justify-between hover:border-purple-300 transition-all group">
            <div>
              <span className="text-[10px] uppercase font-bold text-purple-700 tracking-wider block">
                Proposals Sent
              </span>
              <p className="text-2xl sm:text-3xl font-black text-purple-700 mt-1">
                {stats.totalApplications}
              </p>
              <span className="text-[10px] text-purple-600 font-medium block mt-0.5">
                {stats.acceptedApps} accepted ({stats.acceptanceRate}% win rate)
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center text-xl shadow-2xs group-hover:scale-105 transition-transform">
              <FileTextOutlined />
            </div>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Chart 1: Earnings Trajectory (2 Cols) */}
          <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <RiseOutlined className="text-red-500" />
                  <h3 className="text-base font-extrabold text-slate-900">
                    Earnings & Revenue Flow
                  </h3>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Actual compensation earned from your brand collaborations.
                </p>
              </div>

              {/* Timeframe selector */}
              <div className="bg-slate-100 p-1 rounded-xl inline-flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setTimeframe("weekly")}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    timeframe === "weekly"
                      ? "bg-white text-slate-900 shadow-2xs"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  7 Days
                </button>
                <button
                  type="button"
                  onClick={() => setTimeframe("monthly")}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    timeframe === "monthly"
                      ? "bg-white text-slate-900 shadow-2xs"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  6 Months
                </button>
              </div>
            </div>

            <div className="h-72 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={earningsTrendData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="creatorRedGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor="#EF4444"
                        stopOpacity={0.35}
                      />
                      <stop
                        offset="95%"
                        stopColor="#EF4444"
                        stopOpacity={0.0}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#F1F5F9"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="name"
                    tickLine={false}
                    axisLine={{ stroke: "#E2E8F0" }}
                    tick={{ fontSize: 11, fill: "#64748B" }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={{ stroke: "#E2E8F0" }}
                    tick={{ fontSize: 11, fill: "#64748B" }}
                    tickFormatter={(val) => `$${val}`}
                  />
                  <Tooltip content={<CustomEarningsTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="earnings"
                    name="Earnings"
                    stroke="#EF4444"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#creatorRedGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Real Audience Channel Breakdown (1 Col) */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs space-y-4 flex flex-col justify-between">
            <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Channel Reach
                </h3>
                <p className="text-xs text-slate-500">
                  Connected social channels
                </p>
              </div>
              <Link
                to="/influencer/profile"
                className="text-xs font-bold text-red-600 hover:text-red-700"
              >
                Edit Handles →
              </Link>
            </div>

            {audienceChannelData.length === 0 ? (
              <div className="py-10 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-rose-50 text-red-600 flex items-center justify-center text-xl mx-auto shadow-2xs">
                  <LinkOutlined />
                </div>
                <p className="text-xs font-bold text-slate-800">
                  No channels linked yet
                </p>
                <p className="text-[11px] text-slate-500 max-w-[200px] mx-auto">
                  Add your Instagram or YouTube handles in your profile to view
                  reach analytics.
                </p>
                <Link
                  to="/influencer/profile"
                  className="inline-block px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 shadow-2xs"
                >
                  Connect Channels
                </Link>
              </div>
            ) : (
              <>
                <div className="h-44 w-full relative flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Tooltip content={<CustomAudienceTooltip />} />
                      <Pie
                        data={audienceChannelData}
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={65}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {audienceChannelData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-xs text-slate-400 font-bold uppercase">
                      Reach
                    </span>
                    <span className="text-sm font-black text-slate-900">
                      {formatNumber(stats.totalAudience)}
                    </span>
                  </div>
                </div>

                {/* Platform Badges List */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  {audienceChannelData.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between text-xs font-medium"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="font-bold text-slate-800">
                          {item.name}
                        </span>
                      </div>
                      <span className="font-extrabold text-slate-900">
                        {formatNumber(item.value)}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Bottom Grid: Active Collaborations & Recent Proposals */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Active Collaborations Card */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Active Brand Collaborations
                </h3>
                <p className="text-xs text-slate-500">
                  Campaign partnerships and active deliverable requirements.
                </p>
              </div>
              <Link
                to="/influencer/collaborations"
                className="text-xs font-bold text-red-600 hover:text-red-700 flex items-center gap-1"
              >
                <span>All ({collaborations.length})</span>
                <ArrowRightOutlined className="text-[10px]" />
              </Link>
            </div>

            {recentCollaborations.length === 0 ? (
              <div className="p-8 text-center border-2 border-dashed border-slate-200 rounded-2xl space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl mx-auto shadow-2xs">
                  <TeamOutlined />
                </div>
                <p className="text-xs font-bold text-slate-800">
                  No active brand deals yet
                </p>
                <Link
                  to="/influencer/campaigns"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 shadow-md shadow-red-600/20"
                >
                  <CompassOutlined />
                  <span>Explore Open Campaigns</span>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentCollaborations.map((collab) => {
                  const collabId = collab._id || collab.id;
                  const brand = collab.brandId || {};
                  const campaign = collab.campaignId || {};
                  const brandName = brand.name || "Brand Partner";
                  const price = getCollabPrice(collab);

                  return (
                    <div
                      key={collabId}
                      onClick={() =>
                        navigate(`/influencer/collaborations/${collabId}`)
                      }
                      className="p-3.5 rounded-2xl bg-slate-50/70 hover:bg-slate-50 border border-slate-200/80 transition-all flex items-center justify-between gap-3 cursor-pointer group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {brand.profileImage ? (
                          <img
                            src={brand.profileImage}
                            alt={brandName}
                            className="w-10 h-10 rounded-2xl object-cover border border-slate-200 shadow-2xs shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-2xs">
                            {brandName.substring(0, 2).toUpperCase()}
                          </div>
                        )}

                        <div className="min-w-0 space-y-0.5">
                          <h4 className="text-sm font-extrabold text-slate-900 group-hover:text-red-600 transition-colors truncate">
                            {campaign.title ||
                              campaign.name ||
                              "Campaign Collaboration"}
                          </h4>
                          <p className="text-xs text-slate-500 truncate">
                            By {brandName}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-sm font-black text-emerald-700 block">
                          ${price.toLocaleString()}
                        </span>
                        <span className="text-[10px] text-red-600 font-bold group-hover:underline">
                          Workspace →
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Recent Applications Card */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Recent Applications Sent
                </h3>
                <p className="text-xs text-slate-500">
                  Proposals submitted to brand campaign briefs.
                </p>
              </div>
              <Link
                to="/influencer/applications"
                className="text-xs font-bold text-red-600 hover:text-red-700 flex items-center gap-1"
              >
                <span>All ({applications.length})</span>
                <ArrowRightOutlined className="text-[10px]" />
              </Link>
            </div>

            {recentApplications.length === 0 ? (
              <div className="p-8 text-center border-2 border-dashed border-slate-200 rounded-2xl space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center text-xl mx-auto shadow-2xs">
                  <FileTextOutlined />
                </div>
                <p className="text-xs font-bold text-slate-800">
                  No applications sent yet
                </p>
                <Link
                  to="/influencer/campaigns"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 shadow-2xs"
                >
                  <CompassOutlined />
                  <span>Browse Available Campaigns</span>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentApplications.map((app) => {
                  const appId = app._id || app.id;
                  const campaign = app.campaignId || {};

                  return (
                    <div
                      key={appId}
                      onClick={() => navigate(`/influencer/applications`)}
                      className="p-3.5 rounded-2xl bg-slate-50/70 hover:bg-slate-50 border border-slate-200/80 transition-all flex items-center justify-between gap-3 cursor-pointer group"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <h4 className="text-sm font-extrabold text-slate-900 group-hover:text-red-600 transition-colors truncate">
                          {campaign.title ||
                            campaign.name ||
                            "Campaign Application"}
                        </h4>
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span>Applied {formatDate(app.createdAt)}</span>
                          {app.proposedPrice && (
                            <>
                              <span>•</span>
                              <span className="font-bold text-slate-800">
                                ${Number(app.proposedPrice).toLocaleString()}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold capitalize shrink-0 ${
                          app.status === "accepted"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : app.status === "rejected"
                              ? "bg-rose-50 text-rose-700 border border-rose-200"
                              : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}
                      >
                        {app.status || "Pending"}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions Footer Bar */}
        <div className="bg-white border border-slate-200/90 rounded-3xl p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center text-lg shadow-2xs">
              <IdcardOutlined />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-extrabold text-slate-900">
                Enhance Your Creator Profile
              </h4>
              <p className="text-[11px] text-slate-500">
                Connect your YouTube and Instagram channels to attract
                high-paying brand sponsorships.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/influencer/profile"
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-all shadow-2xs flex items-center gap-1.5 cursor-pointer"
            >
              <IdcardOutlined />
              <span>Manage Profile</span>
            </Link>
            <Link
              to="/influencer/campaigns"
              className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-bold rounded-xl transition-all shadow-2xs flex items-center gap-1.5 cursor-pointer"
            >
              <CompassOutlined className="text-red-500" />
              <span>Explore Campaigns</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
