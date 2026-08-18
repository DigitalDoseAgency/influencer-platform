import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import useAuthStore from "@stores/authStore";
import axios from "axios";
import { API_PATHS } from "@utils/config";
import { Input, Alert, Tooltip, message } from "antd";
import {
  MailOutlined,
  LockOutlined,
  ArrowRightOutlined,
  SafetyCertificateOutlined,
  CheckCircleFilled,
  UserOutlined,
  ThunderboltFilled,
  EyeInvisibleOutlined,
  EyeTwoTone,
} from "@ant-design/icons";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { login, isAuthenticated, role: authRole } = useAuthStore();

  // If already logged in, redirect to dashboard
  useEffect(() => {
    if (isAuthenticated && authRole) {
      if (authRole === "brand") navigate("/brand", { replace: true });
      else if (authRole === "influencer")
        navigate("/influencer", { replace: true });
      else if (authRole === "admin") navigate("/admin", { replace: true });
    }
  }, [isAuthenticated, authRole, navigate]);

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please fill in both your email address and password.");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        API_PATHS.AUTH.LOGIN,
        {
          email: email.trim(),
          password,
        },
        {
          withCredentials: true,
        },
      );

      if (response.data?.success && response.data?.data) {
        const { user, role } = response.data.data;
        login(user, role);
        sessionStorage.setItem("show_dev_notice", "true");
        message.success(`Welcome back, ${user?.name || "User"}!`);

        if (role === "brand") {
          navigate("/brand", { replace: true });
        } else if (role === "influencer") {
          navigate("/influencer", { replace: true });
        } else if (role === "admin") {
          navigate("/admin", { replace: true });
        } else {
          navigate("/", { replace: true });
        }
      } else {
        setError(
          response.data?.message ||
            "Authentication failed. Please verify your credentials.",
        );
      }
    } catch (err) {
      const errorMsg =
        err.response?.data?.message ||
        "Invalid email or password. Please check your credentials and try again.";
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50/60 px-4 py-8 sm:py-12 text-slate-900 selection:bg-rose-500 selection:text-white relative overflow-hidden font-sans">
      {/* Dynamic Ambient Background Elements */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        {/* Top-Center Rose Aura */}
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[650px] h-[550px] bg-gradient-to-b from-rose-200/40 via-red-100/30 to-transparent rounded-full blur-[130px] animate-pulse-glow" />
        {/* Bottom Right Subtle Coral Glow */}
        <div className="absolute -bottom-20 -right-20 w-[450px] h-[450px] bg-gradient-to-tl from-red-100/40 to-transparent rounded-full blur-[110px]" />
        {/* Bottom Left Slate Tint */}
        <div className="absolute top-1/2 -left-28 w-[400px] h-[400px] bg-slate-200/30 rounded-full blur-[120px]" />
        {/* Subtle Geometric Grid */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f01a_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f01a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-40" />
      </div>

      {/* Main Container */}
      <div className="w-full max-w-md animate-scale-in">
        {/* Back to Home Button */}
        <div className="mb-4 flex items-center justify-between px-1">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-rose-600 transition-colors group"
          >
            <span className="text-sm transition-transform duration-200 group-hover:-translate-x-1">
              ←
            </span>
            <span>Back to Home</span>
          </Link>
          <span className="text-[11px] font-medium text-slate-400">
            Secure Portal
          </span>
        </div>

        {/* Premium Glass Card */}
        <div className="bg-white/95 backdrop-blur-xl border border-slate-200/80 rounded-2xl p-7 sm:p-9 shadow-xl shadow-slate-900/[0.04] ring-1 ring-slate-900/[0.02] relative">
          {/* Top Decorative Subtle Line */}
          <div className="absolute top-0 left-8 right-8 h-[2px] bg-gradient-to-r from-transparent via-rose-500/60 to-transparent" />

          {/* Header & Brand Icon */}
          <div className="text-center mb-7">
            <div className="inline-flex relative mb-4 group cursor-pointer">
              <div className="w-13 h-13 rounded-2xl bg-gradient-to-tr from-red-600 via-rose-600 to-rose-500 text-white font-black text-xl flex items-center justify-center shadow-lg shadow-rose-500/25 ring-4 ring-rose-50 group-hover:scale-105 transition-all duration-300">
                MD
              </div>
              <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center text-[10px] text-white shadow-xs">
                <CheckCircleFilled />
              </div>
            </div>

            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Welcome back
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-xs mx-auto">
              Sign in to manage campaigns, collaborations, and creator payouts
            </p>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="mb-5 animate-shake">
              <Alert
                message={error}
                type="error"
                showIcon
                closable
                onClose={() => setError("")}
                className="text-xs rounded-xl border-rose-200 bg-rose-50/80 text-rose-800"
              />
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                Email Address
              </label>
              <Input
                size="large"
                type="email"
                required
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                prefix={
                  <MailOutlined className="text-slate-400 text-sm mr-1.5" />
                }
                className="rounded-xl border-slate-200 hover:border-rose-400 focus:border-rose-500 py-2.5 px-3.5 text-sm bg-slate-50/50 focus:bg-white transition-all shadow-2xs"
                allowClear
              />
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-slate-700">
                  Password
                </label>
                <Tooltip title="Contact admin or platform support to reset password">
                  <span className="text-xs font-medium text-rose-600 hover:text-rose-700 cursor-pointer transition-colors">
                    Forgot password?
                  </span>
                </Tooltip>
              </div>
              <Input.Password
                size="large"
                required
                placeholder="Enter your secure password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                prefix={
                  <LockOutlined className="text-slate-400 text-sm mr-1.5" />
                }
                iconRender={(visible) =>
                  visible ? (
                    <EyeTwoTone
                      twoToneColor="#e11d48"
                      className="text-sm cursor-pointer"
                    />
                  ) : (
                    <EyeInvisibleOutlined className="text-slate-400 text-sm cursor-pointer" />
                  )
                }
                className="rounded-xl border-slate-200 hover:border-rose-400 focus:border-rose-500 py-2.5 px-3.5 text-sm bg-slate-50/50 focus:bg-white transition-all shadow-2xs"
              />
            </div>

            {/* Remember Me & Role Badge */}
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded text-rose-600 focus:ring-rose-500 border-slate-300 accent-rose-600 cursor-pointer"
                />
                <span className="text-xs font-medium text-slate-600">
                  Remember this device
                </span>
              </label>

              <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200/60">
                All Roles
              </span>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-3 py-3 px-4 bg-gradient-to-r from-red-600 via-rose-600 to-rose-500 hover:from-red-700 hover:via-rose-700 hover:to-rose-600 active:scale-[0.99] disabled:opacity-60 text-white text-sm font-bold rounded-xl transition-all duration-200 cursor-pointer shadow-md shadow-rose-600/25 hover:shadow-lg hover:shadow-rose-600/35 flex items-center justify-center gap-2 outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <svg
                    className="animate-spin h-4 w-4 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v8H4z"
                    />
                  </svg>
                  <span>Authenticating...</span>
                </div>
              ) : (
                <>
                  <span>Sign In to Dashboard</span>
                  <ArrowRightOutlined className="text-xs transition-transform duration-200 group-hover:translate-x-1" />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200/70" />
            </div>
            <div className="relative flex justify-center text-[11px] uppercase">
              <span className="bg-white px-2.5 text-slate-400 font-semibold tracking-wider">
                Supported Portals
              </span>
            </div>
          </div>

          {/* Quick Role Badges */}
          <div className="grid grid-cols-3 gap-2">
            <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-rose-50/60 border border-rose-100 text-center">
              <span className="text-[11px] font-bold text-rose-700">
                Influencer
              </span>
              <span className="text-[9px] text-rose-500 font-medium">
                Creators
              </span>
            </div>
            <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-blue-50/60 border border-blue-100 text-center">
              <span className="text-[11px] font-bold text-blue-700">Brand</span>
              <span className="text-[9px] text-blue-500 font-medium">
                Partners
              </span>
            </div>
            <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-purple-50/60 border border-purple-100 text-center">
              <span className="text-[11px] font-bold text-purple-700">
                Admin
              </span>
              <span className="text-[9px] text-purple-500 font-medium">
                Managers
              </span>
            </div>
          </div>

          {/* Footer Register Link */}
          <div className="mt-6 pt-5 border-t border-slate-100 text-center text-xs text-slate-500">
            Don't have an account yet?{" "}
            <Link
              to="/register"
              className="font-bold text-rose-600 hover:text-rose-700 hover:underline transition-colors ml-1"
            >
              Create an account
            </Link>
          </div>
        </div>

        {/* Security & Trust Footer Bar */}
        <div className="mt-5 flex items-center justify-center gap-4 text-[11px] text-slate-400">
          <div className="flex items-center gap-1">
            <SafetyCertificateOutlined className="text-emerald-500 text-xs" />
            <span>256-Bit SSL Encryption</span>
          </div>
          <span>•</span>
          <div className="flex items-center gap-1">
            <ThunderboltFilled className="text-amber-500 text-xs" />
            <span>Fast OAuth Gateway</span>
          </div>
        </div>
      </div>
    </div>
  );
}
