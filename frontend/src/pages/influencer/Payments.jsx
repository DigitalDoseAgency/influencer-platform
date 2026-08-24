import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import useAuthStore from "@stores/authStore";
import { message, Modal } from "antd";
import {
  WalletOutlined,
  DollarCircleOutlined,
  ClockCircleOutlined,
  CheckCircleFilled,
  RiseOutlined,
  SearchOutlined,
  ReloadOutlined,
  ArrowRightOutlined,
  FileTextOutlined,
  LinkOutlined,
  EyeOutlined,
  InstagramOutlined,
  YoutubeOutlined,
  LinkedinOutlined,
  FacebookOutlined,
  GlobalOutlined,
  CompassOutlined,
  SafetyCertificateOutlined,
  CheckOutlined,
} from "@ant-design/icons";

// Platform icons and color badges
const PLATFORM_CONFIG = {
  instagram: {
    icon: <InstagramOutlined className="text-pink-500 text-xs" />,
    label: "Instagram",
    bg: "bg-pink-50 text-pink-700 border-pink-200",
  },
  youtube: {
    icon: <YoutubeOutlined className="text-red-500 text-xs" />,
    label: "YouTube",
    bg: "bg-red-50 text-red-700 border-red-200",
  },
  linkedin: {
    icon: <LinkedinOutlined className="text-blue-500 text-xs" />,
    label: "LinkedIn",
    bg: "bg-blue-50 text-blue-700 border-blue-200",
  },
  facebook: {
    icon: <FacebookOutlined className="text-indigo-500 text-xs" />,
    label: "Facebook",
    bg: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
};

const getPlatformBadge = (platform = "") => {
  const key = String(platform).toLowerCase().trim();
  for (const [p, config] of Object.entries(PLATFORM_CONFIG)) {
    if (key.includes(p)) return config;
  }
  return {
    icon: <GlobalOutlined className="text-slate-500 text-xs" />,
    label: platform || "Social",
    bg: "bg-slate-100 text-slate-700 border-slate-200",
  };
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

export default function InfluencerPayments() {
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const [collaborations, setCollaborations] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal for viewing payment voucher / receipt
  const [selectedCollab, setSelectedCollab] = useState(null);

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("all"); // "all" | "released" | "pending"
  const [sortBy, setSortBy] = useState("newest"); // "newest" | "oldest" | "amount_high" | "amount_low"

  // Fetch collaboration and payment data
  const fetchPayments = async () => {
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
      console.error("Error fetching influencer payments:", err);
      message.error(
        err.response?.data?.message ||
          "Failed to load payment & earnings records.",
      );
      setCollaborations([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  // Helper to get agreed / finalized price
  const getCollabPrice = (collab) => {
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
    return 0;
  };

  // Helper to check if payment is released
  const isPaymentReleased = (collab) => {
    if (!collab) return false;
    return (
      collab.paymentStatus === "released" ||
      collab.paymentStatus === "paid" ||
      collab.status === "completed"
    );
  };

  // Summary Metrics calculations
  const stats = useMemo(() => {
    let totalEarned = 0;
    let pendingPayout = 0;
    let paidDealsCount = 0;
    let pendingDealsCount = 0;

    collaborations.forEach((collab) => {
      const price = getCollabPrice(collab);
      if (isPaymentReleased(collab)) {
        totalEarned += price;
        paidDealsCount += 1;
      } else {
        pendingPayout += price;
        pendingDealsCount += 1;
      }
    });

    const totalDeals = collaborations.length;
    const avgDeal =
      totalDeals > 0
        ? Math.round((totalEarned + pendingPayout) / totalDeals)
        : 0;

    return {
      totalEarned,
      pendingPayout,
      paidDealsCount,
      pendingDealsCount,
      totalDeals,
      avgDeal,
    };
  }, [collaborations]);

  // Filtered and sorted collaborations list
  const filteredCollaborations = useMemo(() => {
    return collaborations
      .filter((collab) => {
        // Payment filter
        const released = isPaymentReleased(collab);
        if (paymentFilter === "released" && !released) return false;
        if (paymentFilter === "pending" && released) return false;

        // Search term
        if (searchTerm.trim()) {
          const q = searchTerm.toLowerCase().trim();
          const campaignName = (
            collab.campaignId?.name ||
            collab.campaignId?.title ||
            ""
          ).toLowerCase();
          const brandName = (
            collab.brandId?.name ||
            collab.brand_name ||
            ""
          ).toLowerCase();
          const category = (collab.campaignId?.category || "").toLowerCase();

          return (
            campaignName.includes(q) ||
            brandName.includes(q) ||
            category.includes(q)
          );
        }

        return true;
      })
      .sort((a, b) => {
        const priceA = getCollabPrice(a);
        const priceB = getCollabPrice(b);

        if (sortBy === "amount_high") return priceB - priceA;
        if (sortBy === "amount_low") return priceA - priceB;
        if (sortBy === "oldest") {
          return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
        }
        // Default newest
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      });
  }, [collaborations, paymentFilter, searchTerm, sortBy]);

  return (
    <div className="min-h-full bg-slate-50/70 p-4 sm:p-6 lg:p-8 space-y-6 w-full text-slate-900">
      {/* Top Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
              <span>Earnings & Payouts</span>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                ${stats.totalEarned.toLocaleString()} Earned
              </span>
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Track your campaign collaboration earnings, released brand payments,
            and pending escrow disbursements.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={fetchPayments}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 active:bg-slate-100 transition-all shadow-xs cursor-pointer disabled:opacity-60"
            title="Refresh payment records"
          >
            <ReloadOutlined
              className={
                loading ? "animate-spin text-slate-500" : "text-slate-500"
              }
            />
            <span>Refresh</span>
          </button>

          <Link
            to="/influencer/campaigns"
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 active:scale-[0.98] transition-all shadow-md shadow-red-500/20"
          >
            <CompassOutlined />
            <span>Explore Campaigns</span>
          </Link>
        </div>
      </div>

      {/* 4 Summary Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Cleared Earnings */}
        <div
          onClick={() => setPaymentFilter("released")}
          className={`bg-white p-5 rounded-2xl border transition-all cursor-pointer ${
            paymentFilter === "released"
              ? "border-emerald-600 ring-2 ring-emerald-600/10 shadow-sm"
              : "border-slate-200/90 hover:border-emerald-300 shadow-2xs"
          }`}
        >
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Cleared Earnings</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm font-bold">
              <DollarCircleOutlined />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-emerald-700 mt-2">
            ${stats.totalEarned.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {stats.paidDealsCount} completed & released deal
            {stats.paidDealsCount === 1 ? "" : "s"}
          </p>
        </div>

        {/* Pending Payouts in Escrow */}
        <div
          onClick={() => setPaymentFilter("pending")}
          className={`bg-white p-5 rounded-2xl border transition-all cursor-pointer ${
            paymentFilter === "pending"
              ? "border-amber-500 ring-2 ring-amber-500/10 shadow-sm"
              : "border-slate-200/90 hover:border-amber-300 shadow-2xs"
          }`}
        >
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Pending Payouts</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-sm font-bold">
              <ClockCircleOutlined />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-amber-700 mt-2">
            ${stats.pendingPayout.toLocaleString()}
          </p>
          <p className="text-[11px] text-amber-600 mt-0.5">
            {stats.pendingDealsCount} active / deliverable review
            {stats.pendingDealsCount === 1 ? "" : "s"}
          </p>
        </div>

        {/* Total Collaborations */}
        <div
          onClick={() => setPaymentFilter("all")}
          className={`bg-white p-5 rounded-2xl border transition-all cursor-pointer ${
            paymentFilter === "all"
              ? "border-slate-900 ring-2 ring-slate-900/10 shadow-sm"
              : "border-slate-200/90 hover:border-slate-300 shadow-2xs"
          }`}
        >
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Total Deals</span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center text-sm font-bold">
              <WalletOutlined />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
            {stats.totalDeals}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Total brand partnerships
          </p>
        </div>

        {/* Average Deal Value */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Avg Deal Value</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-sm font-bold">
              <RiseOutlined />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
            ${stats.avgDeal.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Average payout per campaign
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Status Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {[
              { id: "all", label: "All Payments", count: stats.totalDeals },
              {
                id: "released",
                label: "Paid & Cleared",
                count: stats.paidDealsCount,
              },
              {
                id: "pending",
                label: "Pending Payouts",
                count: stats.pendingDealsCount,
              },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setPaymentFilter(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  paymentFilter === tab.id
                    ? "bg-slate-900 text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                    paymentFilter === tab.id
                      ? "bg-white/20 text-white"
                      : "bg-slate-200 text-slate-700"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {/* Search Box & Sort Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <div className="relative w-full sm:w-64">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <SearchOutlined className="text-xs" />
              </span>
              <input
                type="text"
                placeholder="Search campaigns, brands..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8 pr-8 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 shadow-2xs"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600 text-xs cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Sort Dropdown */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort payment records by"
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 cursor-pointer"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="amount_high">Payout: High to Low</option>
              <option value="amount_low">Payout: Low to High</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Payment Records Grid / Table */}
      {loading ? (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 space-y-4 animate-pulse">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-16 bg-slate-100 rounded-2xl" />
          ))}
        </div>
      ) : filteredCollaborations.length === 0 ? (
        /* Empty State */
        <div className="bg-white rounded-3xl border border-slate-200/90 p-12 text-center space-y-4 shadow-xs">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 text-red-600 flex items-center justify-center text-2xl mx-auto shadow-inner">
            <WalletOutlined />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              No payment records found
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              {searchTerm || paymentFilter !== "all"
                ? "No collaboration payments match your current filter settings. Try resetting your search or filter."
                : "You don't have any collaboration payments recorded yet. Explore open brand campaigns and pitch your creative ideas to start earning!"}
            </p>
          </div>

          <div className="pt-2 flex items-center justify-center gap-3">
            {searchTerm || paymentFilter !== "all" ? (
              <button
                onClick={() => {
                  setSearchTerm("");
                  setPaymentFilter("all");
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all cursor-pointer"
              >
                Clear Filters
              </button>
            ) : null}
            <Link
              to="/influencer/campaigns"
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 shadow-sm transition-all"
            >
              Explore Campaigns
            </Link>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-extrabold uppercase text-slate-400 tracking-wider">
                  <th className="py-4 px-6">Campaign & Brand</th>
                  <th className="py-4 px-4">Platforms</th>
                  <th className="py-4 px-4">Payout Amount</th>
                  <th className="py-4 px-4">Payment Status</th>
                  <th className="py-4 px-4">Timeline / Date</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-medium">
                {filteredCollaborations.map((collab) => {
                  const collabId = collab._id || collab.id;
                  const campaign = collab.campaignId || {};
                  const brand = collab.brandId || campaign.brandId || {};
                  const brandName = brand.name || "Brand Partner";
                  const price = getCollabPrice(collab);
                  const isReleased = isPaymentReleased(collab);
                  const platforms = campaign.platforms || [];
                  const tasks = Array.isArray(collab.tasks) ? collab.tasks : [];

                  return (
                    <tr
                      key={collabId}
                      className="hover:bg-slate-50/80 transition-colors group"
                    >
                      {/* Campaign & Brand */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-slate-900 to-slate-800 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs overflow-hidden">
                            {brand.profileImage ? (
                              <img
                                src={brand.profileImage}
                                alt={brandName}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              brandName.substring(0, 2).toUpperCase()
                            )}
                          </div>
                          <div className="min-w-0">
                            <h4 className="font-bold text-slate-900 group-hover:text-red-600 transition-colors text-sm truncate max-w-xs sm:max-w-sm">
                              {campaign.name ||
                                campaign.title ||
                                "Campaign Collaboration"}
                            </h4>
                            <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                              <span className="font-semibold text-slate-600">
                                {brandName}
                              </span>
                              {campaign.category && (
                                <>
                                  <span>•</span>
                                  <span>{campaign.category}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Platforms */}
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-1.5 flex-wrap max-w-[140px]">
                          {platforms.length > 0 ? (
                            platforms.map((p, idx) => {
                              const badge = getPlatformBadge(p);
                              return (
                                <span
                                  key={idx}
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border ${badge.bg}`}
                                >
                                  <span>{badge.icon}</span>
                                  <span>{badge.label}</span>
                                </span>
                              );
                            })
                          ) : (
                            <span className="text-slate-400 text-[11px]">
                              Social
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Payout Amount */}
                      <td className="py-4 px-4">
                        <div className="flex flex-col">
                          <span
                            className={`text-base font-black tracking-tight ${
                              isReleased ? "text-emerald-700" : "text-slate-900"
                            }`}
                          >
                            ${price.toLocaleString()}
                          </span>
                          <span className="text-[10px] text-slate-400 font-medium">
                            {isReleased
                              ? "Direct Deposit / Payout"
                              : "Escrow Guaranteed"}
                          </span>
                        </div>
                      </td>

                      {/* Payment Status */}
                      <td className="py-4 px-4">
                        {isReleased ? (
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-2xs">
                            <CheckCircleFilled className="text-emerald-500 text-xs" />
                            <span>Paid & Cleared</span>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200 shadow-2xs">
                            <ClockCircleOutlined className="text-amber-500 text-xs" />
                            <span>In Escrow (Pending Release)</span>
                          </div>
                        )}
                      </td>

                      {/* Timeline / Date */}
                      <td className="py-4 px-4">
                        <div className="flex flex-col text-[11px] text-slate-500">
                          <span className="font-semibold text-slate-700">
                            {formatDate(collab.startDate || collab.createdAt)}
                          </span>
                          {collab.endDate && (
                            <span className="text-slate-400">
                              to {formatDate(collab.endDate)}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedCollab(collab)}
                            className="p-2 rounded-xl text-slate-600 bg-slate-100 hover:bg-slate-200 hover:text-slate-900 transition-all cursor-pointer flex items-center justify-center shadow-2xs"
                            title="View Payment Details"
                          >
                            <EyeOutlined className="text-sm" />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              navigate(`/influencer/collaborations/${collabId}`)
                            }
                            className="p-1.5 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                            title="Go to Collaboration Workspace"
                          >
                            <ArrowRightOutlined className="text-xs" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Payment Receipt / Voucher Modal */}
      {selectedCollab && (
        <Modal
          open={!!selectedCollab}
          onCancel={() => setSelectedCollab(null)}
          footer={null}
          centered
          width={560}
          className="payment-voucher-modal"
        >
          {(() => {
            const collabId = selectedCollab._id || selectedCollab.id;
            const campaign = selectedCollab.campaignId || {};
            const brand = selectedCollab.brandId || campaign.brandId || {};
            const brandName = brand.name || "Brand Partner";
            const price = getCollabPrice(selectedCollab);
            const isReleased = isPaymentReleased(selectedCollab);
            const tasks = Array.isArray(selectedCollab.tasks)
              ? selectedCollab.tasks
              : [];

            return (
              <div className="p-2 sm:p-3 space-y-6 font-sans text-slate-900">
                {/* Payment Breakdown Header */}
                <div className="border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-slate-900 text-white">
                      Payment Details
                    </span>
                    <span className="text-xs text-slate-400 font-mono">
                      REF: DD-PAY-{String(collabId).slice(-6).toUpperCase()}
                    </span>
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-950 mt-1">
                    Collaboration Payment Receipt
                  </h3>
                </div>

                {/* Status Box */}
                <div
                  className={`p-4 rounded-2xl border flex items-center justify-between gap-4 ${
                    isReleased
                      ? "bg-emerald-50/90 border-emerald-200 text-emerald-900"
                      : "bg-amber-50/90 border-amber-200 text-amber-900"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg shadow-2xs ${
                        isReleased
                          ? "bg-emerald-600 text-white"
                          : "bg-amber-500 text-white"
                      }`}
                    >
                      {isReleased ? (
                        <CheckCircleFilled />
                      ) : (
                        <ClockCircleOutlined />
                      )}
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm">
                        {isReleased
                          ? "Payment Released & Cleared"
                          : "Funds Held in Escrow"}
                      </h4>
                      <p className="text-xs opacity-80">
                        {isReleased
                          ? "The agreed amount has been released to your account."
                          : "Funds are secured and will be released upon deliverable verification."}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">
                      Brand Partner
                    </span>
                    <span className="font-extrabold text-slate-900 block text-sm">
                      {brandName}
                    </span>
                    {brand.email && (
                      <span className="text-[11px] text-slate-400 block">
                        {brand.email}
                      </span>
                    )}
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block">
                      Creator Beneficiary
                    </span>
                    <span className="font-extrabold text-slate-900 block text-sm">
                      {user?.name || "Creator"}
                    </span>
                    {user?.email && (
                      <span className="text-[11px] text-slate-400 block">
                        {user.email}
                      </span>
                    )}
                  </div>
                </div>

                {/* Campaign & Financial Breakdown */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-200/60 pb-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-400 block">
                        Campaign Title
                      </span>
                      <span className="font-bold text-slate-900 text-xs">
                        {campaign.name ||
                          campaign.title ||
                          "Campaign Partnership"}
                      </span>
                    </div>
                    {campaign.category && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-white border border-slate-200 text-slate-700">
                        {campaign.category}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between text-slate-600">
                      <span>Agreed Creator Fee (Gross):</span>
                      <span className="font-bold text-slate-900">
                        ${price.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Platform Processing Fee (Covered by Brand):</span>
                      <span className="font-bold text-emerald-600">$0.00</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Contract Terms:</span>
                      <span className="font-semibold text-slate-700">
                        Milestone Deliverable Payout
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between">
                    <span className="font-extrabold text-slate-900 text-xs uppercase">
                      Total Creator Net Payout:
                    </span>
                    <span className="text-xl font-black text-emerald-700">
                      ${price.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Modal Footer Actions */}
                <div className="flex items-center justify-end pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCollab(null);
                      navigate(`/influencer/collaborations/${collabId}`);
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <span>View Workspace</span>
                    <ArrowRightOutlined className="text-xs" />
                  </button>
                </div>
              </div>
            );
          })()}
        </Modal>
      )}
    </div>
  );
}
