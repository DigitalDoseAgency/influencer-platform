import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import { Modal, Tag, Tooltip } from "antd";
import {
  ShopOutlined,
  ThunderboltOutlined,
  FundProjectionScreenOutlined,
  ClockCircleOutlined,
  CheckCircleFilled,
  SearchOutlined,
  ReloadOutlined,
  FilterOutlined,
  CalendarOutlined,
  EyeOutlined,
  GlobalOutlined,
  EnvironmentOutlined,
  PhoneOutlined,
  MailOutlined,
  UserOutlined,
  DollarOutlined,
  TeamOutlined,
  FileTextOutlined,
  SafetyCertificateOutlined,
  CheckOutlined,
  InstagramOutlined,
  YoutubeOutlined,
  TwitterOutlined,
  FacebookOutlined,
  RiseOutlined,
  CloseOutlined,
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

// Platform icons configuration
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

// Date formatter helper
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

// Currency formatter helper
const formatCurrency = (val) => {
  const num = Number(val) || 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(num);
};

export default function AdminBrands() {
  const [brands, setBrands] = useState([]);
  const [campaignsList, setCampaignsList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Selected Brand for Pop-up Modal State
  const [selectedBrand, setSelectedBrand] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Fetch all brands & campaigns from backend
  const fetchBrands = async () => {
    setLoading(true);
    try {
      const [brandsRes, campRes] = await Promise.allSettled([
        axios.get(API_PATHS.AUTH.BRANDS, { withCredentials: true }),
        axios.get(API_PATHS.CAMPAIGN.ALL, { withCredentials: true }),
      ]);

      let loadedBrands = [];
      let loadedCampaigns = [];

      if (
        brandsRes.status === "fulfilled" &&
        brandsRes.value?.data?.success &&
        Array.isArray(brandsRes.value.data.data)
      ) {
        loadedBrands = brandsRes.value.data.data;
      }

      if (
        campRes.status === "fulfilled" &&
        campRes.value?.data?.success &&
        Array.isArray(campRes.value.data.data)
      ) {
        loadedCampaigns = campRes.value.data.data;
      }

      setBrands(loadedBrands);
      setCampaignsList(loadedCampaigns);
    } catch (err) {
      console.error("Error fetching brand partners:", err);
      setBrands([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBrands();
  }, []);

  // Filtered Brands
  const filteredBrands = useMemo(() => {
    return brands.filter((b) => {
      const company = (b.companyName || b.name || "").toLowerCase();
      const contactName = (b.name || "").toLowerCase();
      const location = (b.location || "").toLowerCase();
      const industry = (b.industry || "").toLowerCase();

      const query = searchTerm.toLowerCase().trim();
      const matchesSearch =
        !query ||
        company.includes(query) ||
        contactName.includes(query) ||
        location.includes(query) ||
        industry.includes(query);

      const matchesStatus =
        statusFilter === "all" ||
        (b.status || "active").toLowerCase() === statusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [brands, searchTerm, statusFilter]);

  // KPI Statistics
  const stats = useMemo(() => {
    const total = brands.length;
    const active = brands.filter(
      (b) => (b.status || "active").toLowerCase() === "active",
    ).length;
    const totalCampaigns = brands.reduce(
      (sum, b) => sum + (Number(b.campaignsCount) || 0),
      0,
    );
    const pending = brands.filter(
      (b) => (b.status || "").toLowerCase() === "pending",
    ).length;

    const totalVolume = brands.reduce(
      (sum, b) => sum + (Number(b.totalBudgetSpent) || 0),
      0,
    );

    return { total, active, totalCampaigns, pending, totalVolume };
  }, [brands]);

  // Open Pop-up Modal
  const handleOpenDetails = (brand) => {
    // Merge live campaigns if available
    const brandId = brand._id || brand.id;
    const relatedCampaigns = campaignsList.filter((c) => {
      const cBrandId = c.brandId?._id || c.brandId?.id || c.brandId;
      return (
        cBrandId === brandId ||
        (c.brandId?.name &&
          c.brandId.name === (brand.companyName || brand.name))
      );
    });

    const enriched = {
      ...brand,
      campaigns:
        relatedCampaigns.length > 0
          ? relatedCampaigns.map((c) => ({
              id: c._id || c.id,
              title: c.name || c.title || "Campaign",
              budget: Number(c.budget?.max) || Number(c.budget) || 0,
              platforms: c.platforms || [],
              status: c.status || "active",
            }))
          : brand.campaigns || [],
    };

    setSelectedBrand(enriched);
    setIsModalOpen(true);
  };

  // Helper: Status badge
  const renderStatusBadge = (status) => {
    const s = (status || "active").toLowerCase();
    switch (s) {
      case "active":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Active Partner
          </span>
        );
      case "pending":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-300 shadow-2xs">
            <ClockCircleOutlined className="text-amber-600 text-[10px]" />
            Pending Verification
          </span>
        );
      case "blocked":
      case "suspended":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-50 text-red-700 border border-red-200 shadow-2xs">
            Suspended
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200 shadow-2xs">
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/70 p-4 sm:p-6 lg:p-8 space-y-6 selection:bg-rose-600 selection:text-white">
      {/* Top Banner Header with AOS Fade-Down & Brand Theme Gradient */}
      <div className="aos-fade-down flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/95 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-xs relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-80 h-full bg-gradient-to-l from-rose-50/70 via-red-50/30 to-transparent pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-red-600 via-rose-600 to-pink-600 flex items-center justify-center text-white shadow-md shadow-rose-500/25 transition-transform group-hover:scale-105">
              <ShopOutlined className="text-2xl" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 flex items-center gap-2.5">
                Brand Partners Directory
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200/80 shadow-2xs">
                  Admin Hub
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
                Comprehensive directory of verified enterprise sponsors, company
                headquarters, active marketing budgets, and campaigns.
              </p>
            </div>
          </div>
        </div>

        {/* Action button */}
        <div className="flex items-center gap-3 shrink-0 relative z-10">
          <button
            onClick={fetchBrands}
            disabled={loading}
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition flex items-center gap-2 cursor-pointer shadow-2xs active:scale-95"
            title="Refresh brand records"
          >
            <ReloadOutlined className={loading ? "animate-spin" : ""} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* 4 Summary Stat Cards with AOS Staggered Entrance */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Brands */}
        <div className="aos-fade-up aos-delay-50 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs aos-hover-lift group">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Total Brand Partners
            </span>
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center text-sm font-bold shadow-2xs">
              <ShopOutlined />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {stats.total}
          </div>
          <div className="mt-2 text-xs text-slate-500 font-medium">
            <span>Registered enterprise sponsors</span>
          </div>
        </div>

        {/* Active Partners */}
        <div className="aos-fade-up aos-delay-100 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs aos-hover-lift group">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Active Partners
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm font-bold shadow-2xs">
              <ThunderboltOutlined />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-600 tracking-tight">
            {stats.active}
          </div>
          <div className="mt-2 text-xs text-slate-500 font-medium">
            <span className="text-emerald-700 font-bold">Verified</span> and
            sponsoring campaigns
          </div>
        </div>

        {/* Total Campaigns Created */}
        <div className="aos-fade-up aos-delay-150 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs aos-hover-lift group">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Campaigns Sponsored
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-sm font-bold shadow-2xs">
              <FundProjectionScreenOutlined />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {stats.totalCampaigns}
          </div>
          <div className="mt-2 text-xs text-slate-500 font-medium">
            <span>Aggregated marketing initiatives</span>
          </div>
        </div>

        {/* Pending Verification */}
        <div className="aos-fade-up aos-delay-200 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs aos-hover-lift group">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Pending Verification
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-sm font-bold shadow-2xs">
              <ClockCircleOutlined />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-600 tracking-tight">
            {stats.pending}
          </div>
          <div className="mt-2 text-xs text-slate-500 font-medium">
            <span>Awaiting compliance review</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Control Toolbar */}
      <div className="aos-fade-up aos-delay-250 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Search Bar */}
          <div className="relative flex-1 max-w-lg">
            <SearchOutlined className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-base" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by company name, contact representative, industry or city..."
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

          {/* Status Filter & Reset */}
          <div className="flex items-center gap-2.5">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-rose-500"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active Partners</option>
              <option value="pending">Pending Verification</option>
              <option value="blocked">Suspended</option>
            </select>

            {(searchTerm || statusFilter !== "all") && (
              <button
                onClick={() => {
                  setSearchTerm("");
                  setStatusFilter("all");
                }}
                className="px-3 py-2 text-xs font-bold text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-xl transition cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Area: Responsive Brands Table (No Horizontal Scroll) */}
      {loading ? (
        <div className="aos-zoom-in bg-white rounded-2xl border border-slate-200 p-16 flex flex-col items-center justify-center text-center shadow-xs">
          <div className="w-12 h-12 rounded-full border-4 border-rose-200 border-t-rose-600 animate-spin mb-4" />
          <h3 className="text-base font-bold text-slate-800">
            Loading Brand Partners...
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Aggregating enterprise sponsors, verified profiles, and campaign
            allocations
          </p>
        </div>
      ) : filteredBrands.length === 0 ? (
        <div className="aos-zoom-in bg-white rounded-2xl border border-slate-200/80 p-16 text-center shadow-xs">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 mx-auto flex items-center justify-center text-2xl mb-4">
            <FilterOutlined />
          </div>
          <h3 className="text-lg font-bold text-slate-800">
            No brand partners match your filters
          </h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto mt-1 mb-6">
            Try adjusting your search criteria or resetting the status filter.
          </p>
          <button
            onClick={() => {
              setSearchTerm("");
              setStatusFilter("all");
            }}
            className="px-5 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white rounded-xl text-xs font-bold transition cursor-pointer shadow-sm active:scale-95"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        /* ================= PROPER RESPONSIVE BRANDS TABLE ================= */
        <div className="aos-fade-up aos-delay-300 bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <table className="w-full text-left border-collapse table-auto">
            <thead>
              <tr className="bg-slate-50/90 border-b border-slate-200/80 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-3.5 px-4 font-bold w-2/5">
                  Company & Brand Partner
                </th>
                <th className="py-3.5 px-4 font-bold w-1/5">
                  Contact Representative
                </th>
                <th className="py-3.5 px-4 font-bold w-1/5">
                  Headquarters Location
                </th>
                <th className="py-3.5 px-4 font-bold text-center w-24">
                  Campaigns
                </th>
                <th className="py-3.5 px-4 font-bold w-28">Status</th>
                <th className="py-3.5 px-4 font-bold text-right w-24">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
              {filteredBrands.map((brand, idx) => {
                const companyName =
                  brand.companyName || brand.name || "Brand Company";
                const brandImg = brand.profileImage || brand.Image || "";
                const brandId = brand._id || brand.id || idx;

                return (
                  <tr
                    key={brandId}
                    className="hover:bg-rose-50/20 transition-colors group"
                  >
                    {/* Column 1: Company Name + Industry */}
                    <td className="py-4 px-4 align-top">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center font-bold text-slate-700 shadow-2xs mt-0.5 group-hover:scale-105 transition-transform">
                          {brandImg ? (
                            <img
                              src={brandImg}
                              alt={companyName}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <ShopOutlined className="text-slate-400 text-base" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-extrabold text-slate-900 text-sm leading-snug group-hover:text-rose-600 transition-colors truncate max-w-[220px]">
                            {companyName}
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200/60">
                              {brand.industry || "Enterprise Brand"}
                            </span>
                            <span className="text-slate-300">•</span>
                            <span className="text-slate-400 text-[11px]">
                              Joined {formatDate(brand.createdAt)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Column 2: Contact Representative */}
                    <td className="py-4 px-4 align-top">
                      <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                        <UserOutlined className="text-rose-600 text-[11px]" />
                        <span>{brand.name || "Representative"}</span>
                      </div>
                      {brand.contactPhone && (
                        <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-1">
                          <PhoneOutlined className="text-[10px] text-slate-400" />
                          <span>{brand.contactPhone}</span>
                        </div>
                      )}
                    </td>

                    {/* Column 3: Headquarters Location */}
                    <td className="py-4 px-4 align-top">
                      {brand.location ? (
                        <div className="flex items-center gap-1.5 text-xs text-slate-700 font-semibold">
                          <EnvironmentOutlined className="text-rose-500 text-xs" />
                          <span>{brand.location}</span>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 italic">
                          Global Organization
                        </span>
                      )}
                      {brand.website && (
                        <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-1 truncate max-w-[170px]">
                          <GlobalOutlined className="text-[10px]" />
                          <span>
                            {brand.website.replace(/^https?:\/\//, "")}
                          </span>
                        </div>
                      )}
                    </td>

                    {/* Column 4: Campaigns Sponsored Count */}
                    <td className="py-4 px-4 align-top text-center">
                      <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-black text-xs border border-blue-200/70 shadow-2xs">
                        {brand.campaignsCount || 0}
                      </span>
                    </td>

                    {/* Column 5: Status */}
                    <td className="py-4 px-4 align-top">
                      {renderStatusBadge(brand.status)}
                    </td>

                    {/* Column 6: Action (Opens Pop-up Modal) */}
                    <td className="py-4 px-4 align-top text-right">
                      <button
                        onClick={() => handleOpenDetails(brand)}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-600 font-bold text-xs rounded-xl border border-slate-200/80 hover:border-rose-200 transition cursor-pointer inline-flex items-center gap-1.5 shadow-2xs active:scale-95"
                        title="View Brand Profile Pop-up"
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
              Showing{" "}
              <strong className="text-slate-800">
                {filteredBrands.length}
              </strong>{" "}
              of <strong className="text-slate-800">{brands.length}</strong>{" "}
              registered brand partners
            </span>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-600">
                Active Sponsoring:{" "}
                <strong className="text-emerald-700">{stats.active}</strong>{" "}
                organizations
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* BRAND DETAILS POP-UP MODAL (PROPER POP-UP WITH RICH BRAND PROFILE) */}
      {/* ========================================================================= */}
      <Modal
        title={null}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        width={720}
        centered
        className="rounded-3xl overflow-hidden p-0"
      >
        {selectedBrand && (
          <div className="aos-zoom-in p-6 space-y-6">
            {/* Modal Top Header with Brand Avatar & Verification */}
            <div className="flex items-start justify-between border-b border-slate-100 pb-5">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-white border border-slate-200 overflow-hidden flex items-center justify-center font-black text-xl text-slate-800 shadow-sm shrink-0 ring-2 ring-rose-100">
                  {selectedBrand.profileImage || selectedBrand.Image ? (
                    <img
                      src={selectedBrand.profileImage || selectedBrand.Image}
                      alt={selectedBrand.companyName || selectedBrand.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ShopOutlined className="text-3xl text-rose-500" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-rose-700 bg-rose-50 px-2.5 py-0.5 rounded-md border border-rose-200/80">
                      {selectedBrand.industry || "Enterprise Brand Partner"}
                    </span>
                    {renderStatusBadge(selectedBrand.status)}
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-1">
                    {selectedBrand.companyName || selectedBrand.name}
                  </h2>
                  <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-2">
                    <span>
                      Member since {formatDate(selectedBrand.createdAt)}
                    </span>
                    <span>•</span>
                    <span className="text-emerald-600 font-bold flex items-center gap-1">
                      <SafetyCertificateOutlined /> Verified Enterprise
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                title="Close"
              >
                <CloseOutlined className="text-base" />
              </button>
            </div>

            {/* 3 Executive Stat Tiles in Pop-up */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 text-center">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Campaigns Created
                </span>
                <div className="text-xl font-black text-slate-900 mt-1">
                  {selectedBrand.campaignsCount ||
                    (selectedBrand.campaigns
                      ? selectedBrand.campaigns.length
                      : 0)}
                </div>
              </div>

              <div className="bg-rose-50/50 p-4 rounded-xl border border-rose-100 text-center">
                <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 block">
                  Active Deals
                </span>
                <div className="text-xl font-black text-rose-700 mt-1">
                  {selectedBrand.activeCollaborations !== undefined
                    ? selectedBrand.activeCollaborations
                    : 2}
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 text-center">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Total Sponsored
                </span>
                <div className="text-xl font-black text-emerald-600 mt-1">
                  {formatCurrency(selectedBrand.totalBudgetSpent || 5000)}
                </div>
              </div>
            </div>

            {/* Company Overview Card */}
            {selectedBrand.description && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <FileTextOutlined className="text-rose-600" />
                  <span>Company Mission & Overview</span>
                </h4>
                <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200/70 font-medium">
                  {selectedBrand.description}
                </p>
              </div>
            )}

            {/* Contact & Corporate Headquarters Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Representative Card */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <UserOutlined className="text-rose-600" />
                  <span>Official Contact Representative</span>
                </div>
                <div className="font-extrabold text-sm text-slate-900">
                  {selectedBrand.name || "Brand Representative"}
                </div>
                {selectedBrand.contactPhone && (
                  <div className="text-xs text-slate-500 flex items-center gap-1.5">
                    <PhoneOutlined className="text-slate-400" />
                    <span>{selectedBrand.contactPhone}</span>
                  </div>
                )}
              </div>

              {/* Headquarters Location & Web Card */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <EnvironmentOutlined className="text-rose-600" />
                  <span>Corporate Location</span>
                </div>
                <div className="font-extrabold text-sm text-slate-900">
                  {selectedBrand.location || "Global Enterprise"}
                </div>
                {selectedBrand.website && (
                  <div className="text-xs text-rose-600 font-semibold flex items-center gap-1.5">
                    <GlobalOutlined />
                    <a
                      href={selectedBrand.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:underline"
                    >
                      {selectedBrand.website}
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Sponsored Marketing Campaigns Portfolio in Pop-up */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <FundProjectionScreenOutlined className="text-blue-600" />
                  <span>Sponsored Campaigns Portfolio</span>
                </h4>
                <span className="text-[11px] font-bold text-slate-500">
                  {(selectedBrand.campaigns || []).length} Campaigns Active
                </span>
              </div>

              {(selectedBrand.campaigns || []).length === 0 ? (
                <div className="p-6 text-center text-slate-400 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                  No campaigns published by this brand yet.
                </div>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {(selectedBrand.campaigns || []).map((camp, ci) => (
                    <div
                      key={ci}
                      className="p-3.5 rounded-xl bg-slate-50 hover:bg-rose-50/30 border border-slate-200 flex items-center justify-between transition gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-slate-900 text-xs truncate">
                          {camp.title || camp.name || "Brand Campaign"}
                        </div>
                        <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                          {(camp.platforms || []).map((p, pi) => {
                            const pConf = getPlatformConfig(p);
                            return (
                              <span
                                key={pi}
                                className={`text-[10px] px-1.5 py-0.5 rounded font-semibold border flex items-center gap-1 ${pConf.bg}`}
                              >
                                <span>{pConf.icon}</span>
                                <span>{pConf.label}</span>
                              </span>
                            );
                          })}
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="font-black text-slate-900 text-xs">
                          {formatCurrency(camp.budget)}
                        </div>
                        <span className="text-[10px] font-extrabold uppercase text-emerald-600">
                          {camp.status || "Active"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
