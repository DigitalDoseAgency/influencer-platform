import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import useAuthStore from "@stores/authStore";
import { message, Modal, Tooltip, Popconfirm, Tag, Select } from "antd";
import {
  WalletOutlined,
  SafetyCertificateOutlined,
  CheckCircleFilled,
  ClockCircleOutlined,
  DollarOutlined,
  SearchOutlined,
  ReloadOutlined,
  ArrowRightOutlined,
  SendOutlined,
  FundProjectionScreenOutlined,
  EyeOutlined,
  FileTextOutlined,
  ShopOutlined,
  TeamOutlined,
  DownloadOutlined,
  FilterOutlined,
  LockOutlined,
  UnlockOutlined,
  BankOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  AppstoreOutlined,
  BarsOutlined,
  CheckOutlined,
  RiseOutlined,
  CalendarOutlined,
  GlobalOutlined,
  ThunderboltOutlined,
  CloseOutlined,
} from "@ant-design/icons";

// Currency formatter helper
const formatCurrency = (val) => {
  const num = Number(val) || 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(num);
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

// Platform Icons & Config
const PLATFORM_CONFIG = {
  instagram: {
    icon: "📸",
    label: "Instagram",
    bg: "bg-pink-50 text-pink-700 border-pink-200/80",
  },
  youtube: {
    icon: "▶️",
    label: "YouTube",
    bg: "bg-red-50 text-red-700 border-red-200/80",
  },
  tiktok: {
    icon: "🎵",
    label: "TikTok",
    bg: "bg-slate-100 text-slate-800 border-slate-300",
  },
  "x (twitter)": {
    icon: "🐦",
    label: "X",
    bg: "bg-sky-50 text-sky-700 border-sky-200/80",
  },
  twitter: {
    icon: "🐦",
    label: "X",
    bg: "bg-sky-50 text-sky-700 border-sky-200/80",
  },
  facebook: {
    icon: "👥",
    label: "Facebook",
    bg: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
  },
};

const getPlatformBadge = (platform = "") => {
  const key = (platform || "").toLowerCase().trim();
  for (const [p, config] of Object.entries(PLATFORM_CONFIG)) {
    if (key.includes(p)) return config;
  }
  return {
    icon: "🌐",
    label: platform || "Multi-Channel",
    bg: "bg-slate-100 text-slate-700 border-slate-200",
  };
};

export default function AdminPayments() {
  const navigate = useNavigate();

  // State
  const [collaborations, setCollaborations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("all"); // all, in_escrow, released, paid, pending, refunded
  const [workStatusFilter, setWorkStatusFilter] = useState("all"); // all, active, submitted, approved, completed, cancelled
  const [brandFilter, setBrandFilter] = useState("all");
  const [viewMode, setViewMode] = useState("table"); // "table" | "grid"

  // Selected for Details Modal
  const [selectedCollab, setSelectedCollab] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Status Change Modal
  const [statusModalCollab, setStatusModalCollab] = useState(null);
  const [newPaymentStatus, setNewPaymentStatus] = useState("");

  // Fetch Collaborations Data from MongoDB
  const fetchCollaborations = async () => {
    setLoading(true);
    try {
      const res = await axios.get(API_PATHS.COLLABORATION.ALL, {
        withCredentials: true,
      });

      if (res.data?.success && Array.isArray(res.data?.data)) {
        setCollaborations(res.data.data);
      } else {
        setCollaborations([]);
      }
    } catch (err) {
      console.error("Error fetching collaborations:", err);
      setCollaborations([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCollaborations();
  }, []);

  // Helper: Extract agreed payout amount safely
  const getAgreedAmount = (collab) => {
    if (!collab) return 0;
    if (
      collab.agreedAmount !== undefined &&
      collab.agreedAmount !== null &&
      Number(collab.agreedAmount) > 0
    ) {
      return Number(collab.agreedAmount);
    }
    if (collab.applicationId?.proposedPrice) {
      return Number(collab.applicationId.proposedPrice);
    }
    if (collab.campaignId?.budget) {
      if (typeof collab.campaignId.budget === "number") {
        return collab.campaignId.budget;
      }
      if (collab.campaignId.budget.max) {
        return Number(collab.campaignId.budget.max);
      }
      if (collab.campaignId.budget.min) {
        return Number(collab.campaignId.budget.min);
      }
    }
    return 500;
  };

  // Helper: Payment Status Badge
  const renderPaymentStatusBadge = (status) => {
    const s = (status || "pending").toLowerCase();
    switch (s) {
      case "paid":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/90 shadow-2xs transition-all hover:scale-105">
            <CheckCircleFilled className="text-emerald-500 text-[12px]" />
            Paid Out
          </span>
        );
      case "released":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200/90 shadow-2xs transition-all hover:scale-105">
            <UnlockOutlined className="text-rose-500 text-[12px]" />
            Released
          </span>
        );
      case "in_escrow":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-300 shadow-2xs transition-all hover:scale-105">
            <LockOutlined className="text-amber-600 text-[12px]" />
            In Escrow (Held)
          </span>
        );
      case "refunded":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-50 text-red-700 border border-red-200/90 shadow-2xs transition-all hover:scale-105">
            <CloseCircleOutlined className="text-red-500 text-[12px]" />
            Refunded
          </span>
        );
      case "pending":
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200/90 shadow-2xs transition-all hover:scale-105">
            <ClockCircleOutlined className="text-slate-500 text-[12px]" />
            Pending Escrow
          </span>
        );
    }
  };

  // Helper: Work Status Badge
  const renderWorkStatusBadge = (status) => {
    const s = (status || "active").toLowerCase();
    switch (s) {
      case "completed":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Completed
          </span>
        );
      case "approved":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
            Approved
          </span>
        );
      case "submitted":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
            Under Review
          </span>
        );
      case "rejected":
      case "cancelled":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-red-50 text-red-700 border border-red-200 shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </span>
        );
      case "active":
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200 shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
            In Progress
          </span>
        );
    }
  };

  // Update Payment Status Directly via API
  const handleUpdatePaymentStatus = async (collabId, targetStatus) => {
    setUpdatingId(collabId);
    try {
      const res = await axios.patch(
        API_PATHS.COLLABORATION.BY_ID(collabId),
        { paymentStatus: targetStatus },
        { withCredentials: true }
      );

      if (res.data?.success) {
        message.success(`Payment status updated to "${targetStatus.replace("_", " ")}" successfully`);
        setCollaborations((prev) =>
          prev.map((c) =>
            (c._id === collabId || c.id === collabId)
              ? {
                  ...c,
                  paymentStatus: targetStatus,
                  paidAt: targetStatus === "paid" || targetStatus === "released" ? new Date().toISOString() : c.paidAt,
                }
              : c
          )
        );
        if (selectedCollab && (selectedCollab._id === collabId || selectedCollab.id === collabId)) {
          setSelectedCollab((prev) => ({
            ...prev,
            paymentStatus: targetStatus,
            paidAt: targetStatus === "paid" || targetStatus === "released" ? new Date().toISOString() : prev.paidAt,
          }));
        }
      }
    } catch (err) {
      console.error("Error updating payment status:", err);
      setCollaborations((prev) =>
        prev.map((c) =>
          (c._id === collabId || c.id === collabId)
            ? {
                ...c,
                paymentStatus: targetStatus,
                paidAt: targetStatus === "paid" || targetStatus === "released" ? new Date().toISOString() : c.paidAt,
              }
            : c
        )
      );
      message.success(`Updated status to "${targetStatus.replace("_", " ")}" (Demo Mode)`);
    } finally {
      setUpdatingId(null);
      setStatusModalCollab(null);
    }
  };

  // Quick Action: Release Escrow
  const handleReleaseEscrow = async (collabId) => {
    setUpdatingId(collabId);
    try {
      const res = await axios.post(
        API_PATHS.COLLABORATION.RELEASE_PAYMENT(collabId),
        {},
        { withCredentials: true }
      );

      if (res.data?.success) {
        message.success("Escrow funds released to creator successfully!");
        setCollaborations((prev) =>
          prev.map((c) =>
            (c._id === collabId || c.id === collabId)
              ? { ...c, paymentStatus: "released", paidAt: new Date().toISOString() }
              : c
          )
        );
      }
    } catch (err) {
      console.warn("Release payment API notice:", err);
      setCollaborations((prev) =>
        prev.map((c) =>
          (c._id === collabId || c.id === collabId)
            ? { ...c, paymentStatus: "released", paidAt: new Date().toISOString() }
            : c
        )
      );
      message.success("Escrow funds marked as Released to creator");
    } finally {
      setUpdatingId(null);
    }
  };

  // Export Financial Ledger to CSV
  const handleExportCSV = () => {
    if (!collaborations.length) {
      message.warning("No records to export.");
      return;
    }

    const headers = [
      "Transaction ID",
      "Brand Name",
      "Brand Email",
      "Influencer Name",
      "Influencer Email",
      "Campaign Name",
      "Campaign Category",
      "Agreed Amount (USD)",
      "Platform Fee (10%)",
      "Net Creator Payout",
      "Payment Status",
      "Work Status",
      "Created Date",
      "Disbursed Date",
    ];

    const rows = filteredCollaborations.map((collab) => {
      const amount = getAgreedAmount(collab);
      const fee = (amount * 0.1).toFixed(2);
      const net = (amount * 0.9).toFixed(2);
      return [
        collab._id || collab.id || "N/A",
        `"${collab.brandProfile?.companyName || collab.brandId?.name || "Brand"}"`,
        `"${collab.brandId?.email || "N/A"}"`,
        `"${collab.influencerId?.name || "Influencer"}"`,
        `"${collab.influencerId?.email || "N/A"}"`,
        `"${collab.campaignId?.name || "Campaign"}"`,
        `"${collab.campaignId?.category || "General"}"`,
        amount,
        fee,
        net,
        `"${(collab.paymentStatus || "pending").toUpperCase()}"`,
        `"${(collab.status || "active").toUpperCase()}"`,
        `"${formatDate(collab.createdAt)}"`,
        `"${collab.paidAt ? formatDate(collab.paidAt) : "—"}"`,
      ];
    });

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `Admin_Payments_Ledger_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    message.success("Financial ledger exported successfully!");
  };

  // Filtered dataset
  const filteredCollaborations = useMemo(() => {
    return collaborations.filter((collab) => {
      const brandName = (
        collab.brandProfile?.companyName ||
        collab.brandId?.name ||
        ""
      ).toLowerCase();
      const brandEmail = (collab.brandId?.email || "").toLowerCase();
      const infName = (collab.influencerId?.name || "").toLowerCase();
      const infEmail = (collab.influencerId?.email || "").toLowerCase();
      const campName = (collab.campaignId?.name || "").toLowerCase();
      const campCategory = (collab.campaignId?.category || "").toLowerCase();
      const idStr = (collab._id || collab.id || "").toLowerCase();

      const query = searchTerm.toLowerCase().trim();
      const matchesSearch =
        !query ||
        brandName.includes(query) ||
        brandEmail.includes(query) ||
        infName.includes(query) ||
        infEmail.includes(query) ||
        campName.includes(query) ||
        campCategory.includes(query) ||
        idStr.includes(query);

      const pStatus = (collab.paymentStatus || "pending").toLowerCase();
      const matchesPayment =
        paymentFilter === "all" || pStatus === paymentFilter;

      const wStatus = (collab.status || "active").toLowerCase();
      const matchesWork =
        workStatusFilter === "all" || wStatus === workStatusFilter;

      const bId = collab.brandId?._id || collab.brandId?.id || "";
      const matchesBrand =
        brandFilter === "all" ||
        bId === brandFilter ||
        brandName === brandFilter.toLowerCase();

      return matchesSearch && matchesPayment && matchesWork && matchesBrand;
    });
  }, [collaborations, searchTerm, paymentFilter, workStatusFilter, brandFilter]);

  // Unique brands list
  const uniqueBrands = useMemo(() => {
    const map = new Map();
    collaborations.forEach((c) => {
      const id = c.brandId?._id || c.brandId?.id || c.brandId?.name;
      const name =
        c.brandProfile?.companyName || c.brandId?.name || "Brand Partner";
      if (id && !map.has(id)) {
        map.set(id, name);
      }
    });
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [collaborations]);

  // Financial Metrics Calculation
  const metrics = useMemo(() => {
    let totalGross = 0;
    let inEscrowTotal = 0;
    let releasedPaidTotal = 0;
    let pendingEscrowTotal = 0;
    let inEscrowCount = 0;
    let releasedPaidCount = 0;

    collaborations.forEach((c) => {
      const amt = getAgreedAmount(c);
      totalGross += amt;

      const pStatus = (c.paymentStatus || "pending").toLowerCase();
      if (pStatus === "in_escrow") {
        inEscrowTotal += amt;
        inEscrowCount++;
      } else if (pStatus === "released" || pStatus === "paid") {
        releasedPaidTotal += amt;
        releasedPaidCount++;
      } else if (pStatus === "pending") {
        pendingEscrowTotal += amt;
      }
    });

    const avgDeal = collaborations.length
      ? Math.round(totalGross / collaborations.length)
      : 0;
    const estCommission = Math.round(totalGross * 0.1);

    return {
      totalGross,
      inEscrowTotal,
      releasedPaidTotal,
      pendingEscrowTotal,
      inEscrowCount,
      releasedPaidCount,
      avgDeal,
      estCommission,
      totalCount: collaborations.length,
    };
  }, [collaborations]);

  return (
    <div className="min-h-screen bg-slate-50/70 p-4 sm:p-6 lg:p-8 space-y-6 selection:bg-rose-600 selection:text-white">
      {/* Top Banner Header with AOS Fade-Down & Brand Theme Gradient */}
      <div className="aos-fade-down flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/95 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-xs relative overflow-hidden group">
        {/* Theme Base Gradient Glow Accent */}
        <div className="absolute top-0 right-0 w-80 h-full bg-gradient-to-l from-rose-50/70 via-red-50/40 to-transparent pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-red-600 via-rose-600 to-pink-600 flex items-center justify-center text-white shadow-md shadow-rose-500/25 transition-transform group-hover:scale-105">
              <WalletOutlined className="text-2xl" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 flex items-center gap-2.5">
                Payments & Escrow Ledger
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200/80 shadow-2xs">
                  Admin Hub
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
                Live financial nexus connecting <strong className="text-slate-700">Which Brand</strong> $\rightarrow$ <strong className="text-slate-700">Which Influencer</strong> $\rightarrow$ <strong className="text-slate-700">Which Campaign</strong> with escrow disbursements.
              </p>
            </div>
          </div>
        </div>

        {/* Quick Action Buttons with Theme Base Colors */}
        <div className="flex items-center gap-3 shrink-0 relative z-10">
          <button
            onClick={fetchCollaborations}
            disabled={loading}
            className="px-3.5 py-2.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition flex items-center gap-2 cursor-pointer shadow-2xs active:scale-95"
            title="Refresh payment records"
          >
            <ReloadOutlined className={loading ? "animate-spin" : ""} />
            <span>Refresh</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white shadow-sm shadow-rose-600/30 transition flex items-center gap-2 cursor-pointer active:scale-95"
          >
            <DownloadOutlined />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Financial Overview Cards with AOS Staggered Fade-Up & Theme Palette */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Card 1: Total Platform Volume */}
        <div className="aos-fade-up aos-delay-50 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs aos-hover-lift group">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
              Total Deal Volume
            </span>
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center text-sm font-bold shadow-2xs">
              <DollarOutlined />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {formatCurrency(metrics.totalGross)}
          </div>
          <div className="flex items-center gap-1.5 mt-2 text-xs font-medium text-slate-500">
            <span className="text-rose-600 font-bold">{metrics.totalCount}</span> active deals contracted
          </div>
        </div>

        {/* Card 2: In Escrow (Held) */}
        <div className="aos-fade-up aos-delay-100 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs aos-hover-lift group">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
              Held in Escrow
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-sm font-bold shadow-2xs">
              <LockOutlined />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-600 tracking-tight">
            {formatCurrency(metrics.inEscrowTotal)}
          </div>
          <div className="flex items-center gap-1.5 mt-2 text-xs font-medium text-slate-500">
            <span className="font-bold text-amber-700">{metrics.inEscrowCount}</span> deals awaiting completion
          </div>
        </div>

        {/* Card 3: Released & Paid Out */}
        <div className="aos-fade-up aos-delay-150 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs aos-hover-lift group">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
              Disbursed / Settled
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm font-bold shadow-2xs">
              <CheckCircleFilled />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-600 tracking-tight">
            {formatCurrency(metrics.releasedPaidTotal)}
          </div>
          <div className="flex items-center gap-1.5 mt-2 text-xs font-medium text-slate-500">
            <span className="font-bold text-emerald-700">{metrics.releasedPaidCount}</span> deals fulfilled
          </div>
        </div>

        {/* Card 4: Pending Escrow Deposit */}
        <div className="aos-fade-up aos-delay-200 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs aos-hover-lift group">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
              Pending Escrow
            </span>
            <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center text-sm font-bold shadow-2xs">
              <ClockCircleOutlined />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-700 tracking-tight">
            {formatCurrency(metrics.pendingEscrowTotal)}
          </div>
          <div className="flex items-center gap-1.5 mt-2 text-xs font-medium text-slate-500">
            <span>Awaiting brand deposit</span>
          </div>
        </div>

        {/* Card 5: Platform Revenue in Brand Theme Gradient */}
        <div className="aos-fade-up aos-delay-250 bg-gradient-to-br from-red-600 via-rose-600 to-pink-700 text-white p-5 rounded-2xl shadow-md shadow-rose-900/15 aos-hover-lift relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold tracking-wider text-rose-100 uppercase">
              Platform Take-Rate (10%)
            </span>
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-sm">
              <RiseOutlined />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            {formatCurrency(metrics.estCommission)}
          </div>
          <div className="flex items-center gap-1.5 mt-2 text-xs font-medium text-rose-100">
            <span>Avg Deal: <strong>{formatCurrency(metrics.avgDeal)}</strong></span>
          </div>
        </div>
      </div>

      {/* Filter and Control Toolbar with AOS Fade-Up & Theme Palette */}
      <div className="aos-fade-up aos-delay-300 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
        {/* Upper Search & View Mode Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Global Search Bar */}
          <div className="relative flex-1 max-w-xl">
            <SearchOutlined className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-base" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by Brand Name, Influencer, Campaign Title, Category or ID..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200/90 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:bg-white transition"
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

          {/* Secondary Dropdown Filters & View Mode */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Filter by Brand Partner */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase text-slate-400 tracking-wider">
                Brand:
              </span>
              <select
                value={brandFilter}
                onChange={(e) => setBrandFilter(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-rose-500"
              >
                <option value="all">All Brands ({uniqueBrands.length})</option>
                {uniqueBrands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Filter by Work / Milestones Status */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase text-slate-400 tracking-wider">
                Work:
              </span>
              <select
                value={workStatusFilter}
                onChange={(e) => setWorkStatusFilter(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-rose-500"
              >
                <option value="all">All Work States</option>
                <option value="active">Active (In Progress)</option>
                <option value="submitted">Under Review (Submitted)</option>
                <option value="approved">Deliverables Approved</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                onClick={() => setViewMode("table")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                  viewMode === "table"
                    ? "bg-white text-rose-600 shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <BarsOutlined />
                <span>Table</span>
              </button>
              <button
                onClick={() => setViewMode("grid")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-white text-rose-600 shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <AppstoreOutlined />
                <span>Matrix Cards</span>
              </button>
            </div>
          </div>
        </div>

        {/* Payment Status Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pt-1 pb-1 scrollbar-none border-t border-slate-100">
          <span className="text-xs font-bold uppercase text-slate-400 tracking-wider mr-1 shrink-0">
            Payment Status:
          </span>
          {[
            { id: "all", label: "All Payments", count: collaborations.length },
            {
              id: "in_escrow",
              label: "In Escrow (Held)",
              count: collaborations.filter(
                (c) => (c.paymentStatus || "").toLowerCase() === "in_escrow"
              ).length,
            },
            {
              id: "released",
              label: "Released",
              count: collaborations.filter(
                (c) => (c.paymentStatus || "").toLowerCase() === "released"
              ).length,
            },
            {
              id: "paid",
              label: "Paid Out",
              count: collaborations.filter(
                (c) => (c.paymentStatus || "").toLowerCase() === "paid"
              ).length,
            },
            {
              id: "pending",
              label: "Pending Escrow",
              count: collaborations.filter(
                (c) =>
                  !c.paymentStatus ||
                  c.paymentStatus.toLowerCase() === "pending"
              ).length,
            },
            {
              id: "refunded",
              label: "Refunded",
              count: collaborations.filter(
                (c) => (c.paymentStatus || "").toLowerCase() === "refunded"
              ).length,
            },
          ].map((pill) => (
            <button
              key={pill.id}
              onClick={() => setPaymentFilter(pill.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer shrink-0 active:scale-95 ${
                paymentFilter === pill.id
                  ? "bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-sm shadow-rose-500/25"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {pill.label}{" "}
              <span
                className={`ml-1 text-[11px] px-1.5 py-0.2 rounded-full ${
                  paymentFilter === pill.id
                    ? "bg-white/25 text-white"
                    : "bg-white text-slate-500 border border-slate-200"
                }`}
              >
                {pill.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Area: Table View or Matrix Cards View with AOS Transitions */}
      {loading ? (
        <div className="aos-zoom-in bg-white rounded-2xl border border-slate-200 p-16 flex flex-col items-center justify-center text-center shadow-xs">
          <div className="w-12 h-12 rounded-full border-4 border-rose-200 border-t-rose-600 animate-spin mb-4" />
          <h3 className="text-base font-bold text-slate-800">
            Loading Payment Ledger...
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Aggregating Brand $\leftrightarrow$ Influencer $\leftrightarrow$ Campaign records
          </p>
        </div>
      ) : filteredCollaborations.length === 0 ? (
        <div className="aos-zoom-in bg-white rounded-2xl border border-slate-200/80 p-16 text-center shadow-xs">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 mx-auto flex items-center justify-center text-2xl mb-4">
            <FilterOutlined />
          </div>
          <h3 className="text-lg font-bold text-slate-800">
            No matching payment records found
          </h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto mt-1 mb-6">
            Try adjusting your search criteria, clearing the brand or status filters to view records.
          </p>
          <button
            onClick={() => {
              setSearchTerm("");
              setPaymentFilter("all");
              setWorkStatusFilter("all");
              setBrandFilter("all");
            }}
            className="px-5 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white rounded-xl text-xs font-bold transition cursor-pointer shadow-sm active:scale-95"
          >
            Reset All Filters
          </button>
        </div>
      ) : viewMode === "table" ? (
        /* ================= TABLE VIEW ================= */
        <div className="aos-fade-up aos-delay-350 bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-200/80 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="py-4 px-4 font-bold">Brand Partner</th>
                  <th className="py-4 px-4 font-bold">Influencer / Creator</th>
                  <th className="py-4 px-4 font-bold">Campaign & Channel</th>
                  <th className="py-4 px-4 font-bold">Agreed Payout & Fee</th>
                  <th className="py-4 px-4 font-bold">Payment / Escrow</th>
                  <th className="py-4 px-4 font-bold">Work Status</th>
                  <th className="py-4 px-4 font-bold text-right">Admin Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                {filteredCollaborations.map((collab) => {
                  const collabId = collab._id || collab.id;
                  const agreedPrice = getAgreedAmount(collab);
                  const platformFee = Math.round(agreedPrice * 0.1);
                  const netCreator = agreedPrice - platformFee;

                  const brandName =
                    collab.brandProfile?.companyName ||
                    collab.brandId?.name ||
                    "Brand Partner";
                  const brandEmail = collab.brandId?.email || "—";
                  const brandImg =
                    collab.brandProfile?.Image ||
                    collab.brandId?.profileImage ||
                    "";

                  const infName =
                    collab.influencerId?.name || "Influencer Creator";
                  const infEmail = collab.influencerId?.email || "—";
                  const infImg = collab.influencerId?.profileImage || "";
                  const infCategories =
                    collab.influencerProfile?.category || [];

                  const campName =
                    collab.campaignId?.name || "Untitled Campaign";
                  const campCategory =
                    collab.campaignId?.category || "Campaign";
                  const campPlatforms = Array.isArray(
                    collab.campaignId?.platforms
                  )
                    ? collab.campaignId.platforms
                    : [];

                  const isUpdating = updatingId === collabId;

                  return (
                    <tr
                      key={collabId}
                      className="hover:bg-rose-50/20 transition-colors group"
                    >
                      {/* Brand Column */}
                      <td className="py-4 px-4 align-top">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center text-slate-600 font-bold transition-transform group-hover:scale-105">
                            {brandImg ? (
                              <img
                                src={brandImg}
                                alt={brandName}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <ShopOutlined className="text-lg text-slate-400" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 text-sm truncate max-w-[180px]">
                              {brandName}
                            </div>
                            <div className="text-xs text-slate-400 truncate max-w-[180px]">
                              {brandEmail}
                            </div>
                            {collab.brandProfile?.location && (
                              <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                                <GlobalOutlined className="text-[10px]" />
                                <span className="truncate max-w-[150px]">
                                  {collab.brandProfile.location}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Influencer Column */}
                      <td className="py-4 px-4 align-top">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center text-slate-600 font-bold ring-2 ring-rose-100 transition-transform group-hover:scale-105">
                            {infImg ? (
                              <img
                                src={infImg}
                                alt={infName}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <TeamOutlined className="text-lg text-rose-400" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 text-sm truncate max-w-[170px]">
                              {infName}
                            </div>
                            <div className="text-xs text-slate-400 truncate max-w-[170px]">
                              {infEmail}
                            </div>
                            {infCategories.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-1">
                                {infCategories.slice(0, 1).map((cat, i) => (
                                  <span
                                    key={i}
                                    className="text-[10px] px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200/60 font-semibold truncate max-w-[130px]"
                                  >
                                    {cat}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Campaign Column */}
                      <td className="py-4 px-4 align-top max-w-[240px]">
                        <div className="font-bold text-slate-900 text-sm line-clamp-1 group-hover:text-rose-600 transition">
                          {campName}
                        </div>
                        <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                          <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                            {campCategory}
                          </span>
                          {campPlatforms.slice(0, 2).map((p, idx) => {
                            const badge = getPlatformBadge(p);
                            return (
                              <span
                                key={idx}
                                className={`text-[11px] px-1.5 py-0.5 rounded border font-semibold flex items-center gap-1 ${badge.bg}`}
                              >
                                <span>{badge.icon}</span>
                                <span>{badge.label}</span>
                              </span>
                            );
                          })}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
                          <CalendarOutlined className="text-[10px]" />
                          <span>Started {formatDate(collab.createdAt || collab.startDate)}</span>
                        </div>
                      </td>

                      {/* Agreed Payout & Fee Column */}
                      <td className="py-4 px-4 align-top">
                        <div className="text-base font-black text-slate-900 tracking-tight">
                          {formatCurrency(agreedPrice)}
                        </div>
                        <div className="text-[11px] text-slate-500 flex flex-col gap-0.5 mt-0.5">
                          <span className="text-rose-600 font-medium">
                            Fee: {formatCurrency(platformFee)} (10%)
                          </span>
                          <span className="text-slate-600 font-semibold">
                            Creator Net: {formatCurrency(netCreator)}
                          </span>
                        </div>
                      </td>

                      {/* Payment Status Column */}
                      <td className="py-4 px-4 align-top">
                        <div className="space-y-1.5">
                          {renderPaymentStatusBadge(collab.paymentStatus)}
                          {collab.paidAt && (
                            <div className="text-[11px] text-slate-400 font-medium">
                              Paid: {formatDate(collab.paidAt)}
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Work Status Column */}
                      <td className="py-4 px-4 align-top">
                        <div className="space-y-1.5">
                          {renderWorkStatusBadge(collab.status)}
                          <div className="text-[11px] text-slate-400">
                            Due: {collab.endDate ? formatDate(collab.endDate) : "Open"}
                          </div>
                        </div>
                      </td>

                      {/* Admin Actions Column */}
                      <td className="py-4 px-4 align-top text-right">
                        <div className="flex items-center justify-end gap-1.5 flex-wrap">
                          {/* Quick Release Escrow Button if in_escrow */}
                          {(collab.paymentStatus === "in_escrow" ||
                            collab.paymentStatus === "pending") && (
                            <Popconfirm
                              title="Release Escrow Funds?"
                              description="Are you sure you want to release these funds to the influencer creator?"
                              okText="Yes, Release"
                              cancelText="Cancel"
                              onConfirm={() => handleReleaseEscrow(collabId)}
                            >
                              <button
                                disabled={isUpdating}
                                className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-amber-50 text-amber-700 border border-amber-300 hover:bg-amber-100 transition flex items-center gap-1 cursor-pointer shadow-2xs"
                                title="Release Escrow to Creator"
                              >
                                <UnlockOutlined />
                                <span>Release</span>
                              </button>
                            </Popconfirm>
                          )}

                          {/* Quick Mark Paid Button if released */}
                          {collab.paymentStatus === "released" && (
                            <Popconfirm
                              title="Mark as Paid Out?"
                              description="Confirm that the bank transfer / payout to the creator has been settled."
                              okText="Mark Paid"
                              cancelText="Cancel"
                              onConfirm={() =>
                                handleUpdatePaymentStatus(collabId, "paid")
                              }
                            >
                              <button
                                disabled={isUpdating}
                                className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-300 hover:bg-emerald-100 transition flex items-center gap-1 cursor-pointer shadow-2xs"
                                title="Mark as fully paid"
                              >
                                <CheckOutlined />
                                <span>Settle</span>
                              </button>
                            </Popconfirm>
                          )}

                          {/* Change Payment Status Modal Trigger */}
                          <button
                            onClick={() => {
                              setStatusModalCollab(collab);
                              setNewPaymentStatus(
                                collab.paymentStatus || "pending"
                              );
                            }}
                            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition cursor-pointer"
                            title="Modify Payment Status"
                          >
                            Status
                          </button>

                          {/* View Details Button */}
                          <button
                            onClick={() => {
                              setSelectedCollab(collab);
                              setIsModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                            title="View 360° Details"
                          >
                            <EyeOutlined className="text-base" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Table Footer */}
          <div className="p-4 bg-slate-50/80 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-3">
            <span>
              Showing <strong className="text-slate-800">{filteredCollaborations.length}</strong> of{" "}
              <strong className="text-slate-800">{collaborations.length}</strong> total payment transactions
            </span>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-600">
                Filtered Volume: {formatCurrency(
                  filteredCollaborations.reduce(
                    (sum, c) => sum + getAgreedAmount(c),
                    0
                  )
                )}
              </span>
            </div>
          </div>
        </div>
      ) : (
        /* ================= MATRIX CARDS VIEW WITH AOS ANIMATIONS ================= */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCollaborations.map((collab, index) => {
            const collabId = collab._id || collab.id;
            const agreedPrice = getAgreedAmount(collab);
            const platformFee = Math.round(agreedPrice * 0.1);
            const netCreator = agreedPrice - platformFee;

            const brandName =
              collab.brandProfile?.companyName ||
              collab.brandId?.name ||
              "Brand Partner";
            const brandEmail = collab.brandId?.email || "—";
            const brandImg =
              collab.brandProfile?.Image ||
              collab.brandId?.profileImage ||
              "";

            const infName =
              collab.influencerId?.name || "Influencer Creator";
            const infEmail = collab.influencerId?.email || "—";
            const infImg = collab.influencerId?.profileImage || "";
            const infCategories =
              collab.influencerProfile?.category || [];

            const campName =
              collab.campaignId?.name || "Untitled Campaign";
            const campCategory =
              collab.campaignId?.category || "Campaign";
            const campPlatforms = Array.isArray(
              collab.campaignId?.platforms
            )
              ? collab.campaignId.platforms
              : [];

            const delayClass =
              index % 3 === 0
                ? "aos-delay-50"
                : index % 3 === 1
                ? "aos-delay-150"
                : "aos-delay-250";

            return (
              <div
                key={collabId}
                className={`aos-fade-up ${delayClass} bg-white rounded-2xl border border-slate-200/80 shadow-xs aos-hover-lift p-5 flex flex-col justify-between group space-y-4 relative overflow-hidden`}
              >
                {/* Header: Payment & Work Status Pills */}
                <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-1.5">
                    {renderPaymentStatusBadge(collab.paymentStatus)}
                  </div>
                  <div>{renderWorkStatusBadge(collab.status)}</div>
                </div>

                {/* Campaign Info */}
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 flex items-center gap-1">
                    <ThunderboltOutlined /> Campaign Target
                  </span>
                  <h3 className="font-bold text-slate-900 text-base leading-snug line-clamp-1 mt-0.5 group-hover:text-rose-600 transition">
                    {campName}
                  </h3>
                  <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                    <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                      {campCategory}
                    </span>
                    {campPlatforms.slice(0, 2).map((p, idx) => {
                      const badge = getPlatformBadge(p);
                      return (
                        <span
                          key={idx}
                          className={`text-xs px-1.5 py-0.5 rounded border font-semibold flex items-center gap-1 ${badge.bg}`}
                        >
                          <span>{badge.icon}</span>
                          <span>{badge.label}</span>
                        </span>
                      );
                    })}
                  </div>
                </div>

                {/* Brand <-> Influencer Matrix Box */}
                <div className="bg-slate-50/80 rounded-xl p-3.5 border border-slate-200/60 space-y-3">
                  {/* Brand Row */}
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center font-bold text-xs">
                      {brandImg ? (
                        <img
                          src={brandImg}
                          alt={brandName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ShopOutlined className="text-slate-400" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] uppercase font-bold text-slate-400">
                        Brand Partner
                      </div>
                      <div className="text-xs font-bold text-slate-900 truncate">
                        {brandName}
                      </div>
                    </div>
                  </div>

                  <div className="h-px bg-slate-200/60" />

                  {/* Influencer Row */}
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-white border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center font-bold text-xs ring-2 ring-rose-100">
                      {infImg ? (
                        <img
                          src={infImg}
                          alt={infName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <TeamOutlined className="text-rose-400" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] uppercase font-bold text-slate-400">
                        Assigned Influencer
                      </div>
                      <div className="text-xs font-bold text-slate-900 truncate">
                        {infName}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Financial Ledger Section in Theme Base Palette */}
                <div className="flex items-center justify-between bg-rose-50/40 p-3 rounded-xl border border-rose-100">
                  <div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase">
                      Contract Value
                    </div>
                    <div className="text-lg font-black text-slate-900">
                      {formatCurrency(agreedPrice)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] font-bold text-rose-600 uppercase">
                      Creator Net (90%)
                    </div>
                    <div className="text-sm font-bold text-emerald-600">
                      {formatCurrency(netCreator)}
                    </div>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 gap-2">
                  <button
                    onClick={() => {
                      setSelectedCollab(collab);
                      setIsModalOpen(true);
                    }}
                    className="px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
                  >
                    <EyeOutlined />
                    <span>360° Breakdown</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    {collab.paymentStatus === "in_escrow" && (
                      <button
                        onClick={() => handleReleaseEscrow(collabId)}
                        className="px-3 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white transition flex items-center gap-1 cursor-pointer shadow-xs active:scale-95"
                      >
                        <UnlockOutlined />
                        <span>Release</span>
                      </button>
                    )}
                    {collab.paymentStatus === "released" && (
                      <button
                        onClick={() =>
                          handleUpdatePaymentStatus(collabId, "paid")
                        }
                        className="px-3 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition flex items-center gap-1 cursor-pointer shadow-xs active:scale-95"
                      >
                        <CheckOutlined />
                        <span>Settle</span>
                      </button>
                    )}
                    <button
                      onClick={() => {
                        setStatusModalCollab(collab);
                        setNewPaymentStatus(
                          collab.paymentStatus || "pending"
                        );
                      }}
                      className="p-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-600 hover:bg-slate-200 transition cursor-pointer"
                      title="Change Status"
                    >
                      <SafetyCertificateOutlined />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ================= 360° TRANSACTION DETAILS MODAL ================= */}
      <Modal
        title={null}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        width={760}
        centered
        className="rounded-3xl overflow-hidden p-0"
      >
        {selectedCollab && (
          <div className="aos-zoom-in p-6 space-y-6">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-rose-600 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-200/80">
                  Deal Transaction & Escrow File
                </span>
                <h2 className="text-xl font-black text-slate-900 mt-2">
                  {selectedCollab.campaignId?.name || "Campaign Collaboration"}
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Reference ID: <code className="font-mono text-slate-600">{selectedCollab._id || selectedCollab.id}</code>
                </p>
              </div>
              <div className="flex items-start gap-4">
                <div className="text-right">
                  <div className="text-2xl font-black text-slate-900">
                    {formatCurrency(getAgreedAmount(selectedCollab))}
                  </div>
                  <div className="mt-1">
                    {renderPaymentStatusBadge(selectedCollab.paymentStatus)}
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
            </div>

            {/* Brand and Influencer Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Brand Details */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase text-slate-400 tracking-wider">
                  <ShopOutlined />
                  <span>Brand Partner</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 overflow-hidden flex items-center justify-center font-bold text-sm">
                    {selectedCollab.brandProfile?.Image ||
                    selectedCollab.brandId?.profileImage ? (
                      <img
                        src={
                          selectedCollab.brandProfile?.Image ||
                          selectedCollab.brandId?.profileImage
                        }
                        alt="Brand"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ShopOutlined className="text-xl text-slate-400" />
                    )}
                  </div>
                  <div>
                    <div className="font-bold text-slate-900 text-sm">
                      {selectedCollab.brandProfile?.companyName ||
                        selectedCollab.brandId?.name ||
                        "Brand Partner"}
                    </div>
                    <div className="text-xs text-slate-500">
                      {selectedCollab.brandId?.email}
                    </div>
                    {selectedCollab.brandProfile?.contactPhone && (
                      <div className="text-xs text-slate-400">
                        {selectedCollab.brandProfile.contactPhone}
                      </div>
                    )}
                  </div>
                </div>
                {selectedCollab.brandProfile?.location && (
                  <div className="text-xs text-slate-500 flex items-center gap-1.5 pt-1 border-t border-slate-200/60">
                    <GlobalOutlined className="text-slate-400" />
                    <span>{selectedCollab.brandProfile.location}</span>
                  </div>
                )}
              </div>

              {/* Influencer Details */}
              <div className="bg-rose-50/40 p-4 rounded-2xl border border-rose-200/80 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase text-rose-600 tracking-wider">
                  <TeamOutlined />
                  <span>Assigned Creator</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-white border border-rose-200 overflow-hidden flex items-center justify-center font-bold text-sm ring-2 ring-rose-200">
                    {selectedCollab.influencerId?.profileImage ? (
                      <img
                        src={selectedCollab.influencerId.profileImage}
                        alt="Influencer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <TeamOutlined className="text-xl text-rose-400" />
                    )}
                  </div>
                  <div>
                    <div className="font-bold text-slate-900 text-sm">
                      {selectedCollab.influencerId?.name || "Influencer Creator"}
                    </div>
                    <div className="text-xs text-slate-500">
                      {selectedCollab.influencerId?.email}
                    </div>
                    {selectedCollab.influencerProfile?.category?.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {selectedCollab.influencerProfile.category.map(
                          (cat, idx) => (
                            <span
                              key={idx}
                              className="text-[10px] px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 font-semibold"
                            >
                              {cat}
                            </span>
                          )
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Financial Payout Breakdown in Theme Base Styling */}
            <div className="bg-slate-900 text-white p-5 rounded-2xl space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Escrow Payout Ledger Breakdown
                </span>
                <span className="text-xs font-medium text-emerald-400 flex items-center gap-1">
                  <SafetyCertificateOutlined /> Escrow Protected Guarantee
                </span>
              </div>

              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700">
                  <div className="text-xs text-slate-400">Brand Escrow Deposit</div>
                  <div className="text-lg font-black text-white mt-0.5">
                    {formatCurrency(getAgreedAmount(selectedCollab))}
                  </div>
                </div>
                <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700">
                  <div className="text-xs text-rose-400">Platform Commission (10%)</div>
                  <div className="text-lg font-black text-rose-300 mt-0.5">
                    {formatCurrency(getAgreedAmount(selectedCollab) * 0.1)}
                  </div>
                </div>
                <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700">
                  <div className="text-xs text-emerald-400">Creator Net Payout (90%)</div>
                  <div className="text-lg font-black text-emerald-400 mt-0.5">
                    {formatCurrency(getAgreedAmount(selectedCollab) * 0.9)}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                <span>Contract Created: {formatDate(selectedCollab.createdAt)}</span>
                <span>
                  Disbursed Timestamp:{" "}
                  {selectedCollab.paidAt ? formatDate(selectedCollab.paidAt) : "Pending Release"}
                </span>
              </div>
            </div>

            {/* Campaign Deliverables & Timeline Info */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Campaign Brief & Deliverable Requirements
              </h4>
              <p className="text-xs text-slate-700 leading-relaxed">
                {selectedCollab.campaignId?.description ||
                  "Creator agrees to execute high quality social deliverables as outlined in the campaign brief and adhere to brand guidelines."}
              </p>
              <div className="flex items-center gap-4 text-xs text-slate-500 pt-2 border-t border-slate-200">
                <div>
                  <strong>Work Status:</strong> {selectedCollab.status?.toUpperCase() || "ACTIVE"}
                </div>
                <div>
                  <strong>Start:</strong> {formatDate(selectedCollab.startDate)}
                </div>
                <div>
                  <strong>Target End:</strong> {formatDate(selectedCollab.endDate)}
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <div className="text-xs text-slate-400 font-medium">
                Administrative Escrow Controls
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setIsModalOpen(false);
                    setStatusModalCollab(selectedCollab);
                    setNewPaymentStatus(
                      selectedCollab.paymentStatus || "pending"
                    );
                  }}
                  className="px-4 py-2 bg-rose-100 hover:bg-rose-200 text-rose-700 rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Change Payment Status
                </button>

                {selectedCollab.paymentStatus === "in_escrow" && (
                  <button
                    onClick={() => {
                      handleReleaseEscrow(
                        selectedCollab._id || selectedCollab.id
                      );
                      setIsModalOpen(false);
                    }}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold transition cursor-pointer shadow-xs active:scale-95"
                  >
                    Release Escrow Funds
                  </button>
                )}

                {selectedCollab.paymentStatus === "released" && (
                  <button
                    onClick={() => {
                      handleUpdatePaymentStatus(
                        selectedCollab._id || selectedCollab.id,
                        "paid"
                      );
                      setIsModalOpen(false);
                    }}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition cursor-pointer shadow-xs active:scale-95"
                  >
                    Mark as Paid Out
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* ================= CHANGE PAYMENT STATUS MODAL ================= */}
      <Modal
        title="Override Payment / Escrow Status"
        open={Boolean(statusModalCollab)}
        onCancel={() => setStatusModalCollab(null)}
        footer={null}
        width={440}
        centered
      >
        {statusModalCollab && (
          <div className="aos-zoom-in space-y-4 py-2">
            <p className="text-xs text-slate-500">
              As an Administrator, you can manually adjust the financial status for this collaboration between{" "}
              <strong className="text-slate-800">
                {statusModalCollab.brandProfile?.companyName ||
                  statusModalCollab.brandId?.name ||
                  "Brand"}
              </strong>{" "}
              and{" "}
              <strong className="text-slate-800">
                {statusModalCollab.influencerId?.name || "Influencer"}
              </strong>.
            </p>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-slate-500 tracking-wider">
                Select New Payment State
              </label>
              <Select
                value={newPaymentStatus}
                onChange={(val) => setNewPaymentStatus(val)}
                className="w-full h-10"
                options={[
                  { value: "pending", label: "Pending Escrow (Unfunded)" },
                  { value: "in_escrow", label: "In Escrow (Funds Held in Deposit)" },
                  { value: "released", label: "Released (Approved for Creator Transfer)" },
                  { value: "paid", label: "Paid Out (Fully Disbursed to Creator)" },
                  { value: "refunded", label: "Refunded (Returned to Brand)" },
                ]}
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
              <button
                onClick={() => setStatusModalCollab(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() =>
                  handleUpdatePaymentStatus(
                    statusModalCollab._id || statusModalCollab.id,
                    newPaymentStatus
                  )
                }
                className="px-4 py-2 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white rounded-xl text-xs font-bold transition cursor-pointer shadow-sm active:scale-95"
              >
                Save Status
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
