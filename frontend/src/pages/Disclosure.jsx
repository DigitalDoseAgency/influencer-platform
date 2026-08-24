import React from "react";
import { Link } from "react-router";
import {
  ArrowLeftOutlined,
  AlertOutlined,
  MailOutlined,
  GlobalOutlined,
  SafetyCertificateOutlined,
  CheckCircleFilled,
} from "@ant-design/icons";

export default function Disclosure() {
  return (
    <div className="min-h-screen bg-slate-50/70 font-sans text-slate-900 selection:bg-red-500 selection:text-white flex flex-col">
      {/* Top Clean Navigation Header */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="w-full px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-red-600 transition-colors p-1 rounded-lg"
            >
              <ArrowLeftOutlined className="text-xs" />
              <span>Back to Home</span>
            </Link>

            <div className="h-4 w-px bg-slate-200" />

            <Link to="/" className="flex items-center gap-2">
              <img src="/icon.png" alt="MadoseMedia Logo" className="h-8 object-contain" />
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:text-slate-950 transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-4 py-1.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-bold rounded-xl shadow-xs transition-all"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Main Container - Clean Full-Width Simple Document Layout */}
      <main className="w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-14 flex-1 space-y-10">
        
        {/* Document Header & Overview */}
        <div className="border-b border-slate-200 pb-8 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200/80 text-xs font-bold shadow-2xs">
            <SafetyCertificateOutlined className="text-red-600" />
            <span>Advertising Compliance & Disclosures</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-950 tracking-tight">
            Platform Disclosures & Compliance Guidelines
          </h1>

          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <span className="font-bold text-slate-700">Last Updated:</span>
            <span>August 17, 2026</span>
          </div>

          <div className="text-slate-600 text-sm leading-relaxed space-y-3 pt-2">
            <p>
              <strong>MadoseMedia</strong> is dedicated to fostering an ethical, transparent, and legally compliant creator marketing ecosystem. This Disclosure Policy outlines the endorsement standards, legal disclosure requirements, and consumer protection expectations for all brands, agencies, and creators using our platform.
            </p>
            <p>
              Transparency builds lasting audience trust. Both brands and creators are strictly required to ensure that all commercial relationships, free products, affiliate arrangements, and financial sponsorships are clearly and conspicuously disclosed to the public.
            </p>
          </div>
        </div>

        {/* Continuous Disclosure Policy Details */}
        <div className="space-y-10 text-slate-700 text-sm leading-relaxed">

          {/* 1. Mandatory Endorsement Disclosures */}
          <section className="space-y-3">
            <h2 className="text-xl font-extrabold text-slate-950 border-b border-slate-200 pb-2">
              1. Mandatory Endorsement Disclosures for Creators
            </h2>
            <p>
              Whenever a creator produces content in exchange for payment, free products, discounts, travel, or any other material benefit, a prominent disclosure is required under advertising regulations (such as FTC guidelines, ASCI standards, and ASA directives).
            </p>
            <p><strong>Approved Disclosure Tags:</strong></p>
            <ul className="list-disc list-inside space-y-1.5 pl-2 text-slate-600">
              <li><strong>#Ad</strong> or <strong>#Sponsored</strong> placed clearly at the beginning of the caption, video overlay, or post description.</li>
              <li><strong>Paid Partnership Tag:</strong> Utilizing native platform tools (such as Instagram’s Paid Partnership label or YouTube’s “Includes paid promotion” toggle).</li>
              <li><strong>Verbal Acknowledgement:</strong> For audio and video content, a clear verbal statement within the first 30 seconds of the video stating the brand sponsorship.</li>
            </ul>
            <p className="text-xs text-rose-700 font-semibold pt-1">
              Note: Ambiguous hashtags like #collab, #sp, #spon, or hiding disclosures below "See More" folds do not meet compliance standards.
            </p>
          </section>

          {/* 2. Material Connection Disclosures */}
          <section className="space-y-3">
            <h2 className="text-xl font-extrabold text-slate-950 border-b border-slate-200 pb-2">
              2. Material Connection Disclosures
            </h2>
            <p>
              A “material connection” includes any relationship that might influence consumer trust or perceptions. Disclosures are mandatory if:
            </p>
            <ul className="list-disc list-inside space-y-1.5 pl-2 text-slate-600">
              <li>You received monetary compensation for creating or sharing content.</li>
              <li>You received free products, trial units, gift cards, or promotional services.</li>
              <li>You hold an ownership interest, advisory role, or employment relationship with the featured brand.</li>
              <li>You earn commissions through affiliate links, referral codes, or tracking tags.</li>
            </ul>
          </section>

          {/* 3. Truth-in-Advertising & Product Claims */}
          <section className="space-y-3">
            <h2 className="text-xl font-extrabold text-slate-950 border-b border-slate-200 pb-2">
              3. Truth-in-Advertising & Product Claims
            </h2>
            <p>
              <strong>Genuine Opinions:</strong> Creator endorsements must reflect honest beliefs, findings, and authentic experiences with the advertised product. Creators should not make claims about a product they have not tested.
            </p>
            <p>
              <strong>Substantiated Claims:</strong> Brands must possess scientific or factual substantiation for all performance, health, medical, or financial claims before requiring creators to include them in campaign briefs.
            </p>
          </section>

          {/* 4. Social Media Platform Specific Compliance */}
          <section className="space-y-3">
            <h2 className="text-xl font-extrabold text-slate-950 border-b border-slate-200 pb-2">
              4. Social Media Platform Specific Requirements
            </h2>
            <div className="space-y-2 text-slate-600">
              <p><strong>YouTube:</strong> Enable the “Includes paid promotion” checkbox in YouTube Studio and provide clear verbal/visual disclosure in the video.</p>
              <p><strong>Instagram:</strong> Tag the brand partner using the official “Paid Partnership” branded content tool on Reels, Stories, and Feed posts.</p>
              <p><strong>Facebook & LinkedIn:</strong> Use official branded partnership tags or include clear disclosure tags like #Ad, #Sponsored, or #Partner at the beginning of the caption.</p>
            </div>
          </section>

          {/* 5. Platform Disclaimers & Intermediary Role */}
          <section className="space-y-3">
            <h2 className="text-xl font-extrabold text-slate-950 border-b border-slate-200 pb-2">
              5. Platform Disclaimers & Intermediary Role
            </h2>
            <p>
              MadoseMedia acts as a technology intermediary facilitating matchmaking between brands and creators. While MadoseMedia promotes rigorous compliance, each individual brand and creator bears final legal responsibility for the truthfulness, lawful disclosure, and regulatory adherence of their published content.
            </p>
          </section>

          {/* 6. Enforcement & Violations */}
          <section className="space-y-3">
            <h2 className="text-xl font-extrabold text-slate-950 border-b border-slate-200 pb-2">
              6. Enforcement & Policy Violations
            </h2>
            <p>
              Failure to adhere to disclosure guidelines may result in withholding of campaign payout releases, removal of verification badges, campaign cancellation, or permanent suspension from the MadoseMedia platform.
            </p>
          </section>

          {/* 7. Reporting Non-Compliance */}
          <section className="space-y-3 pt-4 border-t border-slate-200">
            <h2 className="text-xl font-extrabold text-slate-950">
              7. Reporting Non-Compliance & Contact
            </h2>
            <p>
              If you suspect an endorsement violation or have questions regarding our disclosure policies, please contact our compliance desk:
            </p>

            <div className="p-5 rounded-2xl bg-slate-900 text-white space-y-2">
              <div className="font-extrabold text-base text-white">MadoseMedia Compliance & Ethics</div>
              <div className="space-y-1 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <MailOutlined className="text-red-400" />
                  <span>Email: <a href="mailto:compliance@madose.io" className="text-white hover:underline font-semibold">compliance@madose.io</a> • <a href="mailto:support@madose.io" className="text-white hover:underline font-semibold">support@madose.io</a></span>
                </div>
                <div className="flex items-center gap-2">
                  <GlobalOutlined className="text-red-400" />
                  <span>Website: <a href="https://madose.io" className="text-white hover:underline font-semibold">https://madose.io</a></span>
                </div>
              </div>
            </div>
          </section>

        </div>
      </main>

      {/* Clean Footer */}
      <footer className="bg-white border-t border-slate-200/80 py-8 text-center text-xs text-slate-500 space-y-2">
        <p>© 2026 MadoseMedia. All rights reserved.</p>
        <div className="flex items-center justify-center gap-4 text-slate-400 text-xs">
          <Link to="/" className="hover:text-slate-700">Home</Link>
          <span>•</span>
          <Link to="/privacy-policy" className="hover:text-slate-700">Privacy Policy</Link>
          <span>•</span>
          <Link to="/terms-condition" className="hover:text-slate-700">Terms & Condition</Link>
          <span>•</span>
          <Link to="/disclosure" className="text-red-600 font-bold">Disclosure</Link>
        </div>
      </footer>
    </div>
  );
}
