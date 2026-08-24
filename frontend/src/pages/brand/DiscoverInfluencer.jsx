import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import {
  CheckCircleFilled,
  SearchOutlined,
  ArrowRightOutlined,
  ReloadOutlined,
  UserOutlined,
  EnvironmentOutlined,
  InstagramOutlined,
  YoutubeOutlined,
} from "@ant-design/icons";

// Format numbers nicely (e.g., 12.5K, 1.2M)
const formatNumber = (num) => {
  const n = Number(num) || 0;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString();
};

// Helper to safely parse categories
const parseCategories = (cat) => {
  if (Array.isArray(cat))
    return cat.filter(Boolean).map((c) => String(c).trim());
  if (typeof cat === "string" && cat.trim()) {
    return cat
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);
  }
  return [];
};

const DiscoverInfluencer = () => {
  const [influencers, setInfluencers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPlatform, setSelectedPlatform] = useState("all");
  const [sortBy, setSortBy] = useState("followers");

  // Fetch verified creators
  const fetchInfluencers = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await axios.get(API_PATHS.INFLUENCER.ALL, {
        withCredentials: true,
      });

      if (response.data?.success) {
        setInfluencers(response.data.data || []);
      } else {
        setError(response.data?.message || "Failed to load creators.");
      }
    } catch (err) {
      console.error("Error fetching influencers:", err);
      setError(
        err.response?.data?.message ||
          "Could not fetch influencers. Please verify your connection.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInfluencers();
  }, []);

  // Helper to calculate total followers across Instagram & YouTube
  const getTotalFollowers = (inf) => {
    const ig =
      Number(
        inf.instagramAccount?.followersCount || inf.instagram?.followers,
      ) || 0;
    const yt = Number(inf.youtubeAccount?.subscriberCount) || 0;
    return ig + yt;
  };

  // Filter & Sort
  const filteredInfluencers = useMemo(() => {
    return influencers
      .filter((inf) => {
        // Platform filter
        let matchesPlatform = true;
        if (selectedPlatform === "instagram") {
          matchesPlatform = Boolean(
            inf.isInstagramConnected ||
            inf.instagram?.username ||
            inf.instagramAccount?.username ||
            (inf.instagram?.followers && inf.instagram.followers > 0),
          );
        } else if (selectedPlatform === "youtube") {
          matchesPlatform = Boolean(
            inf.isYoutubeConnected ||
            inf.youtubeAccount?.channelId ||
            inf.youtubeAccount?.handle ||
            (inf.youtubeAccount?.subscriberCount &&
              inf.youtubeAccount.subscriberCount > 0),
          );
        }

        // Search text (matches name, bio, location, categories, handles)
        const search = searchTerm.toLowerCase().trim();
        const name = (inf.name || "").toLowerCase();
        const bio = (inf.bio || "").toLowerCase();
        const loc = (inf.location || "").toLowerCase();
        const cats = Array.isArray(inf.category)
          ? inf.category.join(" ").toLowerCase()
          : String(inf.category || "").toLowerCase();
        const igHandle = (
          inf.instagram?.username ||
          inf.instagramAccount?.username ||
          ""
        ).toLowerCase();
        const ytHandle = (
          inf.youtubeAccount?.handle ||
          inf.youtubeAccount?.title ||
          ""
        ).toLowerCase();

        const matchesSearch =
          !search ||
          name.includes(search) ||
          bio.includes(search) ||
          loc.includes(search) ||
          cats.includes(search) ||
          igHandle.includes(search) ||
          ytHandle.includes(search);

        return matchesPlatform && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === "followers") {
          return getTotalFollowers(b) - getTotalFollowers(a);
        }
        if (sortBy === "engagement") {
          const engA =
            Number(a.instagramAccount?.engagementRate) ||
            Number(a.instagram?.engagementRate) ||
            Number(a.youtubeAccount?.engagementRate) ||
            0;
          const engB =
            Number(b.instagramAccount?.engagementRate) ||
            Number(b.instagram?.engagementRate) ||
            Number(b.youtubeAccount?.engagementRate) ||
            0;
          return engB - engA;
        }
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      });
  }, [influencers, selectedPlatform, searchTerm, sortBy]);

  return (
    <div className="min-h-screen bg-slate-50/70 pb-24 font-sans text-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* ===================== SPOTLIGHT HERO HEADER ===================== */}
        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 shadow-xs relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-full bg-gradient-to-l from-red-50/70 via-rose-50/40 to-transparent pointer-events-none" />
          <div className="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-red-600 via-rose-600 to-red-500" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            {/* Discovery Title & Verified Badge */}
            <div className="flex items-start sm:items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-red-600 via-rose-600 to-red-500 text-white font-black text-xl flex items-center justify-center shadow-md shadow-red-600/20 ring-4 ring-rose-50 shrink-0">
                <UserOutlined />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-950">
                    Discover Creators & Influencers
                  </h1>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200 px-2.5 py-0.5 rounded-full">
                    <CheckCircleFilled className="text-red-500 text-xs" />
                    {influencers.length} Verified Creators
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 font-normal">
                  Explore verified influencers with detailed Instagram and
                  YouTube metrics in tabular form
                </p>
              </div>
            </div>

            {/* Refresh Button */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={fetchInfluencers}
                disabled={loading}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-700 hover:text-slate-950 bg-slate-100/80 hover:bg-slate-200/70 border border-slate-200/90 transition-all flex items-center gap-2 shadow-2xs cursor-pointer disabled:opacity-50"
              >
                <ReloadOutlined className={loading ? "animate-spin" : ""} />
                <span>Refresh</span>
              </button>
            </div>
          </div>
        </div>

        {/* ===================== MULTI-FILTER SUITE ===================== */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Search Input */}
            <div className="relative flex-1 sm:max-w-md">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <SearchOutlined className="text-sm" />
              </span>
              <input
                type="text"
                placeholder="Search creator name, @handle, location, bio..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-8 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all shadow-2xs"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer text-xs"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Platform Filter Buttons */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {[
                { id: "all", label: "All Channels" },
                {
                  id: "instagram",
                  label: "Instagram",
                  icon: <InstagramOutlined className="text-pink-600" />,
                },
                {
                  id: "youtube",
                  label: "YouTube",
                  icon: <YoutubeOutlined className="text-red-600" />,
                },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPlatform(p.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    selectedPlatform === p.id
                      ? "bg-slate-900 text-white shadow-xs"
                      : "bg-slate-100/90 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {p.icon}
                  <span>{p.label}</span>
                </button>
              ))}
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2.5 shrink-0">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 shadow-2xs cursor-pointer"
              >
                <option value="followers">Most Followers</option>
                <option value="engagement">Highest Engagement</option>
                <option value="newest">Newest Creators</option>
              </select>
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-3 text-xs font-semibold">
              <span className="text-rose-600 font-bold text-sm">⚠️</span>
              <span>{error}</span>
            </div>
            <button
              onClick={fetchInfluencers}
              className="px-3 py-1 bg-red-600 text-white text-xs font-bold rounded-lg hover:bg-red-700 cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="bg-white rounded-3xl border border-slate-200/90 p-8 shadow-xs space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center gap-4 animate-pulse">
                <div className="w-12 h-12 bg-slate-200 rounded-2xl shrink-0" />
                <div className="h-5 bg-slate-200 rounded w-1/4" />
                <div className="h-5 bg-slate-100 rounded w-1/3" />
                <div className="h-9 bg-slate-200 rounded-xl w-28 ml-auto" />
              </div>
            ))}
          </div>
        ) : filteredInfluencers.length === 0 ? (
          /* Empty State */
          <div className="bg-white border border-slate-200/90 rounded-3xl p-12 text-center shadow-xs">
            <div className="w-16 h-16 bg-rose-50 text-red-600 rounded-2xl flex items-center justify-center mx-auto mb-4 text-2xl shadow-xs">
              <UserOutlined />
            </div>
            <h3 className="text-lg font-black text-slate-900 mb-1">
              No matching creators found
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto mb-6 leading-relaxed">
              Try adjusting your platform channel filter or search keywords to
              discover creators.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setSelectedPlatform("all");
              }}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          /* ===================== MASTER TABULAR VIEW ===================== */
          <div className="bg-white border border-slate-200/90 rounded-3xl shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50/90 border-b border-slate-200 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                    <th className="py-4 px-6">Creator</th>
                    <th className="py-4 px-4">Platform & Handle</th>
                    <th className="py-4 px-4 text-center">Avg Views</th>
                    <th className="py-4 px-4 text-center">Avg Likes</th>
                    <th className="py-4 px-4 text-center">Posts</th>
                    <th className="py-4 px-4 text-center">Followers / Subs</th>
                    <th className="py-4 px-4 text-center">ER</th>
                    <th className="py-4 px-6 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="font-semibold text-slate-700">
                  {filteredInfluencers.map((inf, iIdx) => {
                    const infId =
                      inf._id || inf.id || inf.userId?._id || inf.userId;
                    const categories = parseCategories(inf.category);

                    return (
                      <React.Fragment key={infId || iIdx}>
                        {/* Row 1: Instagram */}
                        <tr className="hover:bg-rose-50/20 transition-colors">
                          {/* Creator Info (Spans 2 Rows) */}
                          <td
                            rowSpan={2}
                            className="py-4 px-6 align-middle bg-white border-b-2 border-slate-300"
                          >
                            <div className="flex items-center gap-3.5 min-w-[200px] max-w-[260px]">
                              {inf.profileImage ? (
                                <img
                                  src={inf.profileImage}
                                  alt={inf.name}
                                  className="w-12 h-12 rounded-2xl object-cover border border-slate-200 shadow-2xs shrink-0 ring-2 ring-rose-50"
                                />
                              ) : (
                                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-slate-900 to-slate-800 text-white font-black text-sm flex items-center justify-center shrink-0 shadow-2xs ring-2 ring-rose-50">
                                  {(inf.name || "CR")
                                    .substring(0, 2)
                                    .toUpperCase()}
                                </div>
                              )}

                              <div className="min-w-0 space-y-0.5">
                                <div className="flex items-center gap-1.5">
                                  <h3 className="font-extrabold text-slate-950 text-sm truncate">
                                    {inf.name}
                                  </h3>
                                  <CheckCircleFilled className="text-red-500 text-xs shrink-0" />
                                </div>

                                {inf.location ? (
                                  <span className="text-[11px] text-slate-400 flex items-center gap-1 truncate">
                                    <EnvironmentOutlined />
                                    <span>{inf.location}</span>
                                  </span>
                                ) : (
                                  <span className="text-[11px] text-slate-400 block truncate">
                                    Verified Creator
                                  </span>
                                )}

                                {categories.length > 0 && (
                                  <div className="flex items-center gap-1 flex-wrap pt-0.5">
                                    {categories.slice(0, 2).map((cat, cIdx) => (
                                      <span
                                        key={cIdx}
                                        className="px-1.5 py-0.2 rounded-md text-[9px] font-bold bg-slate-100 text-slate-600 border border-slate-200/60 truncate max-w-[90px]"
                                      >
                                        {cat}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>

                          {/* Instagram Platform & Handle */}
                          <td className="py-3 px-4 border-b border-slate-100">
                            <div className="flex items-center gap-2">
                              <span className="w-7 h-7 rounded-lg bg-pink-50 text-pink-600 flex items-center justify-center shrink-0 shadow-2xs">
                                <InstagramOutlined className="text-sm" />
                              </span>
                              <div>
                                <span className="font-extrabold text-slate-900 text-xs block truncate max-w-[130px]">
                                  {inf.instagram?.username ||
                                  inf.instagramAccount?.username
                                    ? `@${(inf.instagram?.username || inf.instagramAccount?.username).replace("@", "")}`
                                    : "Unlinked"}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Instagram Avg Views */}
                          <td className="py-3 px-4 text-center border-b border-slate-100">
                            {inf.instagram?.avgViews ||
                            inf.instagramAccount?.avgViews ? (
                              <span className="font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md text-xs">
                                {formatNumber(
                                  inf.instagram?.avgViews ||
                                    inf.instagramAccount?.avgViews,
                                )}
                              </span>
                            ) : (
                              <span className="text-slate-400 text-xs">—</span>
                            )}
                          </td>

                          {/* Instagram Avg Likes */}
                          <td className="py-3 px-4 text-center border-b border-slate-100">
                            {inf.instagram?.avgLikes ||
                            inf.instagramAccount?.avgLikes ? (
                              <span className="font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md text-xs">
                                {formatNumber(
                                  inf.instagram?.avgLikes ||
                                    inf.instagramAccount?.avgLikes,
                                )}
                              </span>
                            ) : (
                              <span className="text-slate-400 text-xs">—</span>
                            )}
                          </td>

                          {/* Instagram Posts */}
                          <td className="py-3 px-4 text-center border-b border-slate-100">
                            {inf.instagramAccount?.mediaCount ||
                            inf.instagram?.posts ? (
                              <span className="text-slate-700 text-xs">
                                {formatNumber(
                                  inf.instagramAccount?.mediaCount ||
                                    inf.instagram?.posts,
                                )}
                              </span>
                            ) : (
                              <span className="text-slate-400 text-xs">—</span>
                            )}
                          </td>

                          {/* Instagram Followers */}
                          <td className="py-3 px-4 text-center border-b border-slate-100">
                            <span className="font-black text-slate-950 text-xs">
                              {formatNumber(
                                inf.instagramAccount?.followersCount ||
                                  inf.instagram?.followers ||
                                  0,
                              )}
                            </span>
                          </td>

                          {/* Instagram ER */}
                          <td className="py-3 px-4 text-center border-b border-slate-100">
                            {inf.instagram?.engagementRate ||
                            inf.instagramAccount?.engagementRate ? (
                              <span className="font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md text-xs inline-block">
                                {inf.instagram?.engagementRate ||
                                  inf.instagramAccount?.engagementRate}
                                %
                              </span>
                            ) : (
                              <span className="text-slate-400 text-xs">—</span>
                            )}
                          </td>

                          {/* Action: View Profile (Spans 2 Rows) */}
                          <td
                            rowSpan={2}
                            className="py-4 px-6 text-right align-middle bg-white border-b-2 border-slate-300"
                          >
                            <Link
                              to={`/brand/influencers/${infId}`}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 shadow-md shadow-red-600/20 hover:scale-105 active:scale-95 transition-all"
                            >
                              <span>View Profile</span>
                              <ArrowRightOutlined className="text-xs" />
                            </Link>
                          </td>
                        </tr>

                        {/* Row 2: YouTube */}
                        <tr className="hover:bg-rose-50/20 transition-colors border-b-2 border-slate-300">
                          {/* YouTube Platform & Handle */}
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <span className="w-7 h-7 rounded-lg bg-red-50 text-red-600 border border-red-100 flex items-center justify-center shrink-0 shadow-2xs">
                                <YoutubeOutlined className="text-sm" />
                              </span>
                              <div>
                                <span className="font-extrabold text-slate-900 text-xs block truncate max-w-[130px]">
                                  {inf.youtubeAccount?.handle ||
                                  inf.youtubeAccount?.title
                                    ? inf.youtubeAccount?.handle ||
                                      inf.youtubeAccount?.title
                                    : "Unlinked"}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* YouTube Avg Views */}
                          <td className="py-3 px-4 text-center">
                            {inf.youtubeAccount?.avgViews ? (
                              <span className="font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md text-xs">
                                {formatNumber(inf.youtubeAccount.avgViews)}
                              </span>
                            ) : (
                              <span className="text-slate-400 text-xs">—</span>
                            )}
                          </td>

                          {/* YouTube Avg Likes */}
                          <td className="py-3 px-4 text-center">
                            {inf.youtubeAccount?.avgLikes ? (
                              <span className="font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md text-xs">
                                {formatNumber(inf.youtubeAccount.avgLikes)}
                              </span>
                            ) : (
                              <span className="text-slate-400 text-xs">—</span>
                            )}
                          </td>

                          {/* YouTube Videos/Posts */}
                          <td className="py-3 px-4 text-center">
                            {inf.youtubeAccount?.videoCount ? (
                              <span className="text-slate-700 text-xs">
                                {formatNumber(inf.youtubeAccount.videoCount)}
                              </span>
                            ) : (
                              <span className="text-slate-400 text-xs">—</span>
                            )}
                          </td>

                          {/* YouTube Subscribers */}
                          <td className="py-3 px-4 text-center">
                            <span className="font-black text-slate-950 text-xs">
                              {formatNumber(
                                inf.youtubeAccount?.subscriberCount || 0,
                              )}
                            </span>
                          </td>

                          {/* YouTube ER */}
                          <td className="py-3 px-4 text-center">
                            {inf.youtubeAccount?.engagementRate ? (
                              <span className="font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md text-xs inline-block">
                                {inf.youtubeAccount.engagementRate}%
                              </span>
                            ) : (
                              <span className="text-slate-400 text-xs">—</span>
                            )}
                          </td>
                        </tr>
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DiscoverInfluencer;
