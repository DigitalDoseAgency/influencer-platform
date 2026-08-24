import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import { Modal, Tooltip, message } from "antd";
import {
  UsergroupAddOutlined,
  SearchOutlined,
  ReloadOutlined,
  FilterOutlined,
  DollarOutlined,
  ClockCircleOutlined,
  CheckCircleFilled,
  CloseCircleFilled,
  CalendarOutlined,
  ShopOutlined,
  UserOutlined,
  InstagramOutlined,
  YoutubeOutlined,
  FacebookOutlined,
  GlobalOutlined,
  EyeOutlined,
  ThunderboltOutlined,
  SafetyCertificateOutlined,
  FileTextOutlined,
  CheckOutlined,
  CloseOutlined,
  RiseOutlined,
  LinkOutlined,
  ExclamationCircleOutlined,
} from "@ant-design/icons";

// Helper to format currency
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
  if (!dateString) return "Open Schedule";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "Open Schedule";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

// Platform icons config
const getPlatformIcon = (platform = "") => {
  const p = (platform || "").toLowerCase();
  if (p.includes("instagram") || p.includes("insta")) {
    return <InstagramOutlined className="text-pink-600" />;
  }
  if (p.includes("youtube") || p.includes("yt")) {
    return <YoutubeOutlined className="text-red-600" />;
  }
  if (p.includes("facebook") || p.includes("fb")) {
    return <FacebookOutlined className="text-indigo-600" />;
  }
  return <GlobalOutlined className="text-slate-600" />;
};

export default function AdminCollaborations() {
  const [collaborations, setCollaborations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");

  // Selected Collaboration for Details Modal
  const [selectedCollab, setSelectedCollab] = useState(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Fetch all collaborations
  const fetchCollaborations = async () => {
    setLoading(true);
    setError("");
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
      console.error("Error fetching admin collaborations:", err);
      setError("Failed to load collaborations from the server.");
      setCollaborations([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCollaborations();
  }, []);

  // Filtered Collaborations
  const filteredCollaborations = useMemo(() => {
    return collaborations.filter((c) => {
      const campName = (
        c.campaignId?.name ||
        c.campaignId?.title ||
        ""
      ).toLowerCase();
      const brandName = (
        c.brandId?.name ||
        c.brandProfile?.companyName ||
        ""
      ).toLowerCase();
      const creatorName = (
        c.influencerId?.name ||
        c.influencerProfile?.name ||
        ""
      ).toLowerCase();
      const creatorEmail = (c.influencerId?.email || "").toLowerCase();

      const query = searchTerm.toLowerCase().trim();
      const matchesSearch =
        !query ||
        campName.includes(query) ||
        brandName.includes(query) ||
        creatorName.includes(query) ||
        creatorEmail.includes(query);

      const matchesStatus =
        statusFilter === "all" ||
        (c.status || "").toLowerCase() === statusFilter.toLowerCase();

      const matchesPayment =
        paymentFilter === "all" ||
        (c.paymentStatus || "in_escrow").toLowerCase() ===
          paymentFilter.toLowerCase();

      return matchesSearch && matchesStatus && matchesPayment;
    });
  }, [collaborations, searchTerm, statusFilter, paymentFilter]);

  // Statistics
  const stats = useMemo(() => {
    const total = collaborations.length;
    const active = collaborations.filter(
      (c) => (c.status || "").toLowerCase() === "active"
    ).length;
    const completed = collaborations.filter(
      (c) => (c.status || "").toLowerCase() === "completed"
    ).length;
    const inReview = collaborations.filter(
      (c) => (c.status || "").toLowerCase() === "submitted"
    ).length;
    const totalValue = collaborations.reduce(
      (sum, c) => sum + (Number(c.agreedAmount) || Number(c.finalAmount) || 0),
      0
    );

    return { total, active, completed, inReview, totalValue };
  }, [collaborations]);

  // Handle status update
  const handleUpdateStatus = async (collabId, newStatus) => {
    setUpdatingStatus(true);
    try {
      const res = await axios.patch(
        API_PATHS.COLLABORATION.UPDATE_STATUS(collabId),
        { status: newStatus },
        { withCredentials: true }
      );

      if (res.data?.success) {
        message.success(`Status updated to ${newStatus}`);
        setCollaborations((prev) =>
          prev.map((c) =>
            (c._id || c.id) === collabId ? { ...c, status: newStatus } : c
          )
        );
        if (selectedCollab && (selectedCollab._id || selectedCollab.id) === collabId) {
          setSelectedCollab((prev) => ({ ...prev, status: newStatus }));
        }
      } else {
        message.error(res.data?.message || "Failed to update status");
      }
    } catch (err) {
      console.error("Error updating status:", err);
      message.error(err.response?.data?.message || "Failed to update status");
    } finally {
      setUpdatingStatus(false);
    }
  };

  // Handle release payment
  const handleReleasePayment = async (collabId) => {
    try {
      const res = await axios.post(
        API_PATHS.COLLABORATION.RELEASE_PAYMENT(collabId),
        {},
        { withCredentials: true }
      );

      if (res.data?.success) {
        message.success("Escrow payment successfully released to creator!");
        setCollaborations((prev) =>
          prev.map((c) =>
            (c._id || c.id) === collabId
              ? { ...c, paymentStatus: "released", status: "completed" }
              : c
          )
        );
        if (selectedCollab && (selectedCollab._id || selectedCollab.id) === collabId) {
          setSelectedCollab((prev) => ({
            ...prev,
            paymentStatus: "released",
            status: "completed",
          }));
        }
      } else {
        message.error(res.data?.message || "Payment release failed");
      }
    } catch (err) {
      console.error("Error releasing payment:", err);
      message.error(err.response?.data?.message || "Payment release failed");
    }
  };

  // Helper status badge
  const renderStatusBadge = (status) => {
    const s = (status || "active").toLowerCase();
    switch (s) {
      case "active":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
            Active Deal
          </span>
        );
      case "submitted":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-300 shadow-2xs">
            <ClockCircleOutlined className="text-amber-600 text-[10px]" />
            Under Review
          </span>
        );
      case "approved":
      case "completed":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-2xs">
            <CheckCircleFilled className="text-emerald-500 text-[10px]" />
            Completed & Settled
          </span>
        );
      case "cancelled":
      case "rejected":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 shadow-2xs">
            <CloseCircleFilled className="text-rose-500 text-[10px]" />
            Cancelled
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
            {s}
          </span>
        );
    }
  };

  // Helper payment badge
  const renderPaymentBadge = (paymentStatus) => {
    const ps = (paymentStatus || "in_escrow").toLowerCase();
    switch (ps) {
      case "released":
      case "paid":
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
            <CheckCircleFilled className="text-[10px]" /> Released
          </span>
        );
      case "in_escrow":
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200">
            <SafetyCertificateOutlined className="text-[10px]" /> In Escrow
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
            {ps}
          </span>
        );
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 font-sans">
      {/* Top Banner Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-full bg-gradient-to-l from-rose-50/70 via-red-50/30 to-transparent pointer-events-none" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-purple-500/25">
            <UsergroupAddOutlined className="text-2xl" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
                Campaign Collaborations & Oversight
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-50 text-purple-700 border border-purple-200 shadow-2xs">
                Admin Control
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
              Supervise active contracts, creator deliverable reviews, escrow balances, and milestone payments.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0 relative z-10">
          <button
            onClick={fetchCollaborations}
            disabled={loading}
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition flex items-center gap-2 cursor-pointer shadow-2xs active:scale-95"
            title="Refresh collaborations"
          >
            <ReloadOutlined className={loading ? "animate-spin" : ""} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* 4 Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Total Collaborations
          </span>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
            {stats.total}
          </div>
          <div className="mt-2 text-xs text-slate-500 font-medium">
            Across all campaigns & brands
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Active Deals
          </span>
          <div className="text-2xl sm:text-3xl font-black text-blue-600 mt-1">
            {stats.active}
          </div>
          <div className="mt-2 text-xs text-slate-500 font-medium">
            Currently in production
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Completed & Settled
          </span>
          <div className="text-2xl sm:text-3xl font-black text-emerald-600 mt-1">
            {stats.completed}
          </div>
          <div className="mt-2 text-xs text-slate-500 font-medium">
            Deliverables verified & closed
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Total Contract Volume
          </span>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
            {formatCurrency(stats.totalValue)}
          </div>
          <div className="mt-2 text-xs text-emerald-600 font-bold flex items-center gap-1">
            <SafetyCertificateOutlined /> Escrow / Transacted
          </div>
        </div>
      </div>

      {/* Filter and Search Control Toolbar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Search Bar */}
          <div className="relative flex-1 max-w-lg">
            <SearchOutlined className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-base" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by campaign, brand name, creator handle or email..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white transition"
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

          {/* Status & Payment Filters */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="all">All Deal Statuses</option>
              <option value="active">Active Deals</option>
              <option value="submitted">Under Review (Submitted)</option>
              <option value="completed">Completed & Settled</option>
              <option value="cancelled">Cancelled / Rejected</option>
            </select>

            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="all">All Escrow Statuses</option>
              <option value="in_escrow">In Escrow</option>
              <option value="released">Released / Paid</option>
              <option value="pending">Pending Escrow</option>
            </select>

            {(searchTerm || statusFilter !== "all" || paymentFilter !== "all") && (
              <button
                onClick={() => {
                  setSearchTerm("");
                  setStatusFilter("all");
                  setPaymentFilter("all");
                }}
                className="px-3 py-2 text-xs font-bold text-purple-600 hover:text-purple-700 hover:bg-purple-50 rounded-xl transition cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Table */}
      {loading ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-16 flex flex-col items-center justify-center text-center shadow-xs">
          <div className="w-12 h-12 rounded-full border-4 border-purple-200 border-t-purple-600 animate-spin mb-4" />
          <h3 className="text-base font-bold text-slate-800">
            Loading Platform Collaborations...
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Aggregating active brand agreements, milestone progress, and escrow accounts
          </p>
        </div>
      ) : filteredCollaborations.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-16 text-center shadow-xs">
          <div className="w-16 h-16 rounded-2xl bg-purple-50 text-purple-600 mx-auto flex items-center justify-center text-2xl mb-4">
            <FilterOutlined />
          </div>
          <h3 className="text-lg font-bold text-slate-800">
            No collaborations match your criteria
          </h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto mt-1 mb-6">
            Try adjusting your search query or reset the active filter options.
          </p>
          <button
            onClick={() => {
              setSearchTerm("");
              setStatusFilter("all");
              setPaymentFilter("all");
            }}
            className="px-5 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white rounded-xl text-xs font-bold transition cursor-pointer shadow-sm active:scale-95"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse table-auto text-xs">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-200/90 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="py-4 px-5 font-bold">Campaign Initiative</th>
                  <th className="py-4 px-4 font-bold">Brand Partner</th>
                  <th className="py-4 px-4 font-bold">Creator Talent</th>
                  <th className="py-4 px-4 font-bold text-center">Contract Value</th>
                  <th className="py-4 px-4 font-bold text-center">Escrow Status</th>
                  <th className="py-4 px-4 font-bold text-center">Deal Status</th>
                  <th className="py-4 px-5 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {filteredCollaborations.map((collab) => {
                  const collabId = collab._id || collab.id;
                  const campaignName =
                    collab.campaignId?.name ||
                    collab.campaignId?.title ||
                    "Campaign Initiative";
                  const brandName =
                    collab.brandProfile?.companyName ||
                    collab.brandId?.name ||
                    "Brand Partner";
                  const brandId =
                    collab.brandProfile?.userId ||
                    collab.brandId?._id ||
                    collab.brandId;
                  const creatorName =
                    collab.influencerProfile?.name ||
                    collab.influencerId?.name ||
                    "Creator";
                  const creatorId =
                    collab.influencerProfile?.userId ||
                    collab.influencerId?._id ||
                    collab.influencerId;
                  const creatorEmail = collab.influencerId?.email || "";
                  const brandImg =
                    collab.brandProfile?.Image ||
                    collab.brandId?.profileImage ||
                    "";
                  const creatorImg =
                    collab.influencerProfile?.profileImage ||
                    collab.influencerId?.profileImage ||
                    "";
                  const agreedAmount =
                    collab.agreedAmount || collab.finalAmount || 0;

                  return (
                    <tr
                      key={collabId}
                      className="hover:bg-purple-50/20 transition-colors group"
                    >
                      {/* Campaign */}
                      <td className="py-4 px-5 align-top">
                        <div className="font-extrabold text-slate-950 text-xs truncate max-w-xs group-hover:text-purple-600 transition-colors">
                          {campaignName}
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-1">
                          <CalendarOutlined className="text-slate-400" />
                          <span>{formatDate(collab.startDate || collab.createdAt)}</span>
                        </div>
                        {collab.campaignId?.platforms && (
                          <div className="flex items-center gap-1 mt-1.5">
                            {collab.campaignId.platforms.map((p, pIdx) => (
                              <span key={pIdx} className="text-xs" title={p}>
                                {getPlatformIcon(p)}
                              </span>
                            ))}
                          </div>
                        )}
                      </td>

                      {/* Brand */}
                      <td className="py-4 px-4 align-top">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center font-bold text-slate-700 shadow-2xs">
                            {brandImg ? (
                              <img
                                src={brandImg}
                                alt={brandName}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <ShopOutlined className="text-slate-400 text-xs" />
                            )}
                          </div>
                          <div className="min-w-0">
                            {brandId ? (
                              <Link
                                to={`/admin/brands/${brandId}`}
                                className="font-bold text-slate-900 text-xs hover:text-purple-600 hover:underline block truncate max-w-[140px]"
                              >
                                {brandName}
                              </Link>
                            ) : (
                              <span className="font-bold text-slate-900 text-xs block truncate max-w-[140px]">
                                {brandName}
                              </span>
                            )}
                            <span className="text-[10px] text-slate-400 block truncate">
                              Brand Partner
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Influencer */}
                      <td className="py-4 px-4 align-top">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center font-bold text-slate-700 shadow-2xs">
                            {creatorImg ? (
                              <img
                                src={creatorImg}
                                alt={creatorName}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <UserOutlined className="text-slate-400 text-xs" />
                            )}
                          </div>
                          <div className="min-w-0">
                            {creatorId ? (
                              <Link
                                to={`/admin/influencers/${creatorId}`}
                                className="font-bold text-slate-900 text-xs hover:text-purple-600 hover:underline block truncate max-w-[140px]"
                              >
                                {creatorName}
                              </Link>
                            ) : (
                              <span className="font-bold text-slate-900 text-xs block truncate max-w-[140px]">
                                {creatorName}
                              </span>
                            )}
                            {creatorEmail && (
                              <span className="text-[10px] text-slate-400 block truncate max-w-[140px]">
                                {creatorEmail}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Contract Value */}
                      <td className="py-4 px-4 align-top text-center">
                        <span className="font-black text-slate-950 text-xs block">
                          {formatCurrency(agreedAmount)}
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">
                          Agreed Total
                        </span>
                      </td>

                      {/* Escrow Status */}
                      <td className="py-4 px-4 align-top text-center">
                        {renderPaymentBadge(collab.paymentStatus)}
                      </td>

                      {/* Deal Status */}
                      <td className="py-4 px-4 align-top text-center">
                        {renderStatusBadge(collab.status)}
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-5 align-top text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => {
                              setSelectedCollab(collab);
                              setIsDetailsOpen(true);
                            }}
                            className="px-3 py-1.5 bg-slate-100 hover:bg-purple-50 text-slate-700 hover:text-purple-700 font-bold text-xs rounded-xl border border-slate-200 hover:border-purple-200 transition inline-flex items-center gap-1 shadow-2xs cursor-pointer active:scale-95"
                            title="Inspect Collaboration Dossier"
                          >
                            <EyeOutlined className="text-xs" />
                            <span>Details</span>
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
          <div className="p-4 bg-slate-50/80 border-t border-slate-200/90 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-3">
            <span>
              Showing{" "}
              <strong className="text-slate-800">
                {filteredCollaborations.length}
              </strong>{" "}
              of{" "}
              <strong className="text-slate-800">
                {collaborations.length}
              </strong>{" "}
              total contractual collaborations
            </span>
            <span className="font-semibold text-slate-600">
              Active Engagements:{" "}
              <strong className="text-blue-600">{stats.active}</strong>
            </span>
          </div>
        </div>
      )}

      {/* Collaboration Inspection Modal */}
      <Modal
        title={null}
        open={isDetailsOpen}
        onCancel={() => setIsDetailsOpen(false)}
        footer={null}
        width={720}
        centered
        className="rounded-3xl overflow-hidden p-0"
      >
        {selectedCollab && (
          <div className="p-6 space-y-6">
            {/* Top Modal Header */}
            <div className="flex items-start justify-between border-b border-slate-100 pb-5">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  {renderStatusBadge(selectedCollab.status)}
                  {renderPaymentBadge(selectedCollab.paymentStatus)}
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-1.5">
                  {selectedCollab.campaignId?.name ||
                    selectedCollab.campaignId?.title ||
                    "Campaign Collaboration"}
                </h2>
                <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-2">
                  <span>
                    Initiated {formatDate(selectedCollab.createdAt)}
                  </span>
                  <span>•</span>
                  <span className="text-slate-600 font-bold">
                    Contract: {formatCurrency(selectedCollab.agreedAmount)}
                  </span>
                </div>
              </div>
            </div>

            {/* Brand vs Creator Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Brand Side */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Brand Sponsor
                </span>
                <div className="font-extrabold text-sm text-slate-900">
                  {selectedCollab.brandProfile?.companyName ||
                    selectedCollab.brandId?.name ||
                    "Enterprise Brand"}
                </div>
                {selectedCollab.brandId?.email && (
                  <div className="text-xs text-slate-500 font-medium">
                    {selectedCollab.brandId.email}
                  </div>
                )}
                {(selectedCollab.brandProfile?.userId || selectedCollab.brandId?._id) && (
                  <Link
                    to={`/admin/brands/${selectedCollab.brandProfile?.userId || selectedCollab.brandId?._id}`}
                    className="text-xs font-bold text-rose-600 hover:underline inline-flex items-center gap-1 pt-1"
                  >
                    <span>View Brand Profile</span>
                    <LinkOutlined />
                  </Link>
                )}
              </div>

              {/* Creator Side */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Influencer Talent
                </span>
                <div className="font-extrabold text-sm text-slate-900">
                  {selectedCollab.influencerProfile?.name ||
                    selectedCollab.influencerId?.name ||
                    "Creator"}
                </div>
                {selectedCollab.influencerId?.email && (
                  <div className="text-xs text-slate-500 font-medium">
                    {selectedCollab.influencerId.email}
                  </div>
                )}
                {(selectedCollab.influencerProfile?.userId || selectedCollab.influencerId?._id) && (
                  <Link
                    to={`/admin/influencers/${selectedCollab.influencerProfile?.userId || selectedCollab.influencerId?._id}`}
                    className="text-xs font-bold text-purple-600 hover:underline inline-flex items-center gap-1 pt-1"
                  >
                    <span>View Creator Profile</span>
                    <LinkOutlined />
                  </Link>
                )}
              </div>
            </div>

            {/* Campaign Deliverables & Timeline Info */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Deliverable Schedule & Contract Value
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
                <div>
                  <span className="text-[10px] text-slate-400 block">Agreed Budget</span>
                  <span className="text-sm font-black text-slate-900">
                    {formatCurrency(selectedCollab.agreedAmount)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Start Date</span>
                  <span className="text-xs font-bold text-slate-800">
                    {formatDate(selectedCollab.startDate || selectedCollab.createdAt)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Deadline / End</span>
                  <span className="text-xs font-bold text-slate-800">
                    {formatDate(selectedCollab.endDate)}
                  </span>
                </div>
              </div>
            </div>

            {/* Admin Override Controls */}
            <div className="p-4 rounded-2xl bg-purple-50/50 border border-purple-200/80 space-y-3">
              <span className="text-xs font-extrabold text-purple-900 flex items-center gap-1.5">
                <ThunderboltOutlined className="text-purple-600" />
                <span>Admin State Override & Escrow Release</span>
              </span>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  disabled={updatingStatus}
                  onClick={() =>
                    handleUpdateStatus(
                      selectedCollab._id || selectedCollab.id,
                      "active"
                    )
                  }
                  className="px-3 py-1.5 text-xs font-bold rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 transition cursor-pointer shadow-2xs"
                >
                  Set Active
                </button>

                <button
                  type="button"
                  disabled={updatingStatus}
                  onClick={() =>
                    handleUpdateStatus(
                      selectedCollab._id || selectedCollab.id,
                      "completed"
                    )
                  }
                  className="px-3 py-1.5 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white transition cursor-pointer shadow-2xs"
                >
                  Mark Completed
                </button>

                <button
                  type="button"
                  disabled={updatingStatus}
                  onClick={() =>
                    handleUpdateStatus(
                      selectedCollab._id || selectedCollab.id,
                      "cancelled"
                    )
                  }
                  className="px-3 py-1.5 text-xs font-bold rounded-xl bg-rose-600 hover:bg-rose-700 text-white transition cursor-pointer shadow-2xs"
                >
                  Cancel Deal
                </button>

                {selectedCollab.paymentStatus !== "released" &&
                  selectedCollab.paymentStatus !== "paid" && (
                    <button
                      type="button"
                      onClick={() =>
                        handleReleasePayment(
                          selectedCollab._id || selectedCollab.id
                        )
                      }
                      className="px-3 py-1.5 text-xs font-bold rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:opacity-90 transition cursor-pointer shadow-sm ml-auto"
                    >
                      Release Escrow Payment
                    </button>
                  )}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
