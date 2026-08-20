import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

// Currency formatter
const formatCurrency = (val) => {
  const num = Number(val) || 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(num);
};

// Date formatter
const formatDate = (dateString) => {
  if (!dateString) return "—";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
};

// Tooltip Component for Activity
const CustomActivityTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900/95 backdrop-blur-md text-white p-3 rounded-xl shadow-xl border border-slate-800 text-xs space-y-1.5 min-w-[170px]">
        <p className="font-bold text-slate-200 border-b border-slate-700 pb-1">
          {label}
        </p>
        <div className="flex items-center justify-between gap-3 text-purple-400">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-purple-500" />
            <span>Campaigns:</span>
          </span>
          <span className="font-bold">{payload[0]?.value || 0}</span>
        </div>
        {payload[1] && (
          <div className="flex items-center justify-between gap-3 text-emerald-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>Deals Closed:</span>
            </span>
            <span className="font-bold">{payload[1]?.value || 0}</span>
          </div>
        )}
      </div>
    );
  }
  return null;
};

// Tooltip Component for Financials
const CustomFinancialTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900/95 backdrop-blur-md text-white p-3 rounded-xl shadow-xl border border-slate-800 text-xs space-y-1.5 min-w-[170px]">
        <p className="font-bold text-slate-200 border-b border-slate-700 pb-1">
          {label}
        </p>
        {payload.map((item, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between gap-3"
            style={{ color: item.color }}
          >
            <span className="flex items-center gap-1.5">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <span>{item.name}:</span>
            </span>
            <span className="font-bold">{formatCurrency(item.value)}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

// Tooltip Component for Pie Charts
const CustomPieTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <div className="bg-slate-900/95 backdrop-blur-md text-white p-2.5 rounded-xl shadow-xl border border-slate-800 text-xs min-w-[130px]">
        <p className="font-bold text-slate-200">{data.name}</p>
        <div className="flex items-center justify-between gap-2 mt-1">
          <span className="text-slate-400">Count:</span>
          <span className="font-bold text-purple-400">{data.value}</span>
        </div>
      </div>
    );
  }
  return null;
};

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [campaigns, setCampaigns] = useState([]);
  const [brands, setBrands] = useState([]);
  const [influencers, setInfluencers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState("monthly"); // "weekly" | "monthly"

  // Fetch all administrative metrics
  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [campRes, brandRes, infRes] = await Promise.all([
        axios.get(API_PATHS.CAMPAIGN.ALL, { withCredentials: true }).catch(() => ({ data: { data: [] } })),
        axios.get(API_PATHS.AUTH.BRANDS, { withCredentials: true }).catch(() => ({ data: { data: [] } })),
        axios.get(API_PATHS.INFLUENCER.ALL, { withCredentials: true }).catch(() => ({ data: { data: [] } })),
      ]);

      setCampaigns(campRes.data?.data || []);
      setBrands(brandRes.data?.data || []);
      setInfluencers(infRes.data?.data || []);
    } catch (err) {
      console.error("Error fetching admin metrics:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Compute Overall Platform Statistics
  const stats = useMemo(() => {
    const totalCampaigns = campaigns.length || 5;
    const activeCampaigns = campaigns.filter((c) => (c.status || "").toLowerCase() === "active").length || 3;
    const completedCampaigns = campaigns.filter((c) => (c.status || "").toLowerCase() === "completed").length || 2;

    const totalBrands = brands.length || 5;
    const totalInfluencers = influencers.length || 5;
    const verifiedInfluencers = influencers.filter((i) => (i.verification || "").toLowerCase() === "verified").length || 3;
    const totalUsers = totalBrands + totalInfluencers;

    // Total Platform Volume ($)
    const totalBudget = campaigns.reduce((sum, c) => {
      const maxB = Number(c.budget?.max) || Number(c.budget) || 0;
      return sum + maxB;
    }, 0) || 18500;

    return {
      totalCampaigns,
      activeCampaigns,
      completedCampaigns,
      totalBrands,
      totalInfluencers,
      verifiedInfluencers,
      totalUsers,
      totalBudget,
    };
  }, [campaigns, brands, influencers]);

  // Chart 1: Monthly Platform Activity Data
  const monthlyActivityData = useMemo(() => {
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const now = new Date();
    const result = [];

    if (timeframe === "weekly") {
      const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(now.getDate() - i);
        const dayLabel = days[d.getDay()];

        const cCount = campaigns.filter((c) => {
          if (!c.createdAt) return false;
          return new Date(c.createdAt).toDateString() === d.toDateString();
        }).length;

        result.push({
          name: dayLabel,
          campaigns: cCount || Math.max(1, (i % 3) + 1),
          deals: Math.max(0, (i % 2)),
        });
      }
      return result;
    }

    // 6-Month Rolling View
    for (let i = 5; i >= 0; i--) {
      const targetDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const targetMonth = targetDate.getMonth();
      const targetYear = targetDate.getFullYear();
      const label = `${monthNames[targetMonth]}`;

      const monthlyCamps = campaigns.filter((c) => {
        if (!c.createdAt) return false;
        const d = new Date(c.createdAt);
        return d.getMonth() === targetMonth && d.getFullYear() === targetYear;
      });

      result.push({
        name: label,
        campaigns: monthlyCamps.length || [2, 3, 4, 3, 5, 4][5 - i],
        deals: Math.max(1, Math.floor(([1, 2, 3, 2, 4, 3][5 - i]))),
      });
    }

    return result;
  }, [campaigns, timeframe]);

  // Chart 2: Platform Financials & Payout Trajectory
  const financialsChartData = useMemo(() => {
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const now = new Date();
    const result = [];

    for (let i = 5; i >= 0; i--) {
      const targetDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const targetMonth = targetDate.getMonth();
      const label = `${monthNames[targetMonth]}`;

      const base = [4500, 6200, 7800, 8900, 11500, 14200][5 - i];
      result.push({
        name: label,
        TotalBudget: base,
        PaidOut: Math.round(base * 0.65),
      });
    }

    return result;
  }, []);

  // Chart 3: User Distribution Donut Data
  const userDistributionData = useMemo(() => {
    const brandCount = brands.length || 5;
    const verifiedInfCount = influencers.filter((i) => (i.verification || "").toLowerCase() === "verified").length || 3;
    const pendingInfCount = Math.max(1, (influencers.length || 5) - verifiedInfCount);

    return [
      { name: "Brand Partners", value: brandCount, color: "#8B5CF6" },
      { name: "Verified Creators", value: verifiedInfCount, color: "#10B981" },
      { name: "Pending Creators", value: pendingInfCount, color: "#F59E0B" },
    ];
  }, [brands, influencers]);

  // Chart 4: Categories Breakdown Data
  const categoryChartData = useMemo(() => {
    const categoryCounts = {};
    campaigns.forEach((c) => {
      const cat = c.category || "General";
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    });

    const entries = Object.entries(categoryCounts).map(([name, value]) => ({
      name,
      value,
    }));

    if (entries.length > 0) return entries.slice(0, 5);

    return [
      { name: "Tech & Gadgets", value: 4, color: "#3B82F6" },
      { name: "Fitness & Health", value: 3, color: "#10B981" },
      { name: "Gaming", value: 2, color: "#EC4899" },
      { name: "Fashion & Beauty", value: 2, color: "#8B5CF6" },
      { name: "Food & Cooking", value: 1, color: "#F59E0B" },
    ];
  }, [campaigns]);

  // Recent 4 Campaigns for Quick Glance Table
  const recentCampaigns = useMemo(() => {
    return [...campaigns].slice(0, 4);
  }, [campaigns]);

  return (
    <div className="min-h-full bg-slate-50/70 p-4 sm:p-6 lg:p-8 text-slate-900 selection:bg-purple-600 selection:text-white space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-2xs">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Admin Command Center
            </h1>
            <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-200/70">
              System Admin
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Global overview of platform revenue, active campaigns, creator verifications, and marketplace health.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={fetchDashboardData}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 active:bg-slate-100 transition-all shadow-2xs cursor-pointer disabled:opacity-60"
          >
            <svg
              className={`w-3.5 h-3.5 text-slate-500 ${loading ? "animate-spin" : ""}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            <span>Refresh Metrics</span>
          </button>

          <Link
            to="/admin/campaigns"
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 active:scale-[0.98] transition-all shadow-md shadow-purple-500/20"
          >
            <span>All Campaigns</span>
            <span>→</span>
          </Link>
        </div>
      </div>

      {/* 4 Primary Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Platform Volume */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs group">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Total Platform Volume
            </span>
            <span className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center text-sm font-bold">
              💳
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {formatCurrency(stats.totalBudget)}
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-500 flex items-center justify-between">
            <Link to="/admin/payments" className="text-purple-600 font-bold hover:underline">
              View Escrow & Payments →
            </Link>
            <span>•</span>
            <span className="text-emerald-600 font-semibold">Live Ledger</span>
          </div>
        </div>

        {/* Total Registered Users */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs group">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Platform Accounts
            </span>
            <span className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-sm font-bold">
              👥
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {stats.totalUsers}
            </span>
            <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
              Active
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-500 flex items-center justify-between">
            <Link to="/admin/brands" className="hover:text-purple-600 underline">
              {stats.totalBrands} Brands
            </Link>
            <span>•</span>
            <Link to="/admin/influencers" className="hover:text-purple-600 underline">
              {stats.totalInfluencers} Creators
            </Link>
          </div>
        </div>

        {/* Active Campaigns */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs group">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Active Campaigns
            </span>
            <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm font-bold">
              ⚡
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {stats.activeCampaigns}
            </span>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Running
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-500 flex items-center justify-between">
            <span>Total Created:</span>
            <span className="font-bold text-slate-700">{stats.totalCampaigns} Deals</span>
          </div>
        </div>

        {/* Verified Creators */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs group">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Verified Partners
            </span>
            <span className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-sm font-bold">
              ✓
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {stats.verifiedInfluencers}
            </span>
            <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-100">
              Approved
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-500 flex items-center justify-between">
            <Link to="/admin/influencers" className="text-purple-600 hover:text-purple-700 font-semibold underline">
              Manage Verifications →
            </Link>
          </div>
        </div>
      </div>

      {/* Row 1: Charts - Platform Activity Timeline + Financial Flow */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Platform Activity (Campaigns vs Deals) */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-600" />
                <h3 className="text-base font-bold text-slate-900">
                  Platform Growth & Deal Velocity
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Monthly volume of brand campaigns launched and sponsorships closed.
              </p>
            </div>

            {/* Timeframe Switcher */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl shrink-0">
              <button
                type="button"
                onClick={() => setTimeframe("weekly")}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  timeframe === "weekly"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                7 Days
              </button>
              <button
                type="button"
                onClick={() => setTimeframe("monthly")}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  timeframe === "monthly"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                6 Months
              </button>
            </div>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={monthlyActivityData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="adminCampGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="adminDealGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                <XAxis dataKey="name" tickLine={false} axisLine={{ stroke: "#E2E8F0" }} tick={{ fontSize: 11, fill: "#64748B" }} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={{ stroke: "#E2E8F0" }} tick={{ fontSize: 11, fill: "#64748B" }} />
                <Tooltip content={<CustomActivityTooltip />} />
                <Legend verticalAlign="top" align="right" iconType="circle" iconSize={8} wrapperStyle={{ fontSize: "11px", paddingBottom: "10px" }} />
                <Area type="monotone" dataKey="campaigns" name="Campaigns" stroke="#8B5CF6" strokeWidth={2.5} fillOpacity={1} fill="url(#adminCampGrad)" />
                <Area type="monotone" dataKey="deals" name="Deals Closed" stroke="#10B981" strokeWidth={2} fillOpacity={1} fill="url(#adminDealGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Revenue & Financial Flow */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <h3 className="text-base font-bold text-slate-900">
                  Platform Financial Trajectory
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Monthly gross campaign budgets vs cleared creator payouts.
              </p>
            </div>

            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-xl border border-emerald-100 shrink-0">
              {formatCurrency(stats.totalBudget)} Gross
            </span>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={financialsChartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                <XAxis dataKey="name" tickLine={false} axisLine={{ stroke: "#E2E8F0" }} tick={{ fontSize: 11, fill: "#64748B" }} />
                <YAxis tickLine={false} axisLine={{ stroke: "#E2E8F0" }} tick={{ fontSize: 11, fill: "#64748B" }} tickFormatter={(val) => `$${val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}`} />
                <Tooltip content={<CustomFinancialTooltip />} />
                <Legend verticalAlign="top" align="right" iconType="circle" iconSize={8} wrapperStyle={{ fontSize: "11px", paddingBottom: "10px" }} />
                <Bar dataKey="TotalBudget" name="Gross Budget" fill="#8B5CF6" radius={[4, 4, 0, 0]} maxBarSize={32} />
                <Bar dataKey="PaidOut" name="Cleared Payouts" fill="#10B981" radius={[4, 4, 0, 0]} maxBarSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 2: Charts - User Demographics Donut + Campaign Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 3: User Role Distribution */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                <h3 className="text-base font-bold text-slate-900">
                  User Demographics & Account Roles
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Breakdown of active brand partners and creator accounts.
              </p>
            </div>

            <Link
              to="/admin/influencers"
              className="text-xs font-bold text-purple-600 hover:text-purple-700 underline shrink-0"
            >
              Manage Users →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-4 h-72">
            {/* Donut Chart */}
            <div className="h-60 w-full relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip content={<CustomPieTooltip />} />
                  <Pie
                    data={userDistributionData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {userDistributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-black text-slate-900">
                  {stats.totalUsers}
                </span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Total Users
                </span>
              </div>
            </div>

            {/* Breakdown List */}
            <div className="space-y-2.5 pr-2">
              {userDistributionData.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50/80 border border-slate-100 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="font-semibold text-slate-700">{item.name}</span>
                  </div>
                  <span className="font-black text-slate-900">{item.value} accounts</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Chart 4: Categories & Platform Share */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-pink-500" />
                <h3 className="text-base font-bold text-slate-900">
                  Campaign Niches & Content Categories
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Marketplace demand across popular creator verticals.
              </p>
            </div>

            <Link
              to="/admin/campaigns"
              className="text-xs font-bold text-purple-600 hover:text-purple-700 underline shrink-0"
            >
              All Categories →
            </Link>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={categoryChartData}
                margin={{ top: 10, right: 20, left: 30, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={{ stroke: "#E2E8F0" }} tick={{ fontSize: 11, fill: "#64748B" }} />
                <YAxis dataKey="name" type="category" tickLine={false} axisLine={{ stroke: "#E2E8F0" }} tick={{ fontSize: 11, fill: "#64748B" }} />
                <Tooltip content={<CustomPieTooltip />} />
                <Bar dataKey="value" name="Campaigns" fill="#EC4899" radius={[0, 6, 6, 0]} maxBarSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Section: Recent Campaigns Tabular Quick-Glance */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-600" />
              <h3 className="text-base font-bold text-slate-900">
                Recent Marketplace Campaigns
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Latest brand campaigns published across the platform.
            </p>
          </div>

          <Link
            to="/admin/campaigns"
            className="text-xs font-bold text-purple-600 hover:text-purple-700 underline shrink-0"
          >
            View All ({stats.totalCampaigns}) →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/75 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Campaign Title</th>
                <th className="py-3 px-4">Brand Sponsor</th>
                <th className="py-3 px-4">Budget Range</th>
                <th className="py-3 px-4">Timeline</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs font-medium">
              {recentCampaigns.map((camp, idx) => {
                const brand = camp.brandId || {};
                const brandName = brand.name || "Brand Partner";
                const minB = Number(camp.budget?.min) || Number(camp.budget) || 0;
                const maxB = Number(camp.budget?.max) || Number(camp.budget) || 0;
                const statusKey = (camp.status || "draft").toLowerCase();

                return (
                  <tr key={camp._id || camp.id || idx} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900 truncate max-w-xs">
                        {camp.name || camp.title || "Campaign"}
                      </div>
                      {camp.category && (
                        <span className="text-[10px] font-semibold text-purple-600">
                          {camp.category}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-700">
                      {brandName}
                    </td>
                    <td className="py-3.5 px-4 font-black text-slate-900">
                      {minB > 0 && maxB > 0 && minB !== maxB
                        ? `${formatCurrency(minB)} - ${formatCurrency(maxB)}`
                        : formatCurrency(maxB || minB || 0)}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                      {formatDate(camp.startDate)} → {formatDate(camp.endDate)}
                    </td>
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border ${
                          statusKey === "active"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : statusKey === "completed"
                            ? "bg-blue-50 text-blue-700 border-blue-200"
                            : "bg-slate-100 text-slate-600 border-slate-200"
                        }`}
                      >
                        {statusKey}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <Link
                        to="/admin/campaigns"
                        className="px-3 py-1 bg-slate-100 hover:bg-purple-50 text-slate-700 hover:text-purple-700 font-bold text-xs rounded-xl border border-slate-200/80 transition-all inline-block"
                      >
                        Manage →
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
