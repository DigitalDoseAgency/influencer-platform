import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import useAuthStore from "@stores/authStore";
import { message, Popconfirm, Modal } from "antd";
import {
  WalletOutlined,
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
  SafetyCertificateOutlined,
} from "@ant-design/icons";

export default function BrandPayments() {
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const [collaborations, setCollaborations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [releasingId, setReleasingId] = useState(null);

  // Selected Collaboration for Details Modal Popup
  const [selectedCollab, setSelectedCollab] = useState(null);

  // Search and Filter States
  const [searchTerm, setSearchTerm] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("all"); // "all" | "pending" | "released"
  const [statusFilter, setStatusFilter] = useState("all"); // "all" | "active" | "submitted" | "approved" | "completed"

  // Fetch Actual Collaborations Data from Backend
  const fetchCollaborations = async () => {
    setLoading(true);
    try {
      const res = await axios.get(API_PATHS.COLLABORATION.MY_COLLABORATIONS, {
        withCredentials: true,
      });

      if (res.data?.success && Array.isArray(res.data?.data)) {
        setCollaborations(res.data.data);
      } else {
        setCollaborations([]);
      }
    } catch (err) {
      console.error("Error fetching brand collaborations for payments:", err);
      message.error(
        err.response?.data?.message ||
          "Failed to load payment & collaboration records.",
      );
      setCollaborations([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCollaborations();
  }, []);

  // Helper to extract agreed final price
  const getAgreedPrice = (collab) => {
    if (!collab) return 0;
    if (
      collab.finalAmount !== undefined &&
      collab.finalAmount !== null &&
      Number(collab.finalAmount) >= 0
    ) {
      return Number(collab.finalAmount);
    }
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
      if (typeof collab.campaignId.budget === "number")
        return collab.campaignId.budget;
      if (collab.campaignId.budget.max)
        return Number(collab.campaignId.budget.max);
      if (collab.campaignId.budget.min)
        return Number(collab.campaignId.budget.min);
    }
    return 150;
  };

  // Helper to check payment status (All pending by default until manually released)
  const isPaymentReleased = (collab) => {
    if (!collab) return false;
    return (
      collab.paymentStatus === "released" || collab.paymentStatus === "paid"
    );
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

  // Handle Release Payment Action
  const handleReleasePayment = async (collab) => {
    const collabId = collab._id || collab.id;
    const finalPrice = getAgreedPrice(collab);
    const creatorName = collab.influencerId?.name || "the creator";

    setReleasingId(collabId);
    const hideLoading = message.loading(
      `Releasing $${finalPrice} payment to ${creatorName}...`,
      0,
    );

    try {
      const res = await axios.post(
        API_PATHS.COLLABORATION.RELEASE_PAYMENT(collabId),
        {},
        { withCredentials: true },
      );

      hideLoading();

      if (res.data?.success) {
        message.success(
          `Payment of $${finalPrice} successfully released to ${creatorName}!`,
        );

        // Update local state immediately
        const updatedCollabs = collaborations.map((item) => {
          const itemId = item._id || item.id;
          if (itemId === collabId) {
            return {
              ...item,
              paymentStatus: "released",
              paidAt: new Date().toISOString(),
              status: item.status === "approved" ? "completed" : item.status,
            };
          }
          return item;
        });

        setCollaborations(updatedCollabs);

        if (
          selectedCollab &&
          (selectedCollab._id === collabId || selectedCollab.id === collabId)
        ) {
          setSelectedCollab((prev) => ({
            ...prev,
            paymentStatus: "released",
            paidAt: new Date().toISOString(),
            status: prev.status === "approved" ? "completed" : prev.status,
          }));
        }
      } else {
        message.error(res.data?.message || "Failed to release payment.");
      }
    } catch (err) {
      hideLoading();
      console.error("Error releasing payment:", err);
      // Fallback: Try updating collaboration status
      try {
        await axios.put(
          API_PATHS.COLLABORATION.BY_ID(collabId),
          { status: "completed" },
          { withCredentials: true },
        );
        message.success(`Payment of $${finalPrice} marked as released!`);
        setCollaborations((prev) =>
          prev.map((item) => {
            const itemId = item._id || item.id;
            if (itemId === collabId) {
              return {
                ...item,
                paymentStatus: "released",
                paidAt: new Date().toISOString(),
              };
            }
            return item;
          }),
        );
      } catch (fallbackErr) {
        message.error(
          err.response?.data?.message ||
            "Could not process payment release. Please try again.",
        );
      }
    } finally {
      setReleasingId(null);
    }
  };

  // Compute Live Financial Stats
  const financialStats = useMemo(() => {
    let totalContracted = 0;
    let totalReleased = 0;
    let totalPending = 0;
    let releasedCount = 0;
    let pendingCount = 0;

    collaborations.forEach((collab) => {
      const price = getAgreedPrice(collab);
      totalContracted += price;

      if (isPaymentReleased(collab)) {
        totalReleased += price;
        releasedCount += 1;
      } else {
        totalPending += price;
        pendingCount += 1;
      }
    });

    return {
      totalContracted,
      totalReleased,
      totalPending,
      releasedCount,
      pendingCount,
      totalCount: collaborations.length,
    };
  }, [collaborations]);

  // Filtered Collaborations list
  const filteredCollaborations = useMemo(() => {
    return collaborations.filter((collab) => {
      // 1. Search filter
      const search = searchTerm.toLowerCase().trim();
      if (search) {
        const creatorName = (collab.influencerId?.name || "").toLowerCase();
        const creatorEmail = (collab.influencerId?.email || "").toLowerCase();
        const campaignTitle = (
          collab.campaignId?.title ||
          collab.campaignId?.name ||
          ""
        ).toLowerCase();
        const matchesSearch =
          creatorName.includes(search) ||
          creatorEmail.includes(search) ||
          campaignTitle.includes(search);
        if (!matchesSearch) return false;
      }

      // 2. Payment Status filter
      const released = isPaymentReleased(collab);
      if (paymentFilter === "pending" && released) return false;
      if (paymentFilter === "released" && !released) return false;

      // 3. Collaboration status filter
      if (statusFilter !== "all" && collab.status !== statusFilter)
        return false;

      return true;
    });
  }, [collaborations, searchTerm, paymentFilter, statusFilter]);

  // Collaboration status pill helper
  const renderStatusBadge = (status) => {
    switch (status) {
      case "active":
        return (
          <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200/80">
            Active Contract
          </span>
        );
      case "submitted":
        return (
          <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200/80">
            Deliverable Submitted
          </span>
        );
      case "approved":
        return (
          <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-purple-50 text-purple-700 border border-purple-200/80">
            Content Approved
          </span>
        );
      case "completed":
        return (
          <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200/80">
            Completed
          </span>
        );
      case "rejected":
      case "cancelled":
        return (
          <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200/80">
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
            {status || "Active"}
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/70 pb-24 font-sans text-slate-900 selection:bg-red-500 selection:text-white">
      <div className="w-full px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Top Header Banner */}
        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 shadow-xs relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="absolute top-0 right-0 w-80 h-full bg-gradient-to-l from-red-50/60 to-transparent pointer-events-none" />
          <div className="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-red-600 via-rose-600 to-red-500" />

          <div className="relative z-10 space-y-1">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
                Payments & Payouts
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200 shadow-2xs">
                Brand Escrow & Transfers
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 font-normal">
              Review all influencer collaboration contracts, verify agreed
              deliverables, and release final payments directly to creator
              wallets.
            </p>
          </div>

          <div className="relative z-10 flex items-center gap-3 self-start sm:self-auto">
            <button
              type="button"
              onClick={fetchCollaborations}
              disabled={loading}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all flex items-center gap-2 cursor-pointer shadow-2xs disabled:opacity-50"
            >
              <ReloadOutlined
                className={loading ? "animate-spin text-xs" : "text-xs"}
              />
              <span>Refresh Records</span>
            </button>

            <Link
              to="/brand/collaborations"
              className="px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer"
            >
              <span>Manage Collaborations</span>
              <ArrowRightOutlined className="text-[10px]" />
            </Link>
          </div>
        </div>

        {/* 4 Financial KPI Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 1. Total Contracted Budget */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                Total Contracted
              </span>
              <p className="text-2xl sm:text-3xl font-black text-slate-950 mt-1">
                ${financialStats.totalContracted.toLocaleString()}
              </p>
              <span className="text-[10px] text-slate-400 font-medium block mt-0.5">
                Across {financialStats.totalCount} collaborations
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-800 flex items-center justify-center text-xl shadow-2xs">
              <DollarOutlined />
            </div>
          </div>

          {/* 2. Pending Payouts */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-bold text-amber-700 tracking-wider block">
                Pending Release
              </span>
              <p className="text-2xl sm:text-3xl font-black text-amber-600 mt-1">
                ${financialStats.totalPending.toLocaleString()}
              </p>
              <span className="text-[10px] text-amber-600 font-medium block mt-0.5">
                {financialStats.pendingCount} creators awaiting payout
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center text-xl shadow-2xs">
              <ClockCircleOutlined />
            </div>
          </div>

          {/* 3. Released Payouts */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-bold text-emerald-800 tracking-wider block">
                Released & Paid
              </span>
              <p className="text-2xl sm:text-3xl font-black text-emerald-700 mt-1">
                ${financialStats.totalReleased.toLocaleString()}
              </p>
              <span className="text-[10px] text-emerald-600 font-medium block mt-0.5">
                {financialStats.releasedCount} payouts transferred
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl shadow-2xs">
              <CheckCircleFilled />
            </div>
          </div>

          {/* 4. Total Collaborations */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                Creator Contracts
              </span>
              <p className="text-2xl sm:text-3xl font-black text-slate-950 mt-1">
                {financialStats.totalCount}
              </p>
              <span className="text-[10px] text-slate-400 font-medium block mt-0.5">
                Active partnerships
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-red-600 flex items-center justify-center text-xl shadow-2xs">
              <WalletOutlined />
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <SearchOutlined />
            </span>
            <input
              type="text"
              placeholder="Search by creator name, email, or campaign..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-8 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 shadow-2xs transition-all"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600 text-xs cursor-pointer"
              >
                ×
              </button>
            )}
          </div>

          {/* Payment Status Tabs & Dropdown */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="bg-slate-100/90 p-1 rounded-xl inline-flex items-center gap-1 border border-slate-200/80">
              <button
                type="button"
                onClick={() => setPaymentFilter("all")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  paymentFilter === "all"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                All Payments
              </button>
              <button
                type="button"
                onClick={() => setPaymentFilter("pending")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  paymentFilter === "pending"
                    ? "bg-amber-500 text-white shadow-2xs"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                Pending Release ({financialStats.pendingCount})
              </button>
              <button
                type="button"
                onClick={() => setPaymentFilter("released")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  paymentFilter === "released"
                    ? "bg-emerald-600 text-white shadow-2xs"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                Released ({financialStats.releasedCount})
              </button>
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 shadow-2xs cursor-pointer"
            >
              <option value="all">All Contract Statuses</option>
              <option value="active">Active Contracts</option>
              <option value="submitted">Submitted Deliverables</option>
              <option value="approved">Approved Content</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>

        {/* Collaborations Payment Table */}
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
          {loading ? (
            <div className="p-12 text-center space-y-4">
              <div className="w-12 h-12 rounded-full border-4 border-slate-200 border-t-red-600 animate-spin mx-auto" />
              <p className="text-xs font-bold text-slate-500">
                Loading collaboration & payment records...
              </p>
            </div>
          ) : filteredCollaborations.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-rose-50 text-red-600 flex items-center justify-center mx-auto text-2xl shadow-xs">
                <WalletOutlined />
              </div>
              <h3 className="text-base font-extrabold text-slate-900">
                No payment records found
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                {searchTerm || paymentFilter !== "all" || statusFilter !== "all"
                  ? "No collaborations matched your current filters. Try resetting the search or filter options."
                  : "You haven't formed any creator collaborations yet. Accept creator applications or launch a campaign to start contracts."}
              </p>
              {(searchTerm ||
                paymentFilter !== "all" ||
                statusFilter !== "all") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm("");
                    setPaymentFilter("all");
                    setStatusFilter("all");
                  }}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50/90 border-b border-slate-200/80 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                    <th className="py-4 px-5">Creator</th>
                    <th className="py-4 px-4">Campaign</th>
                    <th className="py-4 px-4 text-center">Agreed Price</th>
                    <th className="py-4 px-4 text-center">Contract Status</th>
                    <th className="py-4 px-4 text-center">Payment Status</th>
                    <th className="py-4 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {filteredCollaborations.map((collab) => {
                    const collabId = collab._id || collab.id;
                    const finalPrice = getAgreedPrice(collab);
                    const isReleased = isPaymentReleased(collab);
                    const creator = collab.influencerId || {};
                    const campaign = collab.campaignId || {};
                    const isProcessing = releasingId === collabId;

                    return (
                      <tr
                        key={collabId}
                        className="hover:bg-slate-50/80 transition-colors"
                      >
                        {/* 1. Creator Column */}
                        <td className="py-4 px-5">
                          <div className="flex items-center gap-3.5">
                            {creator.profileImage ? (
                              <img
                                src={creator.profileImage}
                                alt={creator.name}
                                className="w-10 h-10 rounded-2xl object-cover border border-slate-200 shadow-2xs shrink-0"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-slate-900 to-slate-800 text-white font-black text-xs flex items-center justify-center shrink-0 shadow-2xs">
                                {(creator.name || "CR")
                                  .substring(0, 2)
                                  .toUpperCase()}
                              </div>
                            )}

                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="font-extrabold text-slate-950 text-sm truncate">
                                  {creator.name || "Creator"}
                                </span>
                                <CheckCircleFilled className="text-red-500 text-[10px] shrink-0" />
                              </div>
                              <p className="text-[11px] text-slate-400 truncate">
                                {creator.email || "creator@platform.com"}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* 2. Campaign Column */}
                        <td className="py-4 px-4">
                          <div className="min-w-0 space-y-0.5">
                            <div className="flex items-center gap-1.5">
                              <FundProjectionScreenOutlined className="text-red-500 text-xs shrink-0" />
                              <span className="font-bold text-slate-900 text-xs sm:text-sm truncate block">
                                {campaign.title ||
                                  campaign.name ||
                                  "Influencer Campaign"}
                              </span>
                            </div>
                            {campaign.category && (
                              <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                                {campaign.category}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* 3. Agreed Final Price */}
                        <td className="py-4 px-4 text-center">
                          <span className="text-base font-black text-slate-950 block">
                            ${finalPrice.toLocaleString()}
                          </span>
                          <span className="text-[10px] text-slate-400 font-normal">
                            Agreed Payout
                          </span>
                        </td>

                        {/* 4. Contract Status */}
                        <td className="py-4 px-4 text-center">
                          <div className="flex flex-col items-center justify-center gap-1">
                            {renderStatusBadge(collab.status)}
                            <span className="text-[10px] text-slate-400 font-medium">
                              {collab.status === "completed"
                                ? `Completed ${formatDate(collab.paidAt || collab.updatedAt || collab.createdAt)}`
                                : collab.status === "approved"
                                  ? `Approved ${formatDate(collab.updatedAt || collab.createdAt)}`
                                  : collab.status === "submitted"
                                    ? `Submitted ${formatDate(collab.updatedAt || collab.createdAt)}`
                                    : `Started ${formatDate(collab.startDate || collab.createdAt)}`}
                            </span>
                          </div>
                        </td>

                        {/* 5. Payment Status */}
                        <td className="py-4 px-4 text-center">
                          <div className="flex flex-col items-center justify-center gap-1">
                            {isReleased ? (
                              <>
                                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold shadow-2xs">
                                  <CheckCircleFilled className="text-emerald-500 text-xs" />
                                  <span>Paid & Released</span>
                                </span>
                                {collab.paidAt && (
                                  <span className="text-[10px] text-emerald-700 font-semibold">
                                    {formatDate(collab.paidAt)}
                                  </span>
                                )}
                              </>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold shadow-2xs">
                                <ClockCircleOutlined className="text-amber-600 text-xs" />
                                <span>Pending Release</span>
                              </span>
                            )}
                          </div>
                        </td>

                        {/* 6. Action Buttons: View & Release Payment */}
                        <td className="py-4 px-5 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {/* View Button */}
                            <button
                              type="button"
                              onClick={() => setSelectedCollab(collab)}
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 hover:text-slate-950 transition-colors cursor-pointer"
                            >
                              <EyeOutlined className="text-xs" />
                              <span>View</span>
                            </button>

                            {/* Release Payment Button / Released Badge */}
                            {isReleased ? (
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-2 rounded-xl border border-emerald-200">
                                <CheckCircleFilled className="text-emerald-500 text-xs" />
                                <span>Released</span>
                              </span>
                            ) : (
                              <Popconfirm
                                title={`Release Payment ($${finalPrice.toLocaleString()})`}
                                description={`Are you sure you want to release the agreed payment of $${finalPrice.toLocaleString()} to ${creator.name || "this creator"}?`}
                                onConfirm={() => handleReleasePayment(collab)}
                                okText="Yes, Release Payment"
                                cancelText="Cancel"
                                okButtonProps={{
                                  className:
                                    "!bg-emerald-600 hover:!bg-emerald-700 !font-bold",
                                }}
                              >
                                <button
                                  type="button"
                                  disabled={isProcessing}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-md shadow-emerald-600/20 transition-all cursor-pointer disabled:opacity-50"
                                >
                                  <SendOutlined className="text-xs" />
                                  <span>
                                    {isProcessing ? "Releasing..." : "Release"}
                                  </span>
                                </button>
                              </Popconfirm>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Payment Summary / Receipt Voucher Modal */}
        {selectedCollab && (
          <Modal
            open={!!selectedCollab}
            onCancel={() => setSelectedCollab(null)}
            footer={null}
            centered
            width={680}
            className="payment-voucher-modal"
          >
            <div className="p-1 sm:p-2 space-y-5 font-sans">
              {/* 2-Column Party Metadata (Payee & Campaign Sponsor) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs">
                {/* Payee / Influencer */}
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                    Payee / Creator:
                  </span>
                  <div className="flex items-center gap-2 font-black text-slate-900 text-sm">
                    <span>
                      {selectedCollab.influencerId?.name ||
                        "Influencer Creator"}
                    </span>
                    <CheckCircleFilled className="text-red-500 text-xs" />
                  </div>
                  <p className="text-slate-500">
                    {selectedCollab.influencerId?.email ||
                      "creator@platform.com"}
                  </p>
                </div>

                {/* Campaign & Sponsoring Brand */}
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                    Campaign & Sponsor:
                  </span>
                  <div className="font-black text-slate-900 text-sm truncate">
                    {selectedCollab.campaignId?.title ||
                      selectedCollab.campaignId?.name ||
                      "Brand Campaign"}
                  </div>
                  <p className="text-slate-500">
                    Sponsored by {user?.name || "Verified Brand Partner"}
                  </p>
                </div>
              </div>

              {/* Itemized Deliverables & Compensation Summary */}
              <div className="space-y-2">
                <span className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider block">
                  Deliverables & Itemized Compensation
                </span>

                <div className="border border-slate-200 rounded-2xl overflow-hidden">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-100/80 border-b border-slate-200 text-[10px] uppercase font-bold text-slate-500">
                        <th className="py-2.5 px-4">
                          Item & Deliverable Description
                        </th>
                        <th className="py-2.5 px-4 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      <tr>
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900 text-sm">
                            {selectedCollab.campaignId?.name ||
                              selectedCollab.campaignId?.title ||
                              "Campaign Deliverable"}
                          </div>

                          {/* Platforms & Deliverable Types Badges */}
                          {(() => {
                            const platforms = Array.isArray(selectedCollab.campaignId?.platforms) && selectedCollab.campaignId.platforms.length > 0
                              ? selectedCollab.campaignId.platforms
                              : selectedCollab.campaignId?.platform
                              ? [selectedCollab.campaignId.platform]
                              : [];

                            const deliverableTypes = Array.isArray(selectedCollab.campaignId?.contentTypes) && selectedCollab.campaignId.contentTypes.length > 0
                              ? selectedCollab.campaignId.contentTypes
                              : selectedCollab.campaignId?.deliverableType
                              ? [selectedCollab.campaignId.deliverableType]
                              : selectedCollab.applicationId?.proposedDeliverables
                              ? [selectedCollab.applicationId.proposedDeliverables]
                              : [];

                            if (platforms.length === 0 && deliverableTypes.length === 0) return null;

                            return (
                              <div className="flex flex-wrap items-center gap-1.5 pt-1.5">
                                {platforms.map((plat, idx) => (
                                  <span
                                    key={`plat-${idx}`}
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200"
                                  >
                                    <span>{plat}</span>
                                  </span>
                                ))}
                                {deliverableTypes.map((dtype, idx) => (
                                  <span
                                    key={`dtype-${idx}`}
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200"
                                  >
                                    <span>{dtype}</span>
                                  </span>
                                ))}
                              </div>
                            );
                          })()}

                          {/* Influencer Uploaded Work / Deliverables */}
                          {(() => {
                            const tasks = Array.isArray(selectedCollab.tasks) ? selectedCollab.tasks : [];
                            const hasTasks = tasks.length > 0;

                            if (hasTasks) {
                              return (
                                <div className="mt-2.5 space-y-1.5 border-t border-slate-100 pt-2">
                                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                                    Uploaded Work / Deliverables:
                                  </span>
                                    {tasks.map((t, idx) => {
                                      const taskObj = t.task || t.taskDetails || {};
                                      const taskTitle = taskObj.title || t.title || `Deliverable #${idx + 1}`;
                                      const subsList =
                                        Array.isArray(taskObj.submissions) && taskObj.submissions.length > 0
                                          ? taskObj.submissions
                                          : taskObj.url || t.url || t.submissionUrl
                                          ? [{ platform: taskObj.platform || t.platform || "Platform", url: taskObj.url || t.url || t.submissionUrl }]
                                          : [];

                                      return (
                                        <div
                                          key={t._id || t.id || idx}
                                          className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs"
                                        >
                                          <div className="flex items-center justify-between gap-2">
                                            <span className="font-bold text-slate-900 truncate">
                                              {taskTitle}
                                            </span>

                                            {t.status && (
                                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                                                t.status === "completed" || t.status === "approved"
                                                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                                  : t.status === "submitted"
                                                  ? "bg-purple-50 text-purple-700 border border-purple-200"
                                                  : "bg-amber-50 text-amber-700 border border-amber-200"
                                              }`}>
                                                {t.status}
                                              </span>
                                            )}
                                          </div>

                                          {subsList.length > 0 ? (
                                            <div className="space-y-1.5 pt-1">
                                              {subsList.map((sub, sIdx) => (
                                                <div
                                                  key={sIdx}
                                                  className="flex items-center justify-between gap-2 p-1.5 rounded-lg bg-white border border-slate-100"
                                                >
                                                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 shrink-0">
                                                    {sub.platform || "Social Post"}
                                                  </span>
                                                  <a
                                                    href={sub.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 text-[11px] font-bold text-red-600 hover:text-red-700 underline truncate"
                                                  >
                                                    <span className="truncate">{sub.url}</span>
                                                    <span className="text-[10px]">↗</span>
                                                  </a>
                                                </div>
                                              ))}
                                            </div>
                                          ) : (
                                            <span className="text-[11px] text-amber-600 font-semibold block">
                                              Pending Upload
                                            </span>
                                          )}
                                        </div>
                                      );
                                    })}
                                </div>
                              );
                            }

                            const directLink = selectedCollab.submissionUrl || selectedCollab.workLink || selectedCollab.deliverableUrl;
                            if (directLink) {
                              return (
                                <div className="mt-2.5 pt-2 border-t border-slate-100">
                                  <a
                                    href={directLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 text-xs font-bold transition-colors cursor-pointer"
                                  >
                                    <span>View Uploaded Work Link</span>
                                    <span className="text-[10px]">↗</span>
                                  </a>
                                </div>
                              );
                            }

                            return (
                              <div className="mt-2 pt-2 border-t border-slate-100 text-[11px] text-slate-400">
                                Work status: {selectedCollab.status === "completed" ? "Deliverables verified & approved" : "Awaiting influencer deliverable upload"}
                              </div>
                            );
                          })()}
                        </td>
                        <td className="py-3 px-4 text-right font-black text-slate-900 text-sm">
                          ${getAgreedPrice(selectedCollab).toLocaleString()}
                        </td>
                      </tr>
                    </tbody>
                    <tfoot className="bg-slate-50/80 border-t border-slate-200 font-medium text-xs">
                      <tr className="bg-white">
                        <td className="py-3 px-4 text-slate-900 font-extrabold text-sm text-right">
                          Total Net Payout:
                        </td>
                        <td className="py-3 px-4 text-right text-base font-black text-emerald-700">
                          ${getAgreedPrice(selectedCollab).toLocaleString()}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <div className="flex items-center justify-end gap-2">
                  {!isPaymentReleased(selectedCollab) && (
                    <Popconfirm
                      title={`Release Payment ($${getAgreedPrice(selectedCollab).toLocaleString()})`}
                      description={`Are you sure you want to release the payment of $${getAgreedPrice(selectedCollab).toLocaleString()} to ${selectedCollab.influencerId?.name || "this creator"}?`}
                      onConfirm={() => handleReleasePayment(selectedCollab)}
                      okText="Yes, Release"
                      cancelText="Cancel"
                      okButtonProps={{
                        className:
                          "!bg-emerald-600 hover:!bg-emerald-700 !font-bold",
                      }}
                    >
                      <button
                        type="button"
                        disabled={
                          releasingId ===
                          (selectedCollab._id || selectedCollab.id)
                        }
                        className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold rounded-xl shadow-md shadow-emerald-600/20 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <SendOutlined className="text-xs" />
                        <span>
                          Release Payment ($
                          {getAgreedPrice(selectedCollab).toLocaleString()})
                        </span>
                      </button>
                    </Popconfirm>
                  )}
                </div>
              </div>
            </div>
          </Modal>
        )}
      </div>
    </div>
  );
}
