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

            {/* Right Visual SaaS Mockup Column */}
            <div className="lg:col-span-6 relative">
              {/* Decorative Subtle Backlight */}
              <div className="absolute inset-0 bg-gradient-to-tr from-red-500/10 via-rose-500/10 to-amber-500/10 rounded-3xl blur-2xl -z-10 transform scale-105" />

              {/* Main SaaS Card */}
              <div className="bg-white border border-slate-200/90 rounded-3xl p-5 sm:p-6 shadow-2xl shadow-slate-300/40 relative">
                {/* Window Header */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-rose-400/80" />
                    <span className="w-3 h-3 rounded-full bg-amber-400/80" />
                    <span className="w-3 h-3 rounded-full bg-emerald-400/80" />
                    <span className="ml-2 text-xs font-bold text-slate-400 tracking-wide">
                      MADOSE MEDIA • CAMPAIGN DASHBOARD
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Live Campaign
                  </span>
                </div>

                {/* Campaign Summary Mini Banner */}
                <div className="mt-4 p-4 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 text-white flex items-center justify-between shadow-md">
                  <div>
                    <div className="text-xs text-slate-400 uppercase tracking-wider font-semibold">
                      Summer Tech Launch 2026
                    </div>
                    <div className="text-lg font-extrabold tracking-tight mt-0.5">
                      $48,500 Budget • 8 Creators
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-emerald-400 font-semibold">
                      +340% Reach
                    </div>
                    <div className="text-sm font-bold text-slate-200">
                      1.2M Total Views
                    </div>
                  </div>
                </div>

                {/* Creator Collaboration Cards List */}
                <div className="mt-4 space-y-3">
                  {/* Creator Item 1 */}
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center justify-between hover:bg-slate-100/60 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-500 text-white font-bold flex items-center justify-center text-sm shadow-xs">
                        SK
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-bold text-slate-900">
                            Sophia King
                          </span>
                          <span className="text-[10px] bg-red-100 text-red-700 font-bold px-1.5 py-0.5 rounded-full">
                            Tech & Lifestyle
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 font-medium">
                          320K Followers • 6.4% Eng.
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="inline-block px-2.5 py-1 text-xs font-bold text-emerald-700 bg-emerald-100/80 rounded-lg">
                        Content Approved ✓
                      </span>
                    </div>
                  </div>

                  {/* Creator Item 2 */}
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center justify-between hover:bg-slate-100/60 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-rose-500 text-white font-bold flex items-center justify-center text-sm shadow-xs">
                        MR
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-bold text-slate-900">
                            Marcus Reed
                          </span>
                          <span className="text-[10px] bg-blue-100 text-blue-700 font-bold px-1.5 py-0.5 rounded-full">
                            Gaming & Gadgets
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 font-medium">
                          680K Followers • 7.8% Eng.
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="inline-block px-2.5 py-1 text-xs font-bold text-amber-700 bg-amber-100/80 rounded-lg">
                        In Review ⏳
                      </span>
                    </div>
                  </div>

                  {/* Creator Item 3 */}
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center justify-between hover:bg-slate-100/60 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-600 text-white font-bold flex items-center justify-center text-sm shadow-xs">
                        EL
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-bold text-slate-900">
                            Elena Lin
                          </span>
                          <span className="text-[10px] bg-emerald-100 text-emerald-700 font-bold px-1.5 py-0.5 rounded-full">
                            Fitness & Wellness
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 font-medium">
                          195K Followers • 8.1% Eng.
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="inline-block px-2.5 py-1 text-xs font-bold text-blue-700 bg-blue-100/80 rounded-lg">
                        Payout Ready 💳
                      </span>
                    </div>
                  </div>
                </div>

                {/* Floating Metric Pill 1 (Top Right) */}
                <div className="hidden sm:flex items-center gap-2.5 absolute -top-5 -right-4 bg-white/95 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-slate-200 shadow-xl animate-float">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-600 font-black text-sm">
                    📈
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-slate-400 uppercase">
                      Conversion ROI
                    </div>
                    <div className="text-sm font-extrabold text-slate-900">
                      +4.8x Return
                    </div>
                  </div>
                </div>

                {/* Floating Metric Pill 2 (Bottom Left) */}
                <div className="hidden sm:flex items-center gap-2.5 absolute -bottom-5 -left-4 bg-white/95 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-slate-200 shadow-xl animate-float-delayed">
                  <div className="w-8 h-8 rounded-xl bg-red-500/10 flex items-center justify-center text-red-600 font-black text-sm">
                    ⚡
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-slate-400 uppercase">
                      Fast Matching
                    </div>
                    <div className="text-sm font-extrabold text-slate-900">
                      &lt; 24h Average
                    </div>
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
        className="py-16 md:py-24 bg-slate-50/60 border-y border-slate-100 relative"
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

      {/* ===================== KEY FEATURES ===================== */}
      <section id="features" className="py-16 md:py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-extrabold uppercase tracking-widest text-red-600 bg-red-50 px-3 py-1 rounded-full border border-red-100">
              Platform Capabilities
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-950 tracking-tight mt-3">
              Built for Modern Creator Partnerships
            </h2>
            <p className="text-slate-600 text-sm sm:text-base mt-2">
              Everything you need to launch, manage, and scale creator-led
              marketing campaigns without the clutter.
            </p>
          </div>

          {/* 4 Feature Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Feature 1 */}
            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 hover:shadow-lg hover:border-red-200/80 transition-all duration-200">
              <div className="w-11 h-11 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center text-xl mb-5">
                🎯
              </div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight mb-1.5">
                Smart Discovery
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Find creators matching your target niche, location, and true
                engagement rate with precision filters.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 hover:shadow-lg hover:border-red-200/80 transition-all duration-200">
              <div className="w-11 h-11 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center text-xl mb-5">
                📑
              </div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight mb-1.5">
                Campaign Management
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Structured briefs, milestone deliverables, content approvals,
                and direct communication in one workspace.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 hover:shadow-lg hover:border-red-200/80 transition-all duration-200">
              <div className="w-11 h-11 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center text-xl mb-5">
                📈
              </div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight mb-1.5">
                Real-Time ROI Analytics
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Live performance tracking showing views, click-through rates,
                and verifiable return on ad spend.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="bg-white border border-slate-200/90 rounded-3xl p-6 hover:shadow-lg hover:border-red-200/80 transition-all duration-200">
              <div className="w-11 h-11 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center text-xl mb-5">
                🔒
              </div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight mb-1.5">
                Secure Milestone Payouts
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Protected milestone payments ensuring peace of mind for brands
                and guaranteed earnings for creators.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== SIMPLE CTA SECTION ===================== */}
      <section className="py-16 md:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white rounded-3xl p-8 sm:p-12 md:p-16 text-center relative overflow-hidden shadow-2xl shadow-slate-900/30 border border-slate-800">
            {/* Ambient Background Glow inside card */}
            <div className="absolute -top-24 -right-24 w-80 h-80 bg-red-600/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-rose-600/20 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-2xl mx-auto space-y-6">
              <span className="inline-block text-xs font-bold uppercase tracking-widest text-red-400 bg-red-950/60 px-3.5 py-1.5 rounded-full border border-red-800/60">
                Get Started in Minutes
              </span>

              <h2 className="text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
                Ready to Scale Your Influencer Partnerships?
              </h2>

              <p className="text-slate-300 text-sm sm:text-base font-normal leading-relaxed">
                Join thousands of brands and high-performing creators growing
                together on MADOSE Media.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
                <Link
                  to="/register"
                  className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-sm sm:text-base rounded-xl shadow-lg shadow-red-600/30 hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                  Create Free Account →
                </Link>
                <Link
                  to="/login"
                  className="w-full sm:w-auto px-7 py-4 bg-slate-800/80 hover:bg-slate-800 text-slate-200 hover:text-white font-bold text-sm sm:text-base rounded-xl border border-slate-700 transition-colors"
                >
                  Sign In
                </Link>
              </div>

              <div className="pt-4 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400 font-medium">
                <span className="flex items-center gap-1.5">
                  <span className="text-emerald-400">✓</span> Free to get
                  started
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="text-emerald-400">✓</span> Verified creators
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="text-emerald-400">✓</span> Secure payments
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
