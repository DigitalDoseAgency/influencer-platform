import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { API_PATHS } from "@utils/config";
import axios from "axios";

export default function Register() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Tab: 'influencer' or 'brand'
  const [role, setRole] = useState("influencer");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [toast, setToast] = useState("");

  // Check URL parameters for errors
  useEffect(() => {
    const urlError = searchParams.get("error");
    if (urlError) {
      setError(urlError);
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        name: name.trim(),
        email: email.trim(),
        password,
        role,
      };

      const res = await axios.post(API_PATHS.AUTH.REGISTRATION, { payload });

      if (res.data?.success || res.status === 200 || res.status === 201) {
        setToast("Register successfully!");
        setSuccess("Register successfully! Redirecting to login...");
        setTimeout(() => {
          navigate("/login");
        }, 1500);
      }
    } catch (err) {
      const errorMsg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Registration failed. Please try again.";
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-red-50/30 px-4 py-4 text-slate-900 selection:bg-red-500 selection:text-white relative overflow-hidden">
      {/* Floating Success Toast Notification */}
      {toast && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-5 py-3.5 bg-emerald-600 text-white rounded-2xl shadow-2xl shadow-emerald-600/40 border border-emerald-400/30 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="w-7 h-7 rounded-xl bg-white/20 flex items-center justify-center text-white font-bold text-base">
            ✓
          </div>
          <div className="text-sm font-bold tracking-wide">
            {toast}
          </div>
        </div>
      )}

      {/* Ambient background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[520px] h-[520px] bg-red-100/50 rounded-full blur-[120px]" />
        <div className="absolute -bottom-32 right-10 w-[420px] h-[420px] bg-rose-100/40 rounded-full blur-[100px]" />
      </div>

      <div className="w-full max-w-[440px] bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-3xl p-6 sm:p-7 shadow-2xl shadow-slate-200/60 relative z-10">
        {/* Header */}
        <div className="text-center mb-4">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-tr from-red-600 to-rose-500 text-white font-black text-xl mb-2 shadow-lg shadow-red-500/25 ring-4 ring-red-50">
            DD
          </div>
          <h1 className="text-2xl font-black text-slate-950 tracking-tight">
            Create Account
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-0.5">
            {role === "influencer"
              ? "Join as Creator to showcase & collaborate"
              : "Join as Brand to hire creators & launch campaigns"}
          </p>
        </div>

        {/* Account Role Selection Tab */}
        <div className="grid grid-cols-2 p-1 bg-slate-100/90 rounded-2xl mb-3.5 border border-slate-200/70">
          <button
            type="button"
            onClick={() => {
              setRole("influencer");
              setError("");
            }}
            className={`py-2 px-3 text-sm font-bold rounded-xl transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 ${
              role === "influencer"
                ? "bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-md shadow-red-600/25"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
            }`}
          >
            <span>🎨</span>
            <span>Influencer</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setRole("brand");
              setError("");
            }}
            className={`py-2 px-3 text-sm font-bold rounded-xl transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 ${
              role === "brand"
                ? "bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-md shadow-red-600/25"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
            }`}
          >
            <span>🏢</span>
            <span>Brand</span>
          </button>
        </div>

        {/* Alerts */}
        {error && (
          <div className="mb-3.5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-semibold flex items-center gap-2.5 animate-in fade-in">
            <span className="shrink-0 text-base">⚠️</span>
            <span className="leading-tight">{error}</span>
          </div>
        )}
        {success && (
          <div className="mb-3.5 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold flex items-center gap-2.5 animate-in fade-in">
            <span className="shrink-0 text-base">✓</span>
            <span className="leading-tight">{success}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3">
          {/* Full Name */}
          <div>
            <label className="block text-sm font-bold text-slate-800 mb-1">
              {role === "brand" ? "Company / Brand Name" : "Full Name"}
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-base">
                👤
              </span>
              <input
                type="text"
                required
                placeholder={
                  role === "brand"
                    ? "e.g. Nike, TechCorp, Acme Inc."
                    : "e.g. Alex Johnson"
                }
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-red-500 rounded-xl text-sm font-semibold text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 transition-all"
              />
            </div>
          </div>

          {/* Email Address */}
          <div>
            <label className="block text-sm font-bold text-slate-800 mb-1">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-base">
                ✉️
              </span>
              <input
                type="email"
                required
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-red-500 rounded-xl text-sm font-semibold text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 transition-all"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-bold text-slate-800 mb-1">
              Password
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-base">
                🔒
              </span>
              <input
                type={showPassword ? "text" : "password"}
                required
                placeholder="Create secure password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-red-500 rounded-xl text-sm font-semibold text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-sm font-bold p-1 cursor-pointer"
                title={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-sm font-bold text-slate-800 mb-1">
              Confirm Password
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-base">
                🛡️
              </span>
              <input
                type={showConfirmPassword ? "text" : "password"}
                required
                placeholder="Repeat password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 bg-slate-50/70 focus:bg-white border border-slate-200 focus:border-red-500 rounded-xl text-sm font-semibold text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-sm font-bold p-1 cursor-pointer"
                title={showConfirmPassword ? "Hide password" : "Show password"}
              >
                {showConfirmPassword ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3 px-4 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 active:from-red-700 active:to-rose-700 disabled:opacity-50 text-white text-sm font-bold rounded-xl transition-all duration-200 cursor-pointer shadow-lg shadow-red-600/25 hover:shadow-red-600/35 hover:scale-[1.01] flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <svg
                  className="animate-spin h-4 w-4 text-white"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v8H4z"
                  ></path>
                </svg>
                <span>Creating account...</span>
              </>
            ) : (
              `Create ${role === "brand" ? "Brand" : "Influencer"} Account →`
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="mt-4 pt-3.5 border-t border-slate-100 text-center text-sm font-medium text-slate-500">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-bold text-red-600 hover:text-red-700 transition-colors ml-1"
          >
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
