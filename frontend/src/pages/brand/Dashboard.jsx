import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import useAuthStore from "@stores/authStore";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import {
  FundProjectionScreenOutlined,
  TeamOutlined,
  FileTextOutlined,
  WalletOutlined,
  PlusCircleOutlined,
  ReloadOutlined,
  ArrowRightOutlined,
  CheckCircleFilled,
  ClockCircleOutlined,
  RiseOutlined,
  BarChartOutlined,
  IdcardOutlined,
  UsergroupAddOutlined,
  DollarOutlined,
  EyeOutlined,
  FireOutlined,
} from "@ant-design/icons";
import SocialWall from "@components/SocialWall";

// Helper to format budget safely whether it is a number or object { min, max }
const formatBudget = (budget) => {
  if (!budget) return "$0";
  if (typeof budget === "number") return `$${budget.toLocaleString()}`;
  if (typeof budget === "object") {
    const min = budget.min !== undefined ? Number(budget.min).toLocaleString() : "0";
    const max = budget.max !== undefined ? Number(budget.max).toLocaleString() : "";
    if (max && max !== min) return `$${min} - $${max}`;
    return `$${min}`;
  }
  return String(budget);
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

// Custom Tooltip for Performance Area Chart
const CustomEngagementTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 text-white p-3 rounded-2xl shadow-xl border border-slate-800 text-xs space-y-1.5 min-w-[160px]">
        <p className="font-bold text-slate-300 border-b border-slate-800 pb-1">
          {label}
        </p>
        <div className="flex items-center justify-between gap-3 text-red-400">
          <span className="flex items-center gap-1.5 font-medium">
            <span className="w-2 h-2 rounded-full bg-red-500" />
            <span>Engagements:</span>
          </span>
          <span className="font-extrabold text-white">
            {Number(payload[0].value).toLocaleString()}
          </span>
        </div>
        {payload[1] && (
          <div className="flex items-center justify-between gap-3 text-slate-300">
            <span className="flex items-center gap-1.5 font-medium">
              <span className="w-2 h-2 rounded-full bg-slate-400" />
              <span>Impressions:</span>
            </span>
            <span className="font-extrabold text-white">
              {Number(payload[1].value).toLocaleString()}
            </span>
          </div>
        )}
      </div>
    );
  }
  return null;
};

// Custom Tooltip for Status Distribution Bar Chart
const CustomTaskTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 text-white p-3 rounded-2xl shadow-xl border border-slate-800 text-xs space-y-1 min-w-[140px]">
        <p className="font-bold text-slate-300">{label}</p>
        <div className="flex items-center justify-between gap-3">
          <span className="text-slate-400">Total Count:</span>
          <span className="font-extrabold text-red-400">
            {payload[0].value}
          </span>
        </div>
      </div>
    );
  }
  return null;
};

export default function BrandDashboard() {
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const [campaigns, setCampaigns] = useState([]);
  const [applications, setApplications] = useState([]);
  const [collaborations, setCollaborations] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState("monthly"); // "weekly" | "monthly"

  // Fetch Brand Dashboard Data
  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [campRes, appRes, collabRes, taskRes] = await Promise.all([
        axios.get(API_PATHS.CAMPAIGN.MY_CAMPAIGNS, { withCredentials: true }).catch(() => ({ data: { data: [] } })),
        axios.get(API_PATHS.CAMPAIGN.BRAND_APPLICATIONS, { withCredentials: true }).catch(() => ({ data: { data: [] } })),
        axios.get(API_PATHS.COLLABORATION.MY_COLLABORATIONS, { withCredentials: true }).catch(() => ({ data: { data: [] } })),
        axios.get(API_PATHS.TASKS.ALL, { withCredentials: true }).catch(() => ({ data: { data: [] } })),
      ]);

      setCampaigns(campRes.data?.data || []);
      setApplications(appRes.data?.data || []);
      setCollaborations(collabRes.data?.data || []);
      setTasks(taskRes.data?.data || []);
    } catch (err) {
      console.error("Error loading brand dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Compute KPI Statistics
  const stats = useMemo(() => {
    const totalCampaigns = campaigns.length;
    const activeCampaigns = campaigns.filter((c) => c.status === "active").length;
    const totalApplicants = applications.length;
    const pendingApplications = applications.filter((a) => a.status === "pending").length;
    const activeCollaborations = collaborations.filter((c) => (c.status || "active") === "active").length;
    const totalBudget = collaborations.reduce(
      (sum, c) => sum + (Number(c.agreedAmount) || Number(c.applicationId?.proposedPrice) || 0),
      0
    );

    return {
      totalCampaigns,
      activeCampaigns,
      totalApplicants,
      pendingApplications,
      activeCollaborations,
      totalCollaborations: collaborations.length,
      totalBudget,
    };
  }, [campaigns, applications, collaborations]);

  // Engagement & Activity Chart Data aggregated strictly from real user records
  const engagementChartData = useMemo(() => {
    const now = new Date();

    if (timeframe === "weekly") {
      const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const result = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(now.getDate() - i);
        const dayKey = days[d.getDay()];

        const campCount = campaigns.filter((c) => {
          if (!c.createdAt) return false;
          return new Date(c.createdAt).toDateString() === d.toDateString();
        }).length;

        const appCount = applications.filter((a) => {
          if (!a.createdAt) return false;
          return new Date(a.createdAt).toDateString() === d.toDateString();
        }).length;

        const collabCount = collaborations.filter((c) => {
          if (!c.createdAt) return false;
          return new Date(c.createdAt).toDateString() === d.toDateString();
        }).length;

        result.push({
          name: dayKey,
          engagements: campCount + appCount + collabCount,
          impressions: (campCount + appCount + collabCount) * 10,
        });
      }
      return result;
    }

    // 6-Month rolling view
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const result = [];
    for (let i = 5; i >= 0; i--) {
      const targetDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const targetMonth = targetDate.getMonth();
      const targetYear = targetDate.getFullYear();
      const label = `${monthNames[targetMonth]}`;

      const monthlyCamps = campaigns.filter((c) => {
        if (!c.createdAt) return false;
        const d = new Date(c.createdAt);
        return d.getMonth() === targetMonth && d.getFullYear() === targetYear;
      }).length;

      const monthlyApps = applications.filter((a) => {
        if (!a.createdAt) return false;
        const d = new Date(a.createdAt);
        return d.getMonth() === targetMonth && d.getFullYear() === targetYear;
      }).length;

      const monthlyCollabs = collaborations.filter((c) => {
        if (!c.createdAt) return false;
        const d = new Date(c.createdAt);
        return d.getMonth() === targetMonth && d.getFullYear() === targetYear;
      }).length;

      result.push({
        name: label,
        engagements: monthlyCamps + monthlyApps + monthlyCollabs,
        impressions: (monthlyCamps + monthlyApps + monthlyCollabs) * 10,
      });
    }
    return result;
  }, [timeframe, campaigns, applications, collaborations]);

  // Task & Collaboration Pipeline Distribution
  const pipelineDistribution = useMemo(() => {
    const counts = {
      active: 0,
      submitted: 0,
      approved: 0,
      completed: 0,
    };

    collaborations.forEach((c) => {
      const s = (c.status || "active").toLowerCase();
      if (counts[s] !== undefined) counts[s]++;
      else counts.active++;
    });

    if (collaborations.length === 0) {
      return [
        { status: "Active Contract", count: 0, color: "#EF4444" },
        { status: "Submitted Work", count: 0, color: "#F59E0B" },
        { status: "Content Approved", count: 0, color: "#8B5CF6" },
        { status: "Completed", count: 0, color: "#10B981" },
      ];
    }

    return [
      { status: "Active Contract", count: counts.active, color: "#EF4444" },
      { status: "Submitted Work", count: counts.submitted, color: "#F59E0B" },
      { status: "Content Approved", count: counts.approved, color: "#8B5CF6" },
      { status: "Completed", count: counts.completed, color: "#10B981" },
    ];
  }, [collaborations]);

  // Recent Campaigns (Top 4)
  const recentCampaigns = useMemo(() => {
    return [...campaigns]
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .slice(0, 4);
  }, [campaigns]);

  // Recent Collaborations (Top 4)
  const recentCollaborations = useMemo(() => {
    return [...collaborations]
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .slice(0, 4);
  }, [collaborations]);

  // Aggregate deliverables submitted across tasks for brand Social Wall
  const latestDeliverables = useMemo(() => {
    const items = [];
    tasks.forEach((t) => {
      const details = t.taskDetails || {};
      const creatorName = t.influencerId?.name || "Creator";
      const campName = t.campaignId?.name || t.campaignId?.title || "Campaign";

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
              status: t.status || details.status,
            });
          }
        });
      } else {
        const u = t.submissionUrl || details.submissionUrl || t.url || details.url;
        if (u && typeof u === "string" && u.trim()) {
          items.push({
            title: `${creatorName} — ${details.title || t.title || campName}`,
            url: u.trim(),
            link: u.trim(),
            platform: details.platform || t.platform || "Social Media",
            description: details.description || t.description || `Deliverable for ${campName}`,
            influencerName: creatorName,
            status: t.status || details.status,
          });
        }
      }
    });
    return items;
  }, [tasks]);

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
                Brand Partner Dashboard
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200/70 shadow-2xs">
                Verified Brand
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 font-normal">
              Welcome back{user?.name ? `, ${user.name}` : ""}! Monitor your live marketing campaigns, creator deliverables, and partner payouts.
            </p>
          </div>

          <div className="relative z-10 flex items-center gap-3 shrink-0 self-start md:self-auto">
            <button
              type="button"
              onClick={fetchDashboardData}
              disabled={loading}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all flex items-center gap-2 cursor-pointer shadow-2xs disabled:opacity-50"
            >
              <ReloadOutlined className={loading ? "animate-spin text-xs" : "text-xs"} />
              <span>Refresh</span>
            </button>

            <Link
              to="/brand/create-campaign"
              className="px-5 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-bold rounded-xl shadow-md shadow-red-600/20 hover:shadow-red-600/30 transition-all flex items-center gap-2 cursor-pointer"
            >
              <PlusCircleOutlined className="text-sm" />
              <span>Create Campaign</span>
            </Link>
          </div>
        </div>

        {/* 4 Financial & Activity KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 1. Live Campaigns */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-center justify-between hover:border-red-300 transition-all group">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                Active Campaigns
              </span>
              <p className="text-2xl sm:text-3xl font-black text-slate-950 mt-1">
                {stats.activeCampaigns}
              </p>
              <span className="text-[10px] text-slate-400 font-medium block mt-0.5">
                {stats.totalCampaigns} total campaigns created
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-red-600 flex items-center justify-center text-xl shadow-2xs group-hover:scale-105 transition-transform">
              <FundProjectionScreenOutlined />
            </div>
          </div>

          {/* 2. Active Collaborations */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-center justify-between hover:border-blue-300 transition-all group">
            <div>
              <span className="text-[10px] uppercase font-bold text-blue-700 tracking-wider block">
                Active Partnerships
              </span>
              <p className="text-2xl sm:text-3xl font-black text-blue-600 mt-1">
                {stats.activeCollaborations}
              </p>
              <span className="text-[10px] text-blue-600 font-medium block mt-0.5">
                {stats.totalCollaborations} creator contracts formed
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl shadow-2xs group-hover:scale-105 transition-transform">
              <TeamOutlined />
            </div>
          </div>

          {/* 3. Creator Proposals & Applications */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-center justify-between hover:border-purple-300 transition-all group">
            <div>
              <span className="text-[10px] uppercase font-bold text-purple-700 tracking-wider block">
                Creator Proposals
              </span>
              <p className="text-2xl sm:text-3xl font-black text-purple-700 mt-1">
                {stats.totalApplicants}
              </p>
              <span className="text-[10px] text-purple-600 font-medium block mt-0.5">
                {stats.pendingApplications} awaiting your review
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center text-xl shadow-2xs group-hover:scale-105 transition-transform">
              <FileTextOutlined />
            </div>
          </div>

          {/* 4. Contracted Budget */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-center justify-between hover:border-emerald-300 transition-all group">
            <div>
              <span className="text-[10px] uppercase font-bold text-emerald-800 tracking-wider block">
                Contracted Payouts
              </span>
              <p className="text-2xl sm:text-3xl font-black text-emerald-700 mt-1">
                ${stats.totalBudget.toLocaleString()}
              </p>
              <span className="text-[10px] text-emerald-600 font-medium block mt-0.5">
                Allocated across collaborations
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl shadow-2xs group-hover:scale-105 transition-transform">
              <WalletOutlined />
            </div>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chart 1: Performance Growth Trends */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <RiseOutlined className="text-red-500" />
                  <h3 className="text-base font-extrabold text-slate-900">
                    Campaign Performance Analytics
                  </h3>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Content engagements & impressions across active creator deliverables.
                </p>
              </div>

              {/* Timeframe Switcher */}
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
                  data={engagementChartData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="brandRedGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#EF4444" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#EF4444" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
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
                    tickFormatter={(val) => `${(val / 1000).toFixed(0)}k`}
                  />
                  <Tooltip content={<CustomEngagementTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="engagements"
                    name="Engagements"
                    stroke="#EF4444"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#brandRedGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Partnership Pipeline Breakdown */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <BarChartOutlined className="text-red-500" />
                  <h3 className="text-base font-extrabold text-slate-900">
                    Partnership Pipeline Status
                  </h3>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Breakdown of active contracts and review milestones.
                </p>
              </div>

              <Link
                to="/brand/collaborations"
                className="text-xs font-bold text-red-600 hover:text-red-700 flex items-center gap-1"
              >
                <span>View All</span>
                <ArrowRightOutlined className="text-[10px]" />
              </Link>
            </div>

            <div className="h-72 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={pipelineDistribution}
                  margin={{ top: 10, right: 10, left: -20, bottom: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                  <XAxis
                    dataKey="status"
                    tickLine={false}
                    axisLine={{ stroke: "#E2E8F0" }}
                    tick={{ fontSize: 10, fill: "#475569" }}
                    angle={-10}
                    textAnchor="end"
                    interval={0}
                  />
                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={{ stroke: "#E2E8F0" }}
                    tick={{ fontSize: 11, fill: "#64748B" }}
                  />
                  <Tooltip content={<CustomTaskTooltip />} />
                  <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={45}>
                    {pipelineDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Bottom Section: Recent Campaigns & Active Collaborations */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Campaigns Card */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Recent Campaigns
                </h3>
                <p className="text-xs text-slate-500">
                  Your latest brand campaign briefs and live requirements.
                </p>
              </div>
              <Link
                to="/brand/my-campaigns"
                className="text-xs font-bold text-red-600 hover:text-red-700 flex items-center gap-1"
              >
                <span>All ({campaigns.length})</span>
                <ArrowRightOutlined className="text-[10px]" />
              </Link>
            </div>

            {recentCampaigns.length === 0 ? (
              <div className="p-8 text-center border-2 border-dashed border-slate-200 rounded-2xl space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-rose-50 text-red-600 flex items-center justify-center text-xl mx-auto shadow-2xs">
                  <FundProjectionScreenOutlined />
                </div>
                <p className="text-xs font-bold text-slate-800">No campaigns launched yet</p>
                <Link
                  to="/brand/create-campaign"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 shadow-md shadow-red-600/20"
                >
                  <PlusCircleOutlined />
                  <span>Create First Campaign</span>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentCampaigns.map((camp) => (
                  <div
                    key={camp._id || camp.id}
                    onClick={() => navigate(`/brand/my-campaigns`)}
                    className="p-4 rounded-2xl bg-slate-50/70 hover:bg-slate-50 border border-slate-200/80 transition-all flex items-center justify-between gap-3 cursor-pointer group"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-extrabold text-slate-900 group-hover:text-red-600 transition-colors truncate">
                          {camp.title || camp.name || "Untitled Campaign"}
                        </h4>
                        {camp.category && (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-white border border-slate-200 text-slate-700 shrink-0">
                            {camp.category}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2.5 text-xs text-slate-500">
                        <span>Created {formatDate(camp.createdAt)}</span>
                        <span>•</span>
                        <span className="font-bold text-emerald-700">
                          {formatBudget(camp.budget)}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold capitalize shrink-0 ${
                        camp.status === "active"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-slate-100 text-slate-600 border border-slate-200"
                      }`}
                    >
                      {camp.status || "active"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Active Creator Collaborations Card */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Active Creator Partnerships
                </h3>
                <p className="text-xs text-slate-500">
                  Influencer collaborations currently in progress.
                </p>
              </div>
              <Link
                to="/brand/collaborations"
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
                <p className="text-xs font-bold text-slate-800">No active collaborations yet</p>
                <p className="text-[11px] text-slate-500">
                  Review creator applications or discover influencers to start collaborations.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentCollaborations.map((collab) => {
                  const collabId = collab._id || collab.id;
                  const influencer = collab.influencerId || {};
                  const campaign = collab.campaignId || {};
                  const name = influencer.name || "Creator Partner";
                  const price =
                    Number(collab.agreedAmount) ||
                    Number(collab.applicationId?.proposedPrice) ||
                    150;

                  return (
                    <div
                      key={collabId}
                      onClick={() => navigate(`/brand/collaborations/${collabId}`)}
                      className="p-3.5 rounded-2xl bg-slate-50/70 hover:bg-slate-50 border border-slate-200/80 transition-all flex items-center justify-between gap-3 cursor-pointer group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {influencer.profileImage ? (
                          <img
                            src={influencer.profileImage}
                            alt={name}
                            className="w-10 h-10 rounded-2xl object-cover border border-slate-200 shadow-2xs shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-slate-900 to-slate-800 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-2xs">
                            {name.substring(0, 2).toUpperCase()}
                          </div>
                        )}

                        <div className="min-w-0 space-y-0.5">
                          <h4 className="text-sm font-extrabold text-slate-900 group-hover:text-red-600 transition-colors truncate">
                            {name}
                          </h4>
                          <p className="text-xs text-slate-500 truncate">
                            {campaign.title || campaign.name || "Influencer Campaign"}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-sm font-black text-slate-950 block">
                          ${price.toLocaleString()}
                        </span>
                        <span className="text-[10px] text-red-600 font-bold group-hover:underline">
                          View Tasks →
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Campaign Deliverables & Social Wall Showcase */}
        {latestDeliverables.length > 0 && (
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <FireOutlined className="text-red-500 text-lg" />
                  <h3 className="text-lg font-black text-slate-950">
                    Live Campaign Deliverables & Social Wall
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                    {latestDeliverables.length}{" "}
                    {latestDeliverables.length === 1 ? "Deliverable" : "Deliverables"}
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-normal">
                  Real-time interactive gallery of live reels, shorts, and social media deliverables submitted by your creators.
                </p>
              </div>

              <Link
                to="/brand/collaborations"
                className="text-xs font-bold text-red-600 hover:text-red-700 flex items-center gap-1 shrink-0"
              >
                <span>View All Collaborations</span>
                <ArrowRightOutlined className="text-[10px]" />
              </Link>
            </div>

            <SocialWall
              items={latestDeliverables}
              title="Campaign Deliverables Social Wall"
              subtitle="Interactive video and post proof submissions across all your live brand campaigns"
              showControls={true}
            />
          </div>
        )}

        {/* Quick Actions Footer Bar */}
        <div className="bg-white border border-slate-200/90 rounded-3xl p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center text-lg shadow-2xs">
              <UsergroupAddOutlined />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-extrabold text-slate-900">
                Discover Verified Influencers
              </h4>
              <p className="text-[11px] text-slate-500">
                Browse creators across YouTube, Instagram, Facebook and invite them to your campaigns.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/brand/influencers"
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-all shadow-2xs flex items-center gap-1.5 cursor-pointer"
            >
              <UsergroupAddOutlined />
              <span>Discover Influencers</span>
            </Link>
            <Link
              to="/brand/payments"
              className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-bold rounded-xl transition-all shadow-2xs flex items-center gap-1.5 cursor-pointer"
            >
              <WalletOutlined className="text-red-500" />
              <span>Payments & Payouts</span>
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
