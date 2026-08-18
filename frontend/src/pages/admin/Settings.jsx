import React, { useState } from "react";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import useAuthStore from "@stores/authStore";
import { message } from "antd";
import {
  SettingOutlined,
  UserAddOutlined,
  KeyOutlined,
  LockOutlined,
  UserOutlined,
  MailOutlined,
  SafetyCertificateOutlined,
  CheckCircleFilled,
  SafetyCertificateFilled,
  InfoCircleOutlined,
  CheckOutlined,
} from "@ant-design/icons";

export default function AdminSettings() {
  const { user } = useAuthStore();

  // Active Tab: "new-admin" | "change-password"
  const [activeTab, setActiveTab] = useState("new-admin");

  // =========================================================================
  // STATE 1: ADD NEW ADMIN FORM
  // =========================================================================
  const [newAdminForm, setNewAdminForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [creatingAdmin, setCreatingAdmin] = useState(false);

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    const { name, email, password, confirmPassword } = newAdminForm;

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      message.error("Please fill in all required fields for the new admin");
      return;
    }

    if (password.length < 6) {
      message.error("Password must be at least 6 characters long");
      return;
    }

    if (password !== confirmPassword) {
      message.error("Passwords do not match");
      return;
    }

    setCreatingAdmin(true);
    const hideLoading = message.loading("Creating administrator account...", 0);

    try {
      const res = await axios.post(
        API_PATHS.AUTH.REGISTRATION,
        {
          name: name.trim(),
          email: email.trim(),
          password,
          role: "admin",
        },
        { withCredentials: true }
      );

      hideLoading();

      if (res.data?.success) {
        message.success(
          `Administrator "${name.trim()}" created successfully!`
        );
        setNewAdminForm({
          name: "",
          email: "",
          password: "",
          confirmPassword: "",
        });
      } else {
        message.error(res.data?.message || "Failed to create administrator");
      }
    } catch (err) {
      hideLoading();
      console.error("Create admin error:", err);
      message.error(
        err.response?.data?.message ||
          "Failed to create new administrator account. Email may already exist."
      );
    } finally {
      setCreatingAdmin(false);
    }
  };

  // =========================================================================
  // STATE 2: CHANGE PASSWORD FORM
  // =========================================================================
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [changingPassword, setChangingPassword] = useState(false);

  const handleChangePassword = async (e) => {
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

    setChangingPassword(true);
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
          "Failed to update password. Please check your current password."
      );
    } finally {
      setChangingPassword(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/70 p-4 sm:p-6 lg:p-8 space-y-6 selection:bg-rose-600 selection:text-white">
      {/* Top Banner Header with AOS Fade-Down & Brand Theme Gradient */}
      <div className="aos-fade-down flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/95 backdrop-blur-md p-6 rounded-2xl border border-slate-200/80 shadow-xs relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-80 h-full bg-gradient-to-l from-rose-50/70 via-red-50/30 to-transparent pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-red-600 via-rose-600 to-pink-600 flex items-center justify-center text-white shadow-md shadow-rose-500/25 transition-transform group-hover:scale-105">
              <SettingOutlined className="text-2xl" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 flex items-center gap-2.5">
                Admin Settings
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200/80 shadow-2xs">
                  Security Hub
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
                Add new administrators, manage account access credentials, and update password security.
              </p>
            </div>
          </div>
        </div>

        {/* Current Active User Tag */}
        <div className="relative z-10 flex items-center gap-3 bg-slate-50 border border-slate-200/80 px-4 py-2 rounded-xl">
          <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-700 font-black text-xs flex items-center justify-center">
            {(user?.name || "A").charAt(0).toUpperCase()}
          </div>
          <div className="text-left">
            <div className="text-xs font-bold text-slate-900 line-clamp-1">
              {user?.name || "Administrator"}
            </div>
            <div className="text-[10px] text-slate-400 font-medium">
              {user?.email || "admin@platform.com"}
            </div>
          </div>
        </div>
      </div>

      {/* Main Settings Navigation Tabs */}
      <div className="aos-fade-up aos-delay-100 flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-slate-200/80 shadow-2xs max-w-md">
        <button
          onClick={() => setActiveTab("new-admin")}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
            activeTab === "new-admin"
              ? "bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-sm"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
          }`}
        >
          <UserAddOutlined className="text-sm" />
          <span>Add New Admin</span>
        </button>

        <button
          onClick={() => setActiveTab("change-password")}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
            activeTab === "change-password"
              ? "bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-sm"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
          }`}
        >
          <KeyOutlined className="text-sm" />
          <span>Change Password</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: ADD NEW ADMINISTRATOR */}
      {/* ========================================================================= */}
      {activeTab === "new-admin" && (
        <div className="aos-fade-up aos-delay-200 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Form Card */}
          <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 sm:p-8 space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2 text-rose-600 font-bold text-xs uppercase tracking-wider">
                <SafetyCertificateOutlined />
                <span>Admin Access Provisioning</span>
              </div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight mt-1">
                Register New Platform Administrator
              </h2>
              <p className="text-xs text-slate-500 mt-1 font-medium">
                Create a new administrative account with full dashboard permissions to manage campaigns, brands, influencers, and payments.
              </p>
            </div>

            <form onSubmit={handleCreateAdmin} className="space-y-4">
              {/* Full Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <UserOutlined className="text-rose-500" />
                  <span>Admin Full Name</span>
                  <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newAdminForm.name}
                  onChange={(e) =>
                    setNewAdminForm({ ...newAdminForm, name: e.target.value })
                  }
                  placeholder="e.g. Sarah Jenkins"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:bg-white transition"
                />
              </div>

              {/* Email Address */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <MailOutlined className="text-rose-500" />
                  <span>Email Address (Login Username)</span>
                  <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={newAdminForm.email}
                  onChange={(e) =>
                    setNewAdminForm({ ...newAdminForm, email: e.target.value })
                  }
                  placeholder="e.g. sarah.admin@platform.com"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:bg-white transition"
                />
              </div>

              {/* Grid: Password & Confirm Password */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <LockOutlined className="text-rose-500" />
                    <span>Password</span>
                    <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={newAdminForm.password}
                    onChange={(e) =>
                      setNewAdminForm({
                        ...newAdminForm,
                        password: e.target.value,
                      })
                    }
                    placeholder="At least 6 characters"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:bg-white transition"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <LockOutlined className="text-rose-500" />
                    <span>Confirm Password</span>
                    <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={newAdminForm.confirmPassword}
                    onChange={(e) =>
                      setNewAdminForm({
                        ...newAdminForm,
                        confirmPassword: e.target.value,
                      })
                    }
                    placeholder="Repeat password"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:bg-white transition"
                  />
                </div>
              </div>

              {/* Role Indicator */}
              <div className="bg-rose-50/60 p-3.5 rounded-xl border border-rose-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <SafetyCertificateOutlined className="text-rose-600 text-base" />
                  <div>
                    <div className="text-xs font-bold text-rose-900">
                      Assigned Role: Administrator
                    </div>
                    <div className="text-[10px] text-rose-700">
                      Full access to brand, influencer, campaigns, and payments
                    </div>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-md bg-white text-rose-700 font-black text-[10px] border border-rose-200 shadow-2xs">
                  ADMIN
                </span>
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={creatingAdmin}
                  className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-95 disabled:opacity-60"
                >
                  <UserAddOutlined />
                  <span>
                    {creatingAdmin ? "Creating Administrator..." : "Create Administrator Account"}
                  </span>
                </button>
              </div>
            </form>
          </div>

          {/* Right Column: Info & Security Guidelines Card */}
          <div className="space-y-4">
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 space-y-4">
              <div className="flex items-center gap-2 text-slate-800 font-extrabold text-sm">
                <SafetyCertificateFilled className="text-emerald-500 text-base" />
                <span>Admin Privileges Overview</span>
              </div>
              <ul className="space-y-2.5 text-xs text-slate-600">
                <li className="flex items-start gap-2">
                  <CheckOutlined className="text-emerald-500 mt-0.5 shrink-0" />
                  <span>Full access to Brand and Influencer directories.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckOutlined className="text-emerald-500 mt-0.5 shrink-0" />
                  <span>Inspect campaign deliverables and task submissions.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckOutlined className="text-emerald-500 mt-0.5 shrink-0" />
                  <span>Manage financial transactions and escrow releases.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckOutlined className="text-emerald-500 mt-0.5 shrink-0" />
                  <span>Provision new administrative access credentials.</span>
                </li>
              </ul>
            </div>

            <div className="bg-amber-50/60 rounded-2xl border border-amber-200 p-4 space-y-1 text-xs text-amber-900">
              <div className="flex items-center gap-1.5 font-bold">
                <InfoCircleOutlined className="text-amber-700" />
                <span>Security Notice</span>
              </div>
              <p className="text-[11px] text-amber-800 leading-relaxed">
                Only provision admin access to authorized team members. Admin credentials permit full control over platform operations.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: CHANGE PASSWORD */}
      {/* ========================================================================= */}
      {activeTab === "change-password" && (
        <div className="aos-fade-up aos-delay-200 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Change Password Form */}
          <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 sm:p-8 space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2 text-rose-600 font-bold text-xs uppercase tracking-wider">
                <KeyOutlined />
                <span>Authentication Security</span>
              </div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight mt-1">
                Change Your Admin Password
              </h2>
              <p className="text-xs text-slate-500 mt-1 font-medium">
                Update your active administrator password to maintain secure access to your account.
              </p>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-4">
              {/* Current Password */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <LockOutlined className="text-slate-400" />
                  <span>Current Password</span>
                  <span className="text-rose-500">*</span>
                </label>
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
                  placeholder="Enter your current password"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:bg-white transition"
                />
              </div>

              {/* Grid: New Password & Confirm New Password */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <KeyOutlined className="text-rose-500" />
                    <span>New Password</span>
                    <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={passwordForm.newPassword}
                    onChange={(e) =>
                      setPasswordForm({
                        ...passwordForm,
                        newPassword: e.target.value,
                      })
                    }
                    placeholder="Minimum 6 characters"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:bg-white transition"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <KeyOutlined className="text-rose-500" />
                    <span>Confirm New Password</span>
                    <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={passwordForm.confirmPassword}
                    onChange={(e) =>
                      setPasswordForm({
                        ...passwordForm,
                        confirmPassword: e.target.value,
                      })
                    }
                    placeholder="Repeat new password"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:bg-white transition"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={changingPassword}
                  className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-95 disabled:opacity-60"
                >
                  <LockOutlined />
                  <span>
                    {changingPassword ? "Updating Password..." : "Update Admin Password"}
                  </span>
                </button>
              </div>
            </form>
          </div>

          {/* Right Column: Password Guidelines */}
          <div className="space-y-4">
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 space-y-4">
              <div className="flex items-center gap-2 text-slate-800 font-extrabold text-sm">
                <KeyOutlined className="text-rose-500 text-base" />
                <span>Password Requirements</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-600 font-medium">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                  <span>Minimum 6 characters long</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                  <span>Includes letters and numbers</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                  <span>Different from previous passwords</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
