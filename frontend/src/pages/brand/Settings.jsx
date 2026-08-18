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

export default function BrandSettings() {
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

  const displayName = user?.name || "Brand Partner";
  const displayEmail = user?.email || "contact@brand.com";

  return (
    <div className="min-h-screen bg-slate-50/70 pb-24 font-sans text-slate-900 selection:bg-red-500 selection:text-white">
      <div className="w-full px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Page Top Header Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
              <span>Brand Settings</span>
              <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200/70">
                Security & Account
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Manage your password credentials, active sessions, and account controls.
            </p>
          </div>

          <Link
            to="/brand/profile"
            className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl shadow-2xs transition-all flex items-center gap-2 self-start sm:self-auto cursor-pointer"
          >
            <IdcardOutlined className="text-red-500" />
            <span>Manage Brand Profile</span>
          </Link>
        </div>

        {/* Navigation Tabs (Sleek Segmented Pill Switcher) */}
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

        {/* Main Settings Card */}
        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs">
          {/* TAB 1: PASSWORD & SECURITY */}
          {activeTab === "security" && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                  <LockOutlined className="text-red-500" />
                  <span>Change Account Password</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5 font-normal">
                  Ensure your account is using a long, random password to stay secure.
                </p>
              </div>

              <form onSubmit={handlePasswordSubmit} className="space-y-5">
                {/* Current Password */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Current Password <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <KeyOutlined />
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
                      className="w-full pl-9 pr-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 shadow-2xs transition-all"
                      placeholder="Enter your current password"
                    />
                  </div>
                </div>

                {/* New Password & Confirm Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* New Password */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                      New Password <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <LockOutlined />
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
                        className="w-full pl-9 pr-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 shadow-2xs transition-all"
                        placeholder="Minimum 6 characters"
                      />
                    </div>
                  </div>

                  {/* Confirm New Password */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                      Confirm New Password <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <LockOutlined />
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
                        className="w-full pl-9 pr-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 shadow-2xs transition-all"
                        placeholder="Re-type new password"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={savingPassword}
                    className="px-6 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-xs rounded-xl shadow-md shadow-red-600/20 hover:shadow-red-600/30 transition-all cursor-pointer disabled:opacity-50 flex items-center gap-2"
                  >
                    <LockOutlined />
                    <span>
                      {savingPassword ? "Updating Password..." : "Update Password"}
                    </span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 2: ACCOUNT STATUS & CONTROLS */}
          {activeTab === "status" && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                  <SettingOutlined className="text-red-500" />
                  <span>Account Controls & Session</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5 font-normal">
                  Manage your active brand session, authentication state, and account deactivation.
                </p>
              </div>

              <div className="space-y-4">
                {/* Account Overview Box */}
                <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white font-black text-sm flex items-center justify-center shadow-2xs shrink-0">
                        {displayName.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <span className="text-sm font-black text-slate-900 block">
                          {displayName}
                        </span>
                        <span className="text-xs text-slate-500">{displayEmail}</span>
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200/60 self-start sm:self-auto">
                      <CheckCircleFilled className="text-emerald-500 text-xs" />
                      <span>Active Verified Partner</span>
                    </span>
                  </div>
                </div>

                {/* Sign Out */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-slate-50 border border-slate-200/70">
                  <div>
                    <div className="text-xs sm:text-sm font-bold text-slate-900">
                      Sign Out of Platform
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Safely terminate your active brand session on this device
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="px-4 py-2.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-2xs self-start sm:self-auto"
                  >
                    <LogoutOutlined />
                    <span>Sign Out</span>
                  </button>
                </div>

                {/* Danger Zone */}
                <div className="p-5 rounded-2xl bg-rose-50/60 border border-rose-200 space-y-3">
                  <div className="text-xs sm:text-sm font-extrabold text-rose-900 flex items-center gap-1.5">
                    <WarningOutlined />
                    <span>Danger Zone</span>
                  </div>
                  <p className="text-xs text-rose-700 leading-relaxed font-medium">
                    Deactivating your brand account will pause all active marketing campaigns, archive past collaboration records, and hide your profile from creators.
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      message.info(
                        "Please contact support at support@madose.io to permanently delete data."
                      )
                    }
                    className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-2xs transition-all cursor-pointer"
                  >
                    Deactivate Brand Account
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
