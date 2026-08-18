import React from "react";
import { Link } from "react-router";
import {
  ArrowLeftOutlined,
  FileTextOutlined,
  MailOutlined,
  GlobalOutlined,
  EnvironmentOutlined,
} from "@ant-design/icons";

export default function TermsCondition() {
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
            <FileTextOutlined className="text-red-600" />
            <span>Legal Agreement</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-950 tracking-tight">
            Terms and Conditions – MadoseMedia
          </h1>

          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <span className="font-bold text-slate-700">Last Updated:</span>
            <span>August 17, 2026</span>
          </div>

          <div className="text-slate-600 text-sm leading-relaxed space-y-3 pt-2">
            <p>
              Welcome to <strong>MadoseMedia</strong>. These Terms and Conditions (“Terms”) govern your access to and use of the MadoseMedia website, influencer-brand marketplace, applications, and related services (collectively, the “Services”).
            </p>
            <p>
              By accessing or using our Services as a brand, influencer/creator, agency, or visitor, you agree to be bound by these Terms and our Privacy Policy. If you do not agree to these Terms, please do not use our Services.
            </p>
          </div>
        </div>

        {/* Continuous Policy Details */}
        <div className="space-y-10 text-slate-700 text-sm leading-relaxed">

          {/* 1. Eligibility & Account Registration */}
          <section className="space-y-3">
            <h2 className="text-xl font-extrabold text-slate-950 border-b border-slate-200 pb-2">
              1. Eligibility & Account Registration
            </h2>
            <p>
              To use MadoseMedia, you must be at least 18 years of age or possess legal parental/guardian authorization where permitted by local law. You agree to:
            </p>
            <ul className="list-disc list-inside space-y-1.5 pl-2 text-slate-600">
              <li>Provide accurate, current, and complete registration information.</li>
              <li>Maintain the security and confidentiality of your login credentials.</li>
              <li>Promptly update your account details if any changes occur.</li>
              <li>Accept responsibility for all activities that occur under your account.</li>
            </ul>
          </section>

          {/* 2. Platform Role & Marketplace Model */}
          <section className="space-y-3">
            <h2 className="text-xl font-extrabold text-slate-950 border-b border-slate-200 pb-2">
              2. Platform Role & Marketplace Model
            </h2>
            <p>
              MadoseMedia functions as an intermediary collaboration platform connecting commercial brands and independent content creators. Unless explicitly agreed in a separate written contract:
            </p>
            <ul className="list-disc list-inside space-y-1.5 pl-2 text-slate-600">
              <li>Creators operate as independent contractors, not as employees, agents, or partners of MadoseMedia.</li>
              <li>Brands and creators enter into direct mutual agreements regarding campaign deliverables, timelines, and compensation.</li>
              <li>MadoseMedia provides technology, verification, escrow tracking, and workflow facilitation tools.</li>
            </ul>
          </section>

          {/* 3. Creator Responsibilities & Deliverables */}
          <section className="space-y-3">
            <h2 className="text-xl font-extrabold text-slate-950 border-b border-slate-200 pb-2">
              3. Creator Responsibilities & Deliverables
            </h2>
            <p>Creators participating in campaigns agree to:</p>
            <ul className="list-disc list-inside space-y-1.5 pl-2 text-slate-600">
              <li>Deliver original, high-quality content that adheres to agreed campaign briefs and schedules.</li>
              <li>Maintain authentic social channels with genuine organic followers and legitimate engagement.</li>
              <li>Include prominent, unambiguous sponsorship disclosures (e.g., #ad, #sponsored) in compliance with applicable advertising laws.</li>
              <li>Refrain from deleting, archiving, or altering sponsored posts during agreed campaign exclusivity or duration windows.</li>
            </ul>
          </section>

          {/* 4. Brand Responsibilities & Campaign Briefs */}
          <section className="space-y-3">
            <h2 className="text-xl font-extrabold text-slate-950 border-b border-slate-200 pb-2">
              4. Brand Responsibilities & Campaign Briefs
            </h2>
            <p>Brands publishing campaigns or contracting creators agree to:</p>
            <ul className="list-disc list-inside space-y-1.5 pl-2 text-slate-600">
              <li>Provide clear, truthful, and lawful campaign instructions and product information.</li>
              <li>Review creator submissions promptly within the platform’s designated review timeframes.</li>
              <li>Fulfill contracted financial obligations and release agreed payments upon deliverable satisfaction.</li>
              <li>Ensure products, services, and claims advertised comply with all relevant consumer protection standards.</li>
            </ul>
          </section>

          {/* 5. Payments, Pricing & Escrow Releases */}
          <section className="space-y-3">
            <h2 className="text-xl font-extrabold text-slate-950 border-b border-slate-200 pb-2">
              5. Payments, Pricing & Escrow Releases
            </h2>
            <p>
              All campaign payments and creator compensations processed through MadoseMedia are governed by the following rules:
            </p>
            <ul className="list-disc list-inside space-y-1.5 pl-2 text-slate-600">
              <li><strong>Agreed Compensation:</strong> Deals reflect the agreed amount fixed between brand and creator during proposal acceptance.</li>
              <li><strong>Payment Release:</strong> Funds are released directly to creator balances once deliverables are approved by the brand or verified upon milestone completion.</li>
              <li><strong>Taxes:</strong> Users are solely responsible for identifying and paying all applicable local, state, and federal taxes arising from platform transactions.</li>
            </ul>
          </section>

          {/* 6. Intellectual Property & Content Rights */}
          <section className="space-y-3">
            <h2 className="text-xl font-extrabold text-slate-950 border-b border-slate-200 pb-2">
              6. Intellectual Property & Content Rights
            </h2>
            <p>
              <strong>Creator Ownership:</strong> Creators retain the underlying copyright to their original content unless an explicit full intellectual property buyout is contracted in writing.
            </p>
            <p>
              <strong>Brand Usage License:</strong> By completing a sponsored campaign, the creator grants the brand a non-exclusive, worldwide license to repost, promote, and showcase the submitted content across digital channels as specified in the campaign brief.
            </p>
            <p>
              <strong>MadoseMedia Platform License:</strong> Users grant MadoseMedia a royalty-free license to display portfolio snippets, usernames, and case studies for promotional and marketing purposes.
            </p>
          </section>

          {/* 7. Prohibited Conduct */}
          <section className="space-y-3">
            <h2 className="text-xl font-extrabold text-slate-950 border-b border-slate-200 pb-2">
              7. Prohibited Conduct
            </h2>
            <p>When using MadoseMedia, you agree NOT to:</p>
            <ul className="list-disc list-inside space-y-1.5 pl-2 text-slate-600">
              <li>Use bots, automated scripts, fake follower farms, or engagement manipulation techniques.</li>
              <li>Circumvent the platform to evade agreed fees or payment protections.</li>
              <li>Post false, defamatory, infringing, adult-rated, or unlawful materials.</li>
              <li>Interfere with, compromise, or disrupt platform servers, security, or databases.</li>
            </ul>
          </section>

          {/* 8. Termination & Suspension */}
          <section className="space-y-3">
            <h2 className="text-xl font-extrabold text-slate-950 border-b border-slate-200 pb-2">
              8. Termination & Suspension
            </h2>
            <p>
              MadoseMedia reserves the right to suspend or terminate your account at our discretion if you violate these Terms, engage in fraudulent behavior, or compromise platform integrity. You may close your account at any time, subject to completing active contracts.
            </p>
          </section>

          {/* 9. Disclaimers & Limitation of Liability */}
          <section className="space-y-3">
            <h2 className="text-xl font-extrabold text-slate-950 border-b border-slate-200 pb-2">
              9. Disclaimers & Limitation of Liability
            </h2>
            <p>
              The Services are provided on an “AS IS” and “AS AVAILABLE” basis. MadoseMedia makes no warranties regarding guaranteed campaign sales, viral engagement, or uninterrupted service. To the fullest extent permitted by law, MadoseMedia shall not be liable for indirect, incidental, punitive, or consequential damages.
            </p>
          </section>

          {/* 10. Governing Law & Dispute Resolution */}
          <section className="space-y-3">
            <h2 className="text-xl font-extrabold text-slate-950 border-b border-slate-200 pb-2">
              10. Governing Law & Dispute Resolution
            </h2>
            <p>
              These Terms shall be governed by and construed in accordance with applicable laws, without regard to conflict of law principles. Parties agree to attempt amicable resolution of any disputes prior to initiating formal arbitration or litigation.
            </p>
          </section>

          {/* 11. Contact Information */}
          <section className="space-y-3 pt-4 border-t border-slate-200">
            <h2 className="text-xl font-extrabold text-slate-950">
              11. Contact Information
            </h2>
            <p>
              If you have any questions or legal inquiries regarding these Terms and Conditions, please contact us:
            </p>

            <div className="p-5 rounded-2xl bg-slate-900 text-white space-y-2">
              <div className="font-extrabold text-base text-white">MadoseMedia Legal Department</div>
              <div className="space-y-1 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <MailOutlined className="text-red-400" />
                  <span>Email: <a href="mailto:legal@madose.io" className="text-white hover:underline font-semibold">legal@madose.io</a> • <a href="mailto:support@madose.io" className="text-white hover:underline font-semibold">support@madose.io</a></span>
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
          <Link to="/terms-condition" className="text-red-600 font-bold">Terms & Condition</Link>
          <span>•</span>
          <Link to="/disclosure" className="hover:text-slate-700">Disclosure</Link>
        </div>
      </footer>
    </div>
  );
}
