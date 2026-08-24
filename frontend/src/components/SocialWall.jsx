import { useState, useMemo } from "react";
import PropTypes from "prop-types";
import {
  InstagramOutlined,
  YoutubeOutlined,
  LinkOutlined,
  PlayCircleOutlined,
  FolderOpenOutlined,
} from "@ant-design/icons";

/**
 * Parses any video / post URL and returns platform and splash details.
 */
const getEmbedInfo = (rawUrl, platformHint = "") => {
  if (!rawUrl || typeof rawUrl !== "string") return null;
  const url = rawUrl.trim();

  // 1. YouTube (Regular, Shorts, youtu.be, embed)
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/|v\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/i,
  );
  if (ytMatch && ytMatch[1]) {
    const videoId = ytMatch[1];
    const isShort = url.includes("/shorts/");
    return {
      type: "youtube",
      platform: "YouTube",
      videoId,
      thumbnailUrl: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
      aspectRatio: isShort ? "aspect-[9/16]" : "aspect-video",
      isShort,
      originalUrl: url.startsWith("http") ? url : `https://${url}`,
    };
  }

  // 2. Instagram (Posts, Reels, TV)
  const igMatch = url.match(
    /(?:instagram\.com|instagr\.am)\/(?:p|reel|reels|tv)\/([a-zA-Z0-9_-]+)/i,
  );
  if (igMatch && igMatch[1]) {
    const shortcode = igMatch[1];
    const isReel = url.includes("/reel/") || url.includes("/reels/");
    return {
      type: "instagram",
      platform: "Instagram",
      shortcode,
      aspectRatio: isReel ? "aspect-[9/16]" : "aspect-square",
      isReel,
      originalUrl: url.startsWith("http") ? url : `https://${url}`,
    };
  }

  // 3. Generic / Web Link Fallback
  let domain;
  try {
    const parsed = new URL(url.startsWith("http") ? url : `https://${url}`);
    domain = parsed.hostname.replace("www.", "");
  } catch {
    domain = platformHint || "Web Link";
  }

  return {
    type: "generic",
    platform: platformHint || "Web Link",
    domain: domain || platformHint || "Web Link",
    originalUrl: url.startsWith("http") ? url : `https://${url}`,
    aspectRatio: "aspect-video",
  };
};

/**
 * Helper to get platform styling and icon logo
 */
const getPlatformBadgeStyle = (platform = "") => {
  const p = (platform || "").toLowerCase();
  if (p.includes("youtube")) {
    return {
      label: "YouTube",
      icon: <YoutubeOutlined className="text-red-600 text-lg" />,
      themeColor: "from-red-600 to-rose-600",
    };
  }
  if (p.includes("instagram")) {
    return {
      label: "Instagram",
      icon: <InstagramOutlined className="text-pink-600 text-lg" />,
      themeColor: "from-pink-600 via-rose-500 to-amber-500",
    };
  }

  return {
    label: platform || "Web Link",
    icon: <LinkOutlined className="text-purple-600 text-lg" />,
    themeColor: "from-purple-700 to-indigo-800",
  };
};

/**
 * Individual Splashscreen Card Component
 * Header displays platform logo and clickable link.
 * Body displays clean splashscreen view without extra buttons or tags.
 */
const SocialEmbedCard = ({ item }) => {
  const embed = useMemo(
    () => getEmbedInfo(item.url || item.link, item.platform),
    [item.url, item.link, item.platform],
  );
  const badge = useMemo(
    () => getPlatformBadgeStyle(item.platform || embed?.platform),
    [item.platform, embed?.platform],
  );

  const [imgError, setImgError] = useState(false);

  if (!embed) return null;

  const rawThumbnail =
    item.thumbnail ||
    item.image ||
    item.coverImage ||
    item.thumbnailUrl ||
    embed.thumbnailUrl;
  const hasThumbnail = Boolean(rawThumbnail) && !imgError;

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-xl hover:border-slate-300 transition-all duration-300 overflow-hidden flex flex-col justify-between group h-full">
      {/* 1. Header Bar: Displays Platform Logo & Link */}
      <div className="p-3.5 px-4 flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/80">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="flex items-center shrink-0" title={badge.label}>
            {badge.icon}
          </span>

          {item.title && (
            <span
              className="text-xs font-bold text-slate-800 truncate"
              title={item.title}
            >
              {item.title}
            </span>
          )}
        </div>

        {/* Clickable Link */}
        <a
          href={embed.originalUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold text-slate-700 hover:text-slate-950 bg-white hover:bg-slate-100 border border-slate-200/90 hover:border-slate-300 shadow-2xs transition-all shrink-0 group/link"
          title="Open Deliverable Link"
        >
          <span className="hidden sm:inline text-[11px]">Link</span>
          <LinkOutlined className="text-xs text-slate-500 group-hover/link:text-slate-900 group-hover/link:translate-x-0.5 transition-transform" />
        </a>
      </div>

      {/* 2. Splashscreen Body: Displays splashscreen view only */}
      <a
        href={embed.originalUrl}
        target="_blank"
        rel="noreferrer"
        className="relative w-full h-60 sm:h-64 bg-slate-950 flex items-center justify-center overflow-hidden block group/splash cursor-pointer focus:outline-hidden"
        title="Open Deliverable"
      >
        {hasThumbnail ? (
          /* Thumbnail Splashscreen */
          <div className="relative w-full h-full overflow-hidden">
            <img
              src={rawThumbnail}
              alt={item.title || "Deliverable Content"}
              onError={() => setImgError(true)}
              className="w-full h-full object-cover group-hover/splash:scale-105 transition-transform duration-500 ease-out"
              loading="lazy"
            />
            {/* Center Play Overlay */}
            <div className="absolute inset-0 bg-black/20 group-hover/splash:bg-black/40 transition-colors flex items-center justify-center">
              <div className="w-13 h-13 rounded-2xl bg-white/25 hover:bg-white/35 backdrop-blur-md border border-white/30 text-white flex items-center justify-center text-2xl shadow-xl group-hover/splash:scale-110 group-hover/splash:bg-red-600 transition-all">
                <PlayCircleOutlined />
              </div>
            </div>
          </div>
        ) : embed.type === "instagram" ? (
          /* Instagram Branded Splashscreen */
          <div className="relative w-full h-full bg-gradient-to-tr from-[#833ab4] via-[#fd1d1d] to-[#fcb045] p-6 flex flex-col items-center justify-center text-white overflow-hidden text-center space-y-3">
            <div className="absolute -right-8 -bottom-8 w-44 h-44 rounded-full bg-white/10 blur-xl pointer-events-none" />
            <div className="absolute -left-8 -top-8 w-44 h-44 rounded-full bg-pink-900/20 blur-xl pointer-events-none" />

            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-3xl shadow-xl group-hover/splash:scale-110 transition-transform">
              <InstagramOutlined className="text-white" />
            </div>
            {item.title && (
              <p className="font-extrabold text-xs sm:text-sm text-white/95 tracking-wide max-w-[220px] line-clamp-2">
                {item.title}
              </p>
            )}
          </div>
        ) : (
          /* Generic Web Link Branded Splashscreen */
          <div
            className={`relative w-full h-full bg-gradient-to-br ${badge.themeColor} p-6 flex flex-col items-center justify-center text-white overflow-hidden text-center space-y-3`}
          >
            <div className="absolute -right-10 -bottom-10 w-48 h-48 rounded-full bg-white/10 blur-xl pointer-events-none" />

            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-2xl shadow-xl group-hover/splash:scale-110 transition-transform">
              {badge.icon}
            </div>
            {item.title && (
              <h4 className="font-extrabold text-xs sm:text-sm text-white line-clamp-2 max-w-[220px]">
                {item.title}
              </h4>
            )}
          </div>
        )}
      </a>
    </div>
  );
};

SocialEmbedCard.propTypes = {
  item: PropTypes.shape({
    title: PropTypes.string,
    platform: PropTypes.string,
    url: PropTypes.string,
    link: PropTypes.string,
    description: PropTypes.string,
    thumbnail: PropTypes.string,
    image: PropTypes.string,
    coverImage: PropTypes.string,
    thumbnailUrl: PropTypes.string,
  }).isRequired,
};

/**
 * Main SocialWall Container Component
 * Renders deliverable feeds with clean header (platform logo + link) & splashscreen body.
 */
const SocialWall = ({ items = [], showControls = true }) => {
  const [selectedPlatform, setSelectedPlatform] = useState("All");

  // Available Filter Platforms with Counts
  const platformCounts = useMemo(() => {
    const counts = { All: items.length };
    items.forEach((item) => {
      const p =
        item.platform ||
        getEmbedInfo(item.url || item.link)?.platform ||
        "Other";
      counts[p] = (counts[p] || 0) + 1;
    });
    return counts;
  }, [items]);

  const platforms = useMemo(
    () => Object.keys(platformCounts),
    [platformCounts],
  );

  // Filtered Items
  const filteredItems = useMemo(() => {
    if (selectedPlatform === "All") return items;
    return items.filter((item) => {
      const p =
        item.platform ||
        getEmbedInfo(item.url || item.link)?.platform ||
        "Other";
      return p.toLowerCase() === selectedPlatform.toLowerCase();
    });
  }, [items, selectedPlatform]);

  if (!items || items.length === 0) {
    return (
      <div className="p-8 sm:p-12 text-center bg-slate-50/70 rounded-2xl border border-dashed border-slate-300 space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto text-xl">
          <FolderOpenOutlined />
        </div>
        <h4 className="text-sm font-bold text-slate-800">
          No deliverables on Social Wall yet
        </h4>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          No external deliverable links are currently connected to this Social
          Wall feed.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Platform Filter Tabs (only if multiple platforms exist) */}
      {showControls && platforms.length > 2 && (
        <div className="flex items-center justify-end">
          <div className="p-1 rounded-xl bg-slate-100 inline-flex items-center gap-1 flex-wrap">
            {platforms.map((plat) => (
              <button
                key={plat}
                type="button"
                onClick={() => setSelectedPlatform(plat)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  selectedPlatform === plat
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <span>{plat}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-extrabold ${
                    selectedPlatform === plat
                      ? "bg-slate-900 text-white"
                      : "bg-slate-200/80 text-slate-600"
                  }`}
                >
                  {platformCounts[plat]}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Social Wall Cards: Horizontal Scroll if > 3 items, else Grid */}
      {filteredItems.length > 3 ? (
        <div className="flex gap-4 overflow-x-auto pb-3 pt-1 scroll-smooth snap-x snap-mandatory">
          {filteredItems.map((item, idx) => (
            <div
              key={idx}
              className="w-[280px] sm:w-[320px] shrink-0 snap-start"
            >
              <SocialEmbedCard item={item} />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map((item, idx) => (
            <SocialEmbedCard key={idx} item={item} />
          ))}
        </div>
      )}
    </div>
  );
};

SocialWall.propTypes = {
  items: PropTypes.arrayOf(
    PropTypes.shape({
      title: PropTypes.string,
      platform: PropTypes.string,
      url: PropTypes.string,
      link: PropTypes.string,
      description: PropTypes.string,
      thumbnail: PropTypes.string,
      image: PropTypes.string,
      coverImage: PropTypes.string,
      thumbnailUrl: PropTypes.string,
    }),
  ),
  title: PropTypes.string,
  subtitle: PropTypes.string,
  showControls: PropTypes.bool,
};

export { SocialEmbedCard, getEmbedInfo, getPlatformBadgeStyle };
export default SocialWall;
