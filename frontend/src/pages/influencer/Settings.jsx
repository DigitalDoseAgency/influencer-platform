import React, { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router";
import { API_PATHS } from "@utils/config";
import useAuthStore from "@stores/authStore";
import { message } from "antd";
import {
  LockOutlined,
  SettingOutlined,
  CheckCircleFilled,
  LogoutOutlined,
  WarningOutlined,
  IdcardOutlined,
  KeyOutlined,
  SafetyCertificateOutlined,
  UserOutlined,
  MailOutlined,
} from "@ant-design/icons";

export default function InfluencerSettings() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  // Active Settings Tab: "security" | "status"
  const [activeTab, setActiveTab] = useState("security");

  // Security & Password State
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [savingPassword, setSavingPassword] = useState(false);

  // Vacation / Pause Mode
  const [pauseMode, setPauseMode] = useState(false);

  // Handle Password Update Submit
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    const { currentPassword, newPassword, confirmPassword } = passwordForm;

    if (!currentPassword || !newPassword || !confirmPassword) {
      message.error("Please fill in all password fields");
      return;
    }

    if (newPassword.length < 6) {
      message.error("New password must be at least 6 characters long");
      return;
    }

    if (newPassword !== confirmPassword) {
      message.error("New passwords do not match");
      return;
    }

    setSavingPassword(true);
    const hideLoading = message.loading("Updating password...", 0);

    try {
      const res = await axios.put(
        API_PATHS.AUTH.CHANGE_PASSWORD,
        { currentPassword, newPassword },
        { withCredentials: true }
      );

      hideLoading();

      if (res.data?.success) {
        message.success("Password updated successfully!");
        setPasswordForm({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      } else {
        message.error(res.data?.message || "Failed to update password");
      }
    } catch (err) {
      hideLoading();
      console.error("Change password error:", err);
      message.error(
        err.response?.data?.message ||
          "Failed to update password. Check your current password."
      );
    } finally {
      setSavingPassword(false);
    }
  };

  // Handle Sign Out
  const handleLogout = async () => {
    try {
      await axios.post(API_PATHS.AUTH.LOGOUT, {}, { withCredentials: true });
    } catch (e) {
      console.warn("Logout notice:", e);
    }
    logout();
    message.success("Logged out successfully");
    navigate("/login");
  };

  const displayName = user?.name || "Content Creator";
  const displayEmail = user?.email || "creator@platform.com";

  return (
    <div className="min-h-screen bg-slate-50/70 pb-24 font-sans text-slate-900 selection:bg-red-500 selection:text-white">
      <div className="w-full px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Page Top Header Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
              <span>Settings</span>
              <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200/70">
                Influencer Account
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Manage your password credentials, creator discovery status, and account controls.
            </p>
          </div>

          <Link
            to="/influencer/profile"
            className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl shadow-2xs transition-all flex items-center gap-2 self-start sm:self-auto cursor-pointer"
          >
            <IdcardOutlined className="text-red-500" />
            <span>Manage Creator Profile</span>
          </Link>
        </div>

        {/* Navigation Tabs (Sleek Horizontal Segmented Pill Switcher) */}
        <div className="flex items-center justify-start">
          <div className="bg-slate-100/90 p-1.5 rounded-2xl inline-flex items-center gap-1.5 border border-slate-200/80 shadow-2xs">
            <button
              type="button"
              onClick={() => setActiveTab("security")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all duration-200 cursor-pointer ${
                activeTab === "security"
                  ? "bg-white text-slate-950 shadow-sm shadow-slate-200/80 font-extrabold"
                  : "text-slate-500 hover:text-slate-900 hover:bg-slate-200/50"
              }`}
            >
              <LockOutlined
                className={activeTab === "security" ? "text-red-600" : "text-slate-400"}
              />
              <span>Password & Security</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("status")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all duration-200 cursor-pointer ${
                activeTab === "status"
                  ? "bg-white text-slate-950 shadow-sm shadow-slate-200/80 font-extrabold"
                  : "text-slate-500 hover:text-slate-900 hover:bg-slate-200/50"
              }`}
            >
              <SettingOutlined
                className={activeTab === "status" ? "text-red-600" : "text-slate-400"}
              />
              <span>Account Status & Controls</span>
            </button>
          </div>
        </div>

        {/* TAB 1: PASSWORD & SECURITY */}
        {activeTab === "security" && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Top Identity Card */}
            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 shadow-xs relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-slate-900 to-slate-800 text-white font-black text-lg flex items-center justify-center shadow-md border-2 border-slate-200 shrink-0">
                  {displayName.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-extrabold text-base sm:text-lg text-slate-900">
                      {displayName}
                    </h3>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200/60">
                      <CheckCircleFilled className="text-emerald-500" />
                      Verified Creator
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
                    <MailOutlined className="text-slate-400" />
                    <span>{displayEmail}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold border border-slate-200">
                  Role: Influencer / Creator
                </span>
              </div>
            </div>

            {/* Change Password Form Container */}
            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-lg font-black text-slate-950 tracking-tight flex items-center gap-2">
                  <KeyOutlined className="text-red-500" />
                  <span>Update Account Password</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Ensure your creator account uses a strong, unique password with at least 6 characters.
                </p>
              </div>

              <form onSubmit={handlePasswordSubmit} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Current Password */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                      Current Password *
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 text-sm">
                        <LockOutlined />
                      </span>
                      <input
                        type="password"
                        required
                        value={passwordForm.currentPassword}
                        onChange={(e) =>
                          setPasswordForm({
                            ...passwordForm,
                            currentPassword: e.target.value,
                          })
                        }
                        className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all shadow-2xs"
                        placeholder="Enter current password"
                      />
                    </div>
                  </div>

                  {/* New Password */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                      New Password *
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 text-sm">
                        <KeyOutlined />
                      </span>
                      <input
                        type="password"
                        required
                        value={passwordForm.newPassword}
                        onChange={(e) =>
                          setPasswordForm({
                            ...passwordForm,
                            newPassword: e.target.value,
                          })
                        }
                        className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all shadow-2xs"
                        placeholder="Minimum 6 characters"
                      />
                    </div>
                  </div>

                  {/* Confirm New Password */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                      Confirm New Password *
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 text-sm">
                        <KeyOutlined />
                      </span>
                      <input
                        type="password"
                        required
                        value={passwordForm.confirmPassword}
                        onChange={(e) =>
                          setPasswordForm({
                            ...passwordForm,
                            confirmPassword: e.target.value,
                          })
                        }
                        className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all shadow-2xs"
                        placeholder="Re-type new password"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                  <span className="text-[11px] text-slate-400">
                    Your password will be updated across all active devices.
                  </span>
                  <button
                    type="submit"
                    disabled={savingPassword}
                    className="px-6 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-xs rounded-xl shadow-md shadow-red-600/20 hover:shadow-red-600/30 transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                  >
                    <SafetyCertificateOutlined />
                    <span>{savingPassword ? "Updating Password..." : "Update Password"}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* TAB 2: ACCOUNT STATUS & CONTROLS */}
        {activeTab === "status" && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Account Controls Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Vacation / Pause Mode Card */}
              <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 shadow-xs space-y-4 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black uppercase tracking-wider text-slate-400">
                      Discovery Visibility
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        pauseMode
                          ? "bg-amber-50 text-amber-700 border-amber-200"
                          : "bg-emerald-50 text-emerald-700 border-emerald-200"
                      }`}
                    >
                      {pauseMode ? "⏸ Profile Paused" : "● Live in Discovery"}
                    </span>
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    Vacation / Pause Mode
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Temporarily hide your creator profile from new brand discovery searches without losing your portfolio, reviews, or active contracts.
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">
                    {pauseMode ? "Profile Hidden" : "Profile Active"}
                  </span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pauseMode}
                      onChange={(e) => {
                        setPauseMode(e.target.checked);
                        message.info(
                          e.target.checked
                            ? "Vacation mode enabled: profile paused from brand search"
                            : "Vacation mode disabled: profile is live for brand search"
                        );
                      }}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                  </label>
                </div>
              </div>

              {/* Active Session & Sign Out Card */}
              <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 shadow-xs space-y-4 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black uppercase tracking-wider text-slate-400">
                      Current Session
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[10px] font-bold border border-blue-200">
                      Active Device
                    </span>
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    Sign Out of Platform
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Securely sign out of your creator session on this device. You can log back in anytime with your credentials.
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-400">Logged in as {displayEmail}</span>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
                  >
                    <LogoutOutlined />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Account Status / Danger Zone Banner */}
            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
              <div className="flex items-center gap-2.5 text-rose-600">
                <WarningOutlined className="text-lg" />
                <h3 className="text-base font-extrabold text-slate-900">
                  Account Deactivation & Data Policy
                </h3>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Deactivating or closing your creator account will archive all past campaign submissions, active deliverables, wallet payouts, and messages. To request permanent deletion of your creator profile and personal data according to platform compliance guidelines, please contact support.
              </p>
              <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    message.info(
                      "To delete or permanently close your creator account, please email support@madose.io"
                    )
                  }
                  className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold rounded-xl border border-rose-200 transition-all cursor-pointer self-start"
                >
                  Request Creator Account Deletion
                </button>
                <Link
                  to="/privacy-policy"
                  className="text-xs font-bold text-slate-500 hover:text-slate-900 underline"
                >
                  Review Platform Privacy Policy ↗
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
