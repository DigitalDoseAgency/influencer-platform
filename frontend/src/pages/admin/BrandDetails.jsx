import React, { useState, useEffect, useMemo } from "react";
import { useParams, Link } from "react-router";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import {
  ArrowLeftOutlined,
  ShopOutlined,
  SafetyCertificateOutlined,
  CheckCircleFilled,
  EnvironmentOutlined,
  PhoneOutlined,
  MailOutlined,
  GlobalOutlined,
  CalendarOutlined,
  UserOutlined,
  FundProjectionScreenOutlined,
  DollarOutlined,
  TeamOutlined,
  ThunderboltOutlined,
  ReloadOutlined,
  InstagramOutlined,
  YoutubeOutlined,
  FacebookOutlined,
  ClockCircleOutlined,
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
  if (!dateString) return "—";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

// Platform config helper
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

export default function AdminBrandDetails() {
  const { id } = useParams();

  const [brand, setBrand] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBrandDetails = async () => {
    if (!id) return;
    setLoading(true);
    setError("");

    try {
      const res = await axios.get(API_PATHS.BRAND.BY_ID(id), {
        withCredentials: true,
      });

      if (res.data?.success && res.data?.data) {
        setBrand(res.data.data);
      } else {
        setError(res.data?.message || "Brand partner not found.");
      }
    } catch (err) {
      console.error("Error fetching brand details for admin:", err);
      setError(
        err.response?.data?.message ||
          "Could not load brand details. Please check connection.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBrandDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[80vh] p-6 max-w-7xl mx-auto space-y-6">
        <div className="h-12 bg-white rounded-2xl animate-pulse" />
        <div className="h-72 bg-white rounded-3xl animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="h-32 bg-white rounded-2xl animate-pulse" />
          <div className="h-32 bg-white rounded-2xl animate-pulse" />
          <div className="h-32 bg-white rounded-2xl animate-pulse" />
          <div className="h-32 bg-white rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (error || !brand) {
    return (
      <div className="min-h-[70vh] p-6 max-w-lg mx-auto flex flex-col items-center justify-center text-center space-y-4 pt-20">
        <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center text-2xl shadow-xs">
          ⚠️
        </div>
        <h2 className="text-xl font-extrabold text-slate-950">
          Brand Partner Not Found
        </h2>
        <p className="text-xs text-slate-500">
          {error ||
            "Could not retrieve brand partner details from the database."}
        </p>
        <Link
          to="/admin/brands"
          className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 transition-colors shadow-2xs inline-flex items-center gap-2"
        >
          <ArrowLeftOutlined />
          <span>Back to Brand Partners</span>
        </Link>
      </div>
    );
  }

  const companyName = brand.companyName || brand.name || "Brand Partner";
  const brandImg = brand.profileImage || brand.Image || "";
  const stats = brand.stats || {};
  const campaigns = Array.isArray(brand.campaigns) ? brand.campaigns : [];

  return (
    <div className="space-y-6 p-6 font-sans">
      {/* Header Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Link
          to="/admin/brands"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 hover:text-slate-950 bg-white px-4 py-2.5 rounded-xl border border-slate-200 shadow-2xs hover:bg-slate-50 transition-all self-start"
        >
          <ArrowLeftOutlined className="text-xs" />
          <span>Back to Brand Partners</span>
        </Link>

        <button
          type="button"
          onClick={fetchBrandDetails}
          className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl shadow-2xs inline-flex items-center gap-1.5 transition-all cursor-pointer self-start sm:self-auto"
        >
          <ReloadOutlined className="text-xs" />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Brand Hero Profile Card */}
      <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-red-50/50 via-rose-50/20 to-transparent rounded-bl-full pointer-events-none -z-0" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center gap-6 sm:gap-8">
          {/* Brand Logo */}
          <div className="relative shrink-0">
            {brandImg ? (
              <img
                src={brandImg}
                alt={companyName}
                className="w-24 h-24 sm:w-28 sm:h-28 lg:w-32 lg:h-32 rounded-2xl sm:rounded-3xl object-cover border-2 border-slate-200 shadow-md ring-4 ring-rose-50/70"
              />
            ) : (
              <div className="w-24 h-24 sm:w-28 sm:h-28 lg:w-32 lg:h-32 rounded-2xl sm:rounded-3xl bg-gradient-to-tr from-slate-900 to-slate-800 text-white font-black text-3xl sm:text-4xl flex items-center justify-center shadow-md border-2 border-slate-200 ring-4 ring-rose-50/70">
                <ShopOutlined />
              </div>
            )}
          </div>

          {/* Core Info */}
          <div className="flex-1 space-y-3 min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
                {companyName}
              </h1>
              <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200">
                <SafetyCertificateOutlined className="text-blue-500 text-xs" />
                <span>Verified Enterprise</span>
              </span>

              <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="capitalize">
                  {brand.status || "Active Partner"}
                </span>
              </span>
            </div>

            {/* Meta tags */}
            <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500">
              <span className="inline-block px-2.5 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200 font-bold">
                {brand.industry || "Enterprise Brand"}
              </span>

              {brand.email && (
                <span className="flex items-center gap-1">
                  <MailOutlined className="text-slate-400" />
                  <span>{brand.email}</span>
                </span>
              )}

              {brand.contactPhone && (
                <span className="flex items-center gap-1">
                  <PhoneOutlined className="text-slate-400" />
                  <span>{brand.contactPhone}</span>
                </span>
              )}

              {brand.location && (
                <span className="flex items-center gap-1">
                  <EnvironmentOutlined className="text-slate-400" />
                  <span>{brand.location}</span>
                </span>
              )}

              {brand.website && (
                <a
                  href={
                    brand.website.startsWith("http")
                      ? brand.website
                      : `https://${brand.website}`
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 text-rose-600 hover:underline font-bold"
                >
                  <GlobalOutlined />
                  <span>{brand.website.replace(/^https?:\/\//, "")}</span>
                </a>
              )}

              <span className="flex items-center gap-1">
                <CalendarOutlined className="text-slate-400" />
                <span>Member since {formatDate(brand.createdAt)}</span>
              </span>
            </div>

            {brand.description && (
              <p className="text-sm text-slate-600 leading-relaxed max-w-4xl whitespace-pre-line">
                {brand.description}
              </p>
            )}

            {/* Representative details */}
            {brand.name && brand.name !== companyName && (
              <div className="flex items-center gap-2 text-xs text-slate-600 font-semibold pt-1">
                <UserOutlined className="text-rose-500" />
                <span>
                  Key Contact: <strong>{brand.name}</strong>
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 4 Stat KPI Metric Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
            Total Campaigns
          </span>
          <div className="text-2xl font-black text-slate-900 mt-1">
            {stats.totalCampaigns || campaigns.length || 0}
          </div>
          <div className="text-[11px] text-blue-600 font-bold flex items-center gap-1 mt-1">
            <FundProjectionScreenOutlined className="text-xs" />
            <span>Lifetime Initiatives</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
            Active Campaigns
          </span>
          <div className="text-2xl font-black text-emerald-600 mt-1">
            {stats.activeCampaigns || 0}
          </div>
          <div className="text-[11px] text-emerald-600 font-bold flex items-center gap-1 mt-1">
            <ClockCircleOutlined className="text-xs" />
            <span>Currently Running</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
            Total Budget Sponsoring
          </span>
          <div className="text-2xl font-black text-slate-900 mt-1">
            {formatCurrency(stats.totalBudget || 0)}
          </div>
          <div className="text-[11px] text-rose-600 font-bold flex items-center gap-1 mt-1">
            <DollarOutlined className="text-xs" />
            <span>Allocated Capital</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
            Creator Applicants
          </span>
          <div className="text-2xl font-black text-slate-900 mt-1">
            {stats.totalApplicants || 0}
          </div>
          <div className="text-[11px] text-purple-600 font-bold flex items-center gap-1 mt-1">
            <TeamOutlined className="text-xs" />
            <span>Influencer Applications</span>
          </div>
        </div>
      </div>

      {/* Campaigns Portfolio Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="p-6 sm:px-8 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-950 tracking-tight">
              Campaigns Sponsored by {companyName}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Live marketing initiatives, target channels, budgets, and
              applicants response
            </p>
          </div>
          <span className="text-xs font-bold text-slate-600 bg-white border border-slate-200 px-3 py-1.5 rounded-xl shadow-2xs self-start sm:self-auto">
            {campaigns.length} Total Campaigns
          </span>
        </div>

        {campaigns.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-xs">
            No campaigns published by this brand yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-200/70 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  <th className="py-3.5 px-6">Campaign Title</th>
                  <th className="py-3.5 px-4 text-center">Budget</th>
                  <th className="py-3.5 px-4 text-center">Target Platforms</th>
                  <th className="py-3.5 px-4 text-center">Applicants</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-6 text-right">Created Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {campaigns.map((camp) => (
                  <tr
                    key={camp._id || camp.id}
                    className="hover:bg-rose-50/20 transition-colors"
                  >
                    <td className="py-4 px-6">
                      <div className="font-extrabold text-slate-950 text-xs max-w-sm truncate">
                        {camp.title || camp.name}
                      </div>
                      {camp.description && (
                        <div className="text-[11px] text-slate-400 truncate max-w-sm mt-0.5">
                          {camp.description}
                        </div>
                      )}
                    </td>

                    <td className="py-4 px-4 text-center font-black text-slate-900 text-xs">
                      {formatCurrency(camp.budget)}
                    </td>

                    <td className="py-4 px-4 text-center">
                      <div className="flex items-center justify-center gap-1.5 flex-wrap">
                        {Array.isArray(camp.platforms) &&
                        camp.platforms.length > 0 ? (
                          camp.platforms.map((p, pIdx) => (
                            <span
                              key={pIdx}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold"
                            >
                              {getPlatformIcon(p)}
                              <span className="capitalize">{p}</span>
                            </span>
                          ))
                        ) : (
                          <span className="text-slate-400 text-xs">—</span>
                        )}
                      </div>
                    </td>

                    <td className="py-4 px-4 text-center">
                      <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-lg bg-blue-50 text-blue-700 font-bold text-xs">
                        {camp.applicantsCount || 0}
                      </span>
                    </td>

                    <td className="py-4 px-4 text-center">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border capitalize ${
                          (camp.status || "").toLowerCase() === "active"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-slate-50 text-slate-500 border-slate-200"
                        }`}
                      >
                        {camp.status || "active"}
                      </span>
                    </td>

                    <td className="py-4 px-6 text-right text-slate-400 text-xs">
                      {formatDate(camp.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
