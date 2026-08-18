import React, { useState, useEffect } from "react";
import { Link, Navigate } from "react-router";
import useAuthStore from "@stores/authStore";

export default function LandingPage() {
  const { isAuthenticated, role } = useAuthStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // If user is logged in, redirect directly to dashboard
  if (isAuthenticated && role) {
    if (role === "brand") return <Navigate to="/brand" replace />;
    if (role === "influencer") return <Navigate to="/influencer" replace />;
    if (role === "admin") return <Navigate to="/admin" replace />;
  }

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const getDashboardLink = () => {
    if (role === "brand") return "/brand";
    if (role === "influencer") return "/influencer";
    if (role === "admin") return "/admin";
    return "/login";
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col selection:bg-red-500 selection:text-white">
      {/* Background Ambient Glows */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-gradient-to-b from-red-100/60 to-rose-50/20 rounded-full blur-[140px] animate-pulse-glow" />
        <div className="absolute top-[40%] right-[-10%] w-[500px] h-[500px] bg-rose-100/40 rounded-full blur-[140px]" />
        <div className="absolute bottom-[10%] left-[-10%] w-[450px] h-[450px] bg-slate-100/60 rounded-full blur-[120px]" />
      </div>

      {/* ===================== NAVBAR ===================== */}
      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-white/85 backdrop-blur-md border-b border-slate-200/80 shadow-sm shadow-slate-200/20 py-2"
            : "bg-transparent py-2"
        }`}
      >
        <div className="mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <img
              src="/icon.png"
              alt="MADOSE Media"
              className="h-20 object-contain group-hover:scale-[1.02] transition-transform"
            />
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-8">
            <a
              href="#hero"
              className="text-sm font-semibold text-slate-600 hover:text-red-600 transition-colors"
            >
              Home
            </a>
            <a
              href="#how-it-works"
              className="text-sm font-semibold text-slate-600 hover:text-red-600 transition-colors"
            >
              How It Works
            </a>
            <a
              href="#features"
              className="text-sm font-semibold text-slate-600 hover:text-red-600 transition-colors"
            >
              Features
            </a>
          </nav>

          {/* Auth Action Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <Link
                to={getDashboardLink()}
                className="inline-flex items-center gap-2 px-4 py-2 font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 rounded-xl shadow-md shadow-red-600/20 hover:shadow-red-600/30 hover:scale-[1.02] active:scale-[0.98] transition-all"
              >
                <span>Dashboard</span>
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2  font-bold text-slate-700 hover:text-red-600 hover:bg-slate-50 rounded-xl transition-colors"
                >
                  Login
                </Link>
                {/* <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 rounded-xl shadow-md shadow-red-600/25 hover:shadow-red-600/35 hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                  <span>Sign Up</span>
                  <svg
                    className="w-3.5 h-3.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M14 5l7 7m0 0l-7 7m7-7H3"
                    />
                  </svg>
                </Link> */}
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-none cursor-pointer"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <svg
                  className="w-6 h-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              ) : (
                <svg
                  className="w-6 h-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white/95 backdrop-blur-md border-b border-slate-200 px-6 py-5 space-y-4 shadow-xl">
            <div className="flex flex-col space-y-3">
              <a
                href="#hero"
                onClick={() => setMobileMenuOpen(false)}
                className="text-base font-semibold text-slate-700 hover:text-red-600 py-1"
              >
                Home
              </a>
              <a
                href="#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="text-base font-semibold text-slate-700 hover:text-red-600 py-1"
              >
                How It Works
              </a>
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="text-base font-semibold text-slate-700 hover:text-red-600 py-1"
              >
                Features
              </a>
            </div>
            <div className="pt-4 border-t border-slate-100 flex flex-col gap-2.5">
              {isAuthenticated ? (
                <Link
                  to={getDashboardLink()}
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 bg-gradient-to-r from-red-600 to-rose-600 text-white font-bold rounded-xl shadow-md"
                >
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full text-center py-2.5 text-slate-700 font-bold border border-slate-200 rounded-xl hover:bg-slate-50"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full text-center py-2.5 bg-gradient-to-r from-red-600 to-rose-600 text-white font-bold rounded-xl shadow-md"
                  >
                    Sign Up Free
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* ===================== HERO SECTION ===================== */}
      <section
        id="hero"
        className="relative pt-8 pb-16 md:pt-14 md:pb-24 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Content Column */}
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
              {/* Pill Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-50 border border-red-200/80 text-red-700 text-xs sm:text-sm font-bold shadow-xs">
                <span className="w-2 h-2 rounded-full bg-red-600 animate-ping" />
                <span>Next-Gen Creator & Influencer Platform</span>
              </div>

              {/* Headline */}
              <h1 className="text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold text-slate-950 tracking-tight leading-[1.15]">
                Where High-Impact Brands & Verified Creators{" "}
                <span className="bg-gradient-to-r from-red-600 via-rose-600 to-red-500 bg-clip-text text-transparent">
                  Connect & Grow.
                </span>
              </h1>

              {/* Supporting Description */}
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mx-auto lg:mx-0 font-normal">
                Discover verified influencers, launch targeted campaigns, and
                track measurable ROI in real time—all inside one unified,
                transparent platform.
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
                <Link
                  to="/register"
                  className="w-full sm:w-auto px-7 py-3.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-sm sm:text-base rounded-xl shadow-lg shadow-red-600/30 hover:shadow-red-600/40 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                >
                  <span>Get Started Free</span>
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M14 5l7 7m0 0l-7 7m7-7H3"
                    />
                  </svg>
                </Link>

                <a
                  href="#how-it-works"
                  className="w-full sm:w-auto px-6 py-3.5 bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-slate-950 font-bold text-sm sm:text-base rounded-xl border border-slate-200/90 transition-colors flex items-center justify-center gap-2"
                >
                  <span>Learn More</span>
                  <svg
                    className="w-4 h-4 text-slate-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </a>
              </div>

              {/* Micro Metrics / Social Proof */}
              <div className="pt-6 border-t border-slate-100 grid grid-cols-3 gap-4 text-left max-w-lg mx-auto lg:mx-0">
                <div>
                  <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                    5,000+
                  </div>
                  <div className="text-xs text-slate-500 font-medium">
                    Verified Creators
                  </div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                    98%
                  </div>
                  <div className="text-xs text-slate-500 font-medium">
                    Campaign Match
                  </div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                    4.8x
                  </div>
                  <div className="text-xs text-slate-500 font-medium">
                    Average ROI
                  </div>
                </div>
              </div>
            </div>

            {/* Right Visual Hero Showcase (Unique Creator Visual & Floating Telemetry) */}
            <div className="lg:col-span-6 relative flex items-center justify-center min-h-[500px] lg:min-h-[560px]">
              {/* Multi-Layered Soft Ambient Glows */}
              <div className="absolute inset-0 bg-gradient-to-tr from-red-500/20 via-rose-400/15 to-amber-300/20 rounded-full blur-3xl pointer-events-none -z-10" />

              {/* Main Creative Visual Anchor */}
              <div className="relative z-10 w-full max-w-[380px] sm:max-w-[440px] aspect-square rounded-[2.5rem] overflow-hidden shadow-2xl shadow-red-950/15 border-4 border-white group">
                <img
                  src="/hero_showcase.jpg"
                  alt="Top Verified Creator"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                {/* Subtle Bottom Ambient Gradient Overlay on Image */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
                
                {/* Bottom Overlay Creator Tag on Image */}
                <div className="absolute bottom-4 left-4 right-4 p-3.5 rounded-2xl bg-white/90 backdrop-blur-md border border-white/80 shadow-lg flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-red-600 to-rose-600 text-white font-bold flex items-center justify-center text-xs">
                      SK
                    </div>
                    <div>
                      <div className="text-xs font-extrabold text-slate-900 leading-tight">
                        Sophia King
                      </div>
                      <div className="text-[10px] text-slate-500 font-medium">
                        Tech & Lifestyle • 320K Followers
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-100/90 px-2 py-0.5 rounded-full">
                    Approved ✓
                  </span>
                </div>
              </div>

              {/* Floating Live Campaign Capsule (Top Left) */}
              <div className="hidden sm:flex items-center gap-3 absolute -top-4 -left-4 sm:left-2 z-20 p-3 rounded-2xl bg-white/95 backdrop-blur-xl border border-rose-100 shadow-xl shadow-red-950/10 animate-float">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </span>
                <div>
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-red-600">
                    Live Campaign
                  </div>
                  <div className="text-xs font-extrabold text-slate-900">
                    $48,500 Budget • 8 Creators
                  </div>
                </div>
                <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full ml-1">
                  +340% Reach
                </span>
              </div>

              {/* Floating Metric Capsule (Top Right) */}
              <div className="hidden sm:flex items-center gap-2.5 absolute top-12 -right-4 sm:-right-2 z-20 bg-white/95 backdrop-blur-xl px-4 py-2.5 rounded-2xl border border-slate-200/80 shadow-xl shadow-slate-900/10 animate-float-delayed">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-500 to-rose-500 text-white font-bold flex items-center justify-center text-xs shadow-xs">
                  MR
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900">
                    Marcus Reed
                  </div>
                  <div className="text-[10px] text-slate-500 font-medium">
                    680K Followers • 7.8% Eng.
                  </div>
                </div>
                <span className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                  In Review ⏳
                </span>
              </div>

              {/* Floating ROI Metric Capsule (Bottom Left) */}
              <div className="hidden sm:flex items-center gap-2.5 absolute -bottom-4 -left-4 sm:left-4 z-20 bg-white/95 backdrop-blur-xl px-4 py-2.5 rounded-2xl border border-emerald-200 shadow-xl shadow-emerald-950/10 animate-float">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm font-black">
                  📈
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase">
                    Conversion ROI
                  </div>
                  <div className="text-xs font-extrabold text-slate-900">
                    +4.8x Return
                  </div>
                </div>
              </div>

              {/* Floating Speed Matching Capsule (Bottom Right) */}
              <div className="hidden sm:flex items-center gap-2.5 absolute -bottom-4 -right-4 sm:right-2 z-20 bg-white/95 backdrop-blur-xl px-4 py-2.5 rounded-2xl border border-red-200 shadow-xl shadow-red-950/10 animate-float-delayed">
                <div className="w-8 h-8 rounded-xl bg-red-50 text-red-600 flex items-center justify-center text-sm font-black">
                  ⚡
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase">
                    Fast Matching
                  </div>
                  <div className="text-xs font-extrabold text-slate-900">
                    &lt; 24h Average
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== HOW IT WORKS ===================== */}
      <section
        id="how-it-works"
        className="py-14 md:py-18 bg-slate-50/60 border-y border-slate-100 relative"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-extrabold uppercase tracking-widest text-red-600 bg-red-50 px-3 py-1 rounded-full border border-red-100">
              Simple 3-Step Process
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-950 tracking-tight mt-3">
              How MADOSE Media Works
            </h2>
            <p className="text-slate-600 text-sm sm:text-base mt-2">
              From discovering top talent to verifying performance, manage your
              entire influencer campaign workflow in three straightforward
              steps.
            </p>
          </div>

          {/* 3 Step Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {/* Step 1 */}
            <div className="bg-white border border-slate-200/90 rounded-3xl p-7 shadow-sm hover:shadow-xl hover:border-red-200 transition-all duration-300 group relative">
              <div className="flex items-center justify-between mb-6">
                <div className="w-12 h-12 rounded-2xl bg-red-50 group-hover:bg-red-600 text-red-600 group-hover:text-white flex items-center justify-center font-black text-xl transition-colors shadow-xs">
                  🔍
                </div>
                <span className="text-3xl font-black text-slate-200 group-hover:text-red-500/30 transition-colors">
                  01
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 tracking-tight mb-2">
                Discover & Match
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed font-normal">
                Filter verified creators by niche, audience demographics,
                follower metrics, and true engagement rates to find the ideal
                partner for your brand.
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-white border border-slate-200/90 rounded-3xl p-7 shadow-sm hover:shadow-xl hover:border-red-200 transition-all duration-300 group relative">
              <div className="flex items-center justify-between mb-6">
                <div className="w-12 h-12 rounded-2xl bg-red-50 group-hover:bg-red-600 text-red-600 group-hover:text-white flex items-center justify-center font-black text-xl transition-colors shadow-xs">
                  🤝
                </div>
                <span className="text-3xl font-black text-slate-200 group-hover:text-red-500/30 transition-colors">
                  02
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 tracking-tight mb-2">
                Collaborate & Launch
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed font-normal">
                Send campaign briefs, review draft deliverables, communicate
                directly, and approve high-impact creator content with full
                creative control.
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-white border border-slate-200/90 rounded-3xl p-7 shadow-sm hover:shadow-xl hover:border-red-200 transition-all duration-300 group relative">
              <div className="flex items-center justify-between mb-6">
                <div className="w-12 h-12 rounded-2xl bg-red-50 group-hover:bg-red-600 text-red-600 group-hover:text-white flex items-center justify-center font-black text-xl transition-colors shadow-xs">
                  📊
                </div>
                <span className="text-3xl font-black text-slate-200 group-hover:text-red-500/30 transition-colors">
                  03
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 tracking-tight mb-2">
                Track ROI & Payouts
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed font-normal">
                Monitor live performance analytics, reach, and conversions.
                Release automated escrow milestone payments safely and
                transparently.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== KEY FEATURES (SEAMLESS EDITORIAL LAYOUT) ===================== */}
      <section
        id="features"
        className="py-12 md:py-18 bg-white relative overflow-hidden"
      >
        {/* Subtle Ambient Radial Glow */}
        <div className="absolute top-0 right-1/4 w-[600px] h-[300px] bg-red-50/60 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="max-w-3xl mb-16 md:mb-20">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-50 border border-red-200/80 text-red-700 text-xs font-bold shadow-2xs mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-red-600" />
              <span className="uppercase tracking-widest">
                Platform Capabilities
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-950 tracking-tight leading-tight">
              Built for Modern Creator Partnerships
            </h2>
            <p className="text-slate-600 text-base sm:text-lg mt-3 leading-relaxed font-normal">
              Everything you need to launch, manage, and scale creator-led
              marketing campaigns without the clutter.
            </p>
          </div>

          {/* 4 Seamless Feature Columns (No Boxy Cards, Clean Open Layout) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8 pt-8 border-t border-slate-200/80 relative">
            {/* Feature 1 */}
            <div className="group relative pt-2 flex flex-col justify-between">
              <div>
                {/* Minimalist Top Indicator */}
                <div className="flex items-center justify-between mb-5">
                  <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center text-xl group-hover:bg-red-600 group-hover:text-white transition-all duration-300 shadow-2xs">
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M13 10V3L4 14h7v7l9-11h-7z"
                      />
                    </svg>
                  </div>
                  <span className="text-xs font-mono font-bold text-slate-400 group-hover:text-red-600 transition-colors">
                    // 01
                  </span>
                </div>

                <h3 className="text-lg font-bold text-slate-900 tracking-tight mb-2 group-hover:text-red-600 transition-colors">
                  Smart Discovery
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed font-normal">
                  Find creators matching your target niche, location, and true
                  engagement rate with precision filters.
                </p>
              </div>

              {/* Bottom Subtle Indicator Line */}
              <div className="mt-6 h-0.5 w-12 bg-slate-200 group-hover:w-full group-hover:bg-red-500 transition-all duration-300" />
            </div>

            {/* Feature 2 */}
            <div className="group relative pt-2 flex flex-col justify-between">
              <div>
                {/* Minimalist Top Indicator */}
                <div className="flex items-center justify-between mb-5">
                  <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center text-xl group-hover:bg-red-600 group-hover:text-white transition-all duration-300 shadow-2xs">
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                  </div>
                  <span className="text-xs font-mono font-bold text-slate-400 group-hover:text-red-600 transition-colors">
                    // 02
                  </span>
                </div>

                <h3 className="text-lg font-bold text-slate-900 tracking-tight mb-2 group-hover:text-red-600 transition-colors">
                  Campaign Management
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed font-normal">
                  Structured briefs, milestone deliverables, content approvals,
                  and direct communication in one workspace.
                </p>
              </div>

              {/* Bottom Subtle Indicator Line */}
              <div className="mt-6 h-0.5 w-12 bg-slate-200 group-hover:w-full group-hover:bg-red-500 transition-all duration-300" />
            </div>

            {/* Feature 3 */}
            <div className="group relative pt-2 flex flex-col justify-between">
              <div>
                {/* Minimalist Top Indicator */}
                <div className="flex items-center justify-between mb-5">
                  <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center text-xl group-hover:bg-red-600 group-hover:text-white transition-all duration-300 shadow-2xs">
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z"
                      />
                    </svg>
                  </div>
                  <span className="text-xs font-mono font-bold text-slate-400 group-hover:text-red-600 transition-colors">
                    // 03
                  </span>
                </div>

                <h3 className="text-lg font-bold text-slate-900 tracking-tight mb-2 group-hover:text-red-600 transition-colors">
                  Real-Time ROI Analytics
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed font-normal">
                  Live performance tracking showing views, click-through rates,
                  and verifiable return on ad spend.
                </p>
              </div>

              {/* Bottom Subtle Indicator Line */}
              <div className="mt-6 h-0.5 w-12 bg-slate-200 group-hover:w-full group-hover:bg-red-500 transition-all duration-300" />
            </div>

            {/* Feature 4 */}
            <div className="group relative pt-2 flex flex-col justify-between">
              <div>
                {/* Minimalist Top Indicator */}
                <div className="flex items-center justify-between mb-5">
                  <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center text-xl group-hover:bg-red-600 group-hover:text-white transition-all duration-300 shadow-2xs">
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                      />
                    </svg>
                  </div>
                  <span className="text-xs font-mono font-bold text-slate-400 group-hover:text-red-600 transition-colors">
                    // 04
                  </span>
                </div>

                <h3 className="text-lg font-bold text-slate-900 tracking-tight mb-2 group-hover:text-red-600 transition-colors">
                  Secure Milestone Payouts
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed font-normal">
                  Protected milestone payments ensuring peace of mind for brands
                  and guaranteed earnings for creators.
                </p>
              </div>

              {/* Bottom Subtle Indicator Line */}
              <div className="mt-6 h-0.5 w-12 bg-slate-200 group-hover:w-full group-hover:bg-red-500 transition-all duration-300" />
            </div>
          </div>
        </div>
      </section>

      {/* ===================== BRAND THEME CTA SECTION ===================== */}
      <section className="py-8 bg-white relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-[#dc1428] via-[#c00e20] to-[#8d0714] text-white rounded-[2.5rem] p-8 sm:p-14 md:p-18 text-center relative overflow-hidden shadow-2xl shadow-red-900/25">
            {/* Ambient Radial Highlights */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-black/15 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-2xl mx-auto space-y-6">
              <span className="inline-block text-xs font-bold uppercase tracking-widest text-white bg-white/15 px-4 py-1.5 rounded-full border border-white/25 shadow-xs">
                Get Started in Minutes
              </span>

              <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
                Ready to Scale Your Influencer Partnerships?
              </h2>

              <p className="text-white/90 text-sm sm:text-base font-normal leading-relaxed">
                Join thousands of brands and high-performing creators growing
                together on MADOSE Media.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-3">
                <Link
                  to="/register"
                  className="w-full sm:w-auto px-9 py-4 bg-white text-[#c00e20] hover:bg-slate-50 font-bold text-sm sm:text-base rounded-full shadow-2xl hover:scale-105 active:scale-95 transition-all"
                >
                  Create Free Account →
                </Link>
                <Link
                  to="/login"
                  className="w-full sm:w-auto px-8 py-4 bg-white/15 hover:bg-white/25 text-white font-bold text-sm sm:text-base rounded-full border border-white/30 transition-all"
                >
                  Sign In
                </Link>
              </div>

              <div className="pt-6 flex flex-wrap items-center justify-center gap-6 text-xs text-white/85 font-medium">
                <span className="flex items-center gap-2">
                  <span className="text-white font-bold">✓</span> Free to get
                  started
                </span>
                <span className="flex items-center gap-2">
                  <span className="text-white font-bold">✓</span> Verified
                  creators
                </span>
                <span className="flex items-center gap-2">
                  <span className="text-white font-bold">✓</span> Secure
                  payments
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== PREMIUM FOOTER ===================== */}
      <footer className="relative mt-auto border-t border-slate-200/80 bg-gradient-to-b from-white via-slate-50/70 to-slate-100/60 pt-14 pb-8 overflow-hidden">
        {/* Subtle Ambient Backlight Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[180px] bg-gradient-to-b from-red-100/40 via-rose-50/20 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />

        {/* Top Decorative Line Accent */}
        <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-red-500/40 to-transparent" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Main Footer Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-8 border-b border-slate-200/70 items-start">
            {/* Left Column: Brand & Value Proposition */}
            <div className="lg:col-span-7 space-y-2">
              <Link to="/" className="inline-block group">
                <img
                  src="/icon.png"
                  alt="MADOSE Media"
                  className="h-20 w-full object-contain transition-transform duration-200 group-hover:scale-[1.02]"
                />
              </Link>
              <p className="text-sm text-slate-600 leading-relaxed max-w-md font-normal">
                Connecting ambitious brands with verified creators to launch
                high-converting campaigns, streamline creator workflows, and
                measure true performance ROI.
              </p>

              {/* Trust Badges */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200/80 text-xs font-semibold text-slate-700 shadow-2xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Verified Creators
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200/80 text-xs font-semibold text-slate-700 shadow-2xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                  Escrow Protected
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200/80 text-xs font-semibold text-slate-700 shadow-2xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  Real-Time ROI
                </span>
              </div>
            </div>

            {/* Right Column: Legal & Policy Center */}
            <div className="lg:col-span-5 flex flex-col sm:items-end justify-start">
              <div className="bg-white/80 backdrop-blur-sm border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-xs w-full sm:max-w-sm">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 block mb-3">
                  Legal & Compliance
                </span>
                <nav className="flex flex-col space-y-2.5">
                  <Link
                    to="/privacy-policy"
                    className="flex items-center justify-between text-sm font-semibold text-slate-700 hover:text-red-600 transition-all group py-1 border-b border-slate-100/80"
                  >
                    <span>Privacy Policy</span>
                    <span className="text-slate-300 group-hover:text-red-500 group-hover:translate-x-0.5 transition-all text-xs">
                      →
                    </span>
                  </Link>
                  <Link
                    to="/terms-condition"
                    className="flex items-center justify-between text-sm font-semibold text-slate-700 hover:text-red-600 transition-all group py-1 border-b border-slate-100/80"
                  >
                    <span>Terms & Condition</span>
                    <span className="text-slate-300 group-hover:text-red-500 group-hover:translate-x-0.5 transition-all text-xs">
                      →
                    </span>
                  </Link>
                  <Link
                    to="/disclosure"
                    className="flex items-center justify-between text-sm font-semibold text-slate-700 hover:text-red-600 transition-all group py-1"
                  >
                    <span>Disclosure</span>
                    <span className="text-slate-300 group-hover:text-red-500 group-hover:translate-x-0.5 transition-all text-xs">
                      →
                    </span>
                  </Link>
                </nav>
              </div>
            </div>
          </div>

          {/* Bottom Bar: Copyright, Status & Scroll-To-Top */}
          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 font-medium">
            <div className="flex items-center gap-2">
              <span>
                © {new Date().getFullYear()} MADOSE MEDIA PRIVATE LIMITED. All
                rights reserved.
              </span>
            </div>

            <div className="flex items-center gap-5">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 bg-emerald-50/80 text-emerald-700 border border-emerald-200/80 px-2.5 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                All Systems Operational
              </span>

              <button
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="hover:text-red-600 transition-colors inline-flex items-center gap-1 cursor-pointer font-semibold"
              >
                <span>Back to top</span>
                <span className="text-sm">↑</span>
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
