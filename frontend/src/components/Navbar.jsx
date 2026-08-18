import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import useAuthStore from "@stores/authStore";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import { InfoCircleOutlined, CloseOutlined } from "@ant-design/icons";

const Navbar = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [showDevNotice, setShowDevNotice] = useState(false);

  useEffect(() => {
    // Check if user just logged in and needs the manual-close development notice
    const hasNotice = sessionStorage.getItem("show_dev_notice");
    if (hasNotice === "true") {
      setShowDevNotice(true);
    }
  }, []);

  const handleDismissNotice = () => {
    sessionStorage.removeItem("show_dev_notice");
    setShowDevNotice(false);
  };

  const handleLogout = async () => {
    try {
      await axios.post(API_PATHS.AUTH.LOGOUT, {}, { withCredentials: true });
    } catch (e) {
      console.error("Backend logout error:", e);
    } finally {
      logout();
      navigate("/login");
    }
  };

  const getProfilePath = () => {
    if (user?.role === "influencer") return "/influencer/profile";
    if (user?.role === "brand") return "/brand/profile";
    return null;
  };

  const profilePath = getProfilePath();

  const isAdmin = user?.role === "admin";
  const isBrand = user?.role === "brand";
  const isInfluencer = user?.role === "influencer";

  return (
    <>
      <header className="h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-6 flex items-center justify-between shrink-0 z-20">
        {/* Left side brand or status indicators */}
        <div className="flex items-center gap-3">
          {isAdmin && (
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200/70 shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                Admin Portal
              </span>
              <span className="text-xs text-slate-400 font-medium hidden sm:inline">
                Superuser Control Center
              </span>
            </div>
          )}
          {isBrand && (
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200/70 shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-blue-500" />
                Brand Workspace
              </span>
            </div>
          )}
          {isInfluencer && (
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200/70 shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                Creator Studio
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-4">
          {/* Username Profile */}
          {profilePath ? (
            <button
              onClick={() => navigate(profilePath)}
              className="text-sm font-semibold text-slate-700 hover:text-rose-600 flex items-center gap-2 cursor-pointer transition-colors"
            >
              <div
                className={`w-8 h-8 rounded-full text-white font-bold text-xs flex items-center justify-center shadow-xs ${
                  isAdmin
                    ? "bg-gradient-to-tr from-red-600 via-rose-600 to-pink-600 ring-2 ring-rose-200"
                    : isBrand
                      ? "bg-gradient-to-tr from-blue-600 to-indigo-600 ring-2 ring-blue-200"
                      : "bg-gradient-to-tr from-rose-500 to-pink-600 ring-2 ring-rose-200"
                }`}
              >
                {(user?.name || "U").substring(0, 1).toUpperCase()}
              </div>
              <span className="hidden md:inline font-bold text-slate-800">
                {user?.name || "User"}
              </span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-red-600 via-rose-600 to-pink-600 text-white font-bold text-xs flex items-center justify-center ring-2 ring-rose-200 shadow-xs">
                {(user?.name || "A").substring(0, 1).toUpperCase()}
              </div>
              <span className="text-sm font-bold text-slate-800">
                {user?.name || "Administrator"}
              </span>
            </div>
          )}

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors border border-slate-200 hover:border-rose-200 cursor-pointer shadow-2xs"
            title="Sign out of platform"
          >
            <svg
              className="w-4 h-4 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
              />
            </svg>
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      {/* Centered Development Notice Toast Modal with Manual Close */}
      {showDevNotice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in zoom-in-95">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 relative overflow-hidden space-y-4">
            {/* Top decorative accent */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-red-600 via-rose-600 to-pink-600" />

            {/* Header with Icon and Top-Right Close Button */}
            <div className="flex items-start justify-between pt-1">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center text-xl shrink-0 border border-amber-200">
                  <InfoCircleOutlined />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 tracking-tight">
                    Platform Notice
                  </h3>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600">
                    Feature Development in Progress
                  </span>
                </div>
              </div>
            </div>

            {/* Content text as requested by user */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 text-xs text-slate-700 font-medium leading-relaxed">
              <ul className="list-disc px-4">
                <li>
                  The platform is currently developing another feature in
                  parallel.
                </li>
                <li>
                  Any changes made during this development should not affect the
                  existing or actual data.
                </li>
                <li>
                  Please ensure that all testing and updates are isolated from
                  production data.
                </li>
                <li>
                  The data currently available in the platform is not real time
                  data.
                </li>
                <li>
                  Treat the current data only as sample data for development and
                  testing purposes.
                </li>
                <li className="font-bold">
                  Currently, the API is not connected. Once the API is connect
                  after real-time data will be available.
                </li>
              </ul>
            </div>

            {/* Manual Close Action Button */}
            <div className="flex justify-end pt-1">
              <button
                onClick={handleDismissNotice}
                className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white rounded-xl text-xs font-bold transition cursor-pointer shadow-sm active:scale-95 text-center"
              >
                I Understand
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
