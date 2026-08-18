import React from "react";
import { Link } from "react-router";
import {
  SafetyCertificateOutlined,
  ArrowLeftOutlined,
  MailOutlined,
  GlobalOutlined,
  EnvironmentOutlined,
} from "@ant-design/icons";

export default function PrivacyPolicy() {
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

      {/* Main Container - Clean, Minimal Single Column Document */}
      <main className="w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-14 flex-1 space-y-8">
        
        {/* Document Header Card */}
        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-10 shadow-xs relative overflow-hidden space-y-4">
          <div className="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-red-600 via-rose-600 to-red-500" />

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200/80 text-xs font-bold shadow-2xs">
            <SafetyCertificateOutlined className="text-red-600" />
            <span>Legal & Compliance</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
            Privacy Policy – MadoseMedia
          </h1>

          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 border-b border-slate-100 pb-4">
            <span className="font-bold text-slate-700">Last Updated:</span>
            <span>August 17, 2026</span>
          </div>

          <div className="prose prose-slate max-w-none text-slate-600 text-sm leading-relaxed space-y-4 font-normal">
            <p>
              Thank you for visiting <strong>MadoseMedia</strong>. We value your privacy and are committed to protecting the personal information you share with us. Our users, creators, brands, and partners are at the heart of everything we do, and we strive to provide a safe, transparent, and reliable experience on our platform.
            </p>
            <p>
              This Privacy Policy explains what information we collect, why we collect it, how we use it, when we may share it, and the choices available to you regarding your personal information.
            </p>
            <p>
              By accessing or using the MadoseMedia website, platform, applications, or services (collectively, the <strong>“Services”</strong>), you acknowledge that you have read and understood this Privacy Policy. Your use of our Services constitutes your acceptance of this Privacy Policy and any updates we may make to it.
            </p>
            <p>
              If you have questions or concerns regarding this Privacy Policy or our privacy practices, please contact us at <a href="mailto:privacy@madose.io" className="text-red-600 font-semibold hover:underline">privacy@madose.io</a>.
            </p>
          </div>
        </div>

        {/* Full Document Body Card */}
        <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-10 shadow-xs space-y-8 text-slate-700 text-sm leading-relaxed">

          {/* 1. Information We Collect */}
          <section className="space-y-4">
            <h2 className="text-xl font-extrabold text-slate-950 border-b border-slate-100 pb-2">
              1. Information We Collect
            </h2>

            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Information You Provide to Us</h3>
              <p>
                You may provide personal information when you create an account, register as a creator or brand, use our Services, contact us, participate in campaigns, submit content, or otherwise interact with MadoseMedia.
              </p>
              <p>Depending on how you use our platform, we may collect information such as:</p>
              <ul className="list-disc list-inside space-y-1.5 pl-2 text-slate-600">
                <li>Full name</li>
                <li>Email address</li>
                <li>Mobile or telephone number</li>
                <li>Residential, business, billing, or shipping address</li>
                <li>Date of birth or age, where required</li>
                <li>Gender, where voluntarily provided</li>
                <li>Profile photograph</li>
                <li>Social media usernames, profile information, and public social media data</li>
                <li>Creator/influencer profile information</li>
                <li>Audience and engagement statistics</li>
                <li>Content, posts, photographs, videos, and other materials you submit</li>
                <li>Brand, business, company, or agency information</li>
                <li>Payment and billing information</li>
                <li>Tax or invoicing information where required</li>
                <li>Campaign preferences and interests</li>
                <li>Communication preferences</li>
                <li>Information you provide when contacting customer support</li>
              </ul>
              <p className="text-xs text-slate-500 italic">
                You should only provide information that you have the right to provide to us.
              </p>
            </div>

            <div className="space-y-3 pt-3 border-t border-slate-100/80">
              <h3 className="text-sm font-bold text-slate-900">Information Collected Automatically</h3>
              <p>
                When you visit or use MadoseMedia, certain information may automatically be collected through cookies, pixels, web beacons, server logs, and similar technologies.
              </p>
              <p>This may include:</p>
              <ul className="list-disc list-inside space-y-1.5 pl-2 text-slate-600">
                <li>IP address</li>
                <li>Browser type and version</li>
                <li>Device type and operating system</li>
                <li>Approximate location</li>
                <li>Pages visited and features used</li>
                <li>Date, time of visits, and time spent on the platform</li>
                <li>Referring website or source</li>
                <li>Interaction with advertisements or campaigns</li>
                <li>Device identifiers and technical information</li>
              </ul>
              <p>We use this information to operate, secure, analyze, and improve our platform and Services.</p>
            </div>
          </section>

          {/* 2. How We Use Your Information */}
          <section className="space-y-4 pt-4 border-t border-slate-100">
            <h2 className="text-xl font-extrabold text-slate-950 border-b border-slate-100 pb-2">
              2. How We Use Your Information
            </h2>
            <p>MadoseMedia may use the information we collect to:</p>
            <ul className="list-disc list-inside space-y-1.5 pl-2 text-slate-600">
              <li>Create and manage your account</li>
              <li>Provide and operate our Services</li>
              <li>Connect brands, creators, influencers, agencies, and other platform participants</li>
              <li>Facilitate influencer marketing campaigns</li>
              <li>Match creators with relevant brands and campaigns</li>
              <li>Process campaign participation and payments</li>
              <li>Verify accounts and information</li>
              <li>Communicate with you regarding campaigns, services, transactions, and account activity</li>
              <li>Respond to questions, requests, and customer-support inquiries</li>
              <li>Improve our website, platform, products, and Services</li>
              <li>Personalize your experience</li>
              <li>Understand platform usage, customer preferences, and trends</li>
              <li>Measure campaign and platform performance</li>
              <li>Detect, prevent, and investigate fraud, abuse, unauthorized activity, and security incidents</li>
              <li>Maintain the safety and integrity of our platform</li>
              <li>Comply with applicable laws, regulations, and legal requirements</li>
              <li>Enforce our Terms of Service and other agreements</li>
              <li>Send marketing and promotional communications where permitted by law and consistent with your preferences</li>
            </ul>
            <p>
              We may also use aggregated or de-identified information for research, analytics, reporting, product development, and other legitimate business purposes.
            </p>
          </section>

          {/* 3. Influencer and Social Media Information */}
          <section className="space-y-4 pt-4 border-t border-slate-100">
            <h2 className="text-xl font-extrabold text-slate-950 border-b border-slate-100 pb-2">
              3. Influencer and Social Media Information
            </h2>
            <p>
              MadoseMedia is an influencer marketing platform. If you choose to connect your social media accounts or provide social media information, we may collect and process information that is made available through those accounts or authorized integrations.
            </p>
            <p>Depending on the platform and permissions you grant, this may include:</p>
            <ul className="list-disc list-inside space-y-1.5 pl-2 text-slate-600">
              <li>Social media profile information, username, and profile URL</li>
              <li>Public posts and content</li>
              <li>Follower and following information</li>
              <li>Engagement statistics (likes, comments, views, reach, impressions)</li>
              <li>Audience demographics or insights, where legally and technically available</li>
              <li>Campaign-related performance data</li>
            </ul>
            <p>
              We use this information to help creators showcase their profiles, help brands discover suitable creators, evaluate campaign performance, and provide relevant Services. You can disconnect or revoke access to a connected social media account where supported by the applicable platform.
            </p>
          </section>

          {/* 4. How We Share Your Information */}
          <section className="space-y-4 pt-4 border-t border-slate-100">
            <h2 className="text-xl font-extrabold text-slate-950 border-b border-slate-100 pb-2">
              4. How We Share Your Information
            </h2>
            <div className="p-3.5 rounded-xl bg-emerald-50 text-emerald-800 font-bold text-xs border border-emerald-200">
              We do not sell your personal information to third parties.
            </div>
            <p>We may share information in the following circumstances:</p>

            <div className="space-y-3 pl-2">
              <div>
                <h4 className="font-bold text-slate-900">4.1 Brands, Creators, and Campaign Participants</h4>
                <p className="text-slate-600 text-xs mt-1">
                  To provide our influencer marketing Services, certain information may be shared with relevant brands, creators, agencies, or campaign partners. For example, when a creator participates in a campaign, information contained in the creator's MadoseMedia profile may be made available to the relevant brand. Similarly, campaign-related information may be shared with creators to evaluate opportunities.
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900">4.2 Service Providers</h4>
                <p className="text-slate-600 text-xs mt-1">
                  We may work with trusted third-party service providers that help operate our platform, including cloud hosting, payment processing, analytics, customer support, fraud prevention, and security services. These providers receive access to information only where reasonably necessary to perform services on our behalf.
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900">4.3 Legal and Regulatory Requirements</h4>
                <p className="text-slate-600 text-xs mt-1">
                  We may disclose information when reasonably necessary to comply with applicable laws, court orders, legal processes, or to protect the safety, rights, and property of MadoseMedia and our users.
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900">4.4 Business Transfers</h4>
                <p className="text-slate-600 text-xs mt-1">
                  If MadoseMedia is involved in a merger, acquisition, restructuring, sale of assets, or bankruptcy, personal information may be transferred as part of that transaction, subject to applicable law.
                </p>
              </div>
            </div>
          </section>

          {/* 5. Aggregated and De-Identified Information */}
          <section className="space-y-3 pt-4 border-t border-slate-100">
            <h2 className="text-xl font-extrabold text-slate-950 border-b border-slate-100 pb-2">
              5. Aggregated and De-Identified Information
            </h2>
            <p>
              We may create aggregated, anonymized, or de-identified information that cannot reasonably be used to identify you individually. We may use this information for platform analytics, market research, campaign reporting, business intelligence, product development, and measuring trends. Where permitted by law, we may share aggregated information with third parties.
            </p>
          </section>

          {/* 6. IP Addresses and Technical Information */}
          <section className="space-y-3 pt-4 border-t border-slate-100">
            <h2 className="text-xl font-extrabold text-slate-950 border-b border-slate-100 pb-2">
              6. IP Addresses and Technical Information
            </h2>
            <p>
              MadoseMedia may collect IP addresses and technical information to maintain and secure our platform, diagnose technical problems, analyze traffic, understand demographic trends, detect fraud, and improve the user experience.
            </p>
          </section>

          {/* 7. Cookies and Similar Technologies */}
          <section className="space-y-3 pt-4 border-t border-slate-100">
            <h2 className="text-xl font-extrabold text-slate-950 border-b border-slate-100 pb-2">
              7. Cookies and Similar Technologies
            </h2>
            <p>
              MadoseMedia may use cookies, web beacons, pixels, and server logs to keep you signed in, remember your preferences, understand interactions, analyze website traffic, and detect unauthorized activity. You may control cookies via browser settings, though disabling certain cookies may affect platform functionality.
            </p>
          </section>

          {/* 8. Information From Third Parties */}
          <section className="space-y-3 pt-4 border-t border-slate-100">
            <h2 className="text-xl font-extrabold text-slate-950 border-b border-slate-100 pb-2">
              8. Information From Third Parties
            </h2>
            <p>
              We may receive information about you from social media platforms, brands, agencies, marketing partners, and public sources where permitted by law, based on the permissions and settings you authorize.
            </p>
          </section>

          {/* 9. Information You Provide About Others */}
          <section className="space-y-3 pt-4 border-t border-slate-100">
            <h2 className="text-xl font-extrabold text-slate-950 border-b border-slate-100 pb-2">
              9. Information You Provide About Others
            </h2>
            <p>
              If you provide us with personal information about another person (such as a colleague or team contact), you represent that you have appropriate authority to provide that information.
            </p>
          </section>

          {/* 10. User-Generated Content and Public Profiles */}
          <section className="space-y-3 pt-4 border-t border-slate-100">
            <h2 className="text-xl font-extrabold text-slate-950 border-b border-slate-100 pb-2">
              10. User-Generated Content and Public Profiles
            </h2>
            <p>
              Information included in public creator profiles, campaign submissions, or public posts may be viewed and used by other platform participants. Please carefully consider what details you make publicly accessible.
            </p>
          </section>

          {/* 11. Testimonials, Reviews, and Customer Stories */}
          <section className="space-y-3 pt-4 border-t border-slate-100">
            <h2 className="text-xl font-extrabold text-slate-950 border-b border-slate-100 pb-2">
              11. Testimonials, Reviews, and Customer Stories
            </h2>
            <p>
              We may publish testimonials or case studies with appropriate permissions. To request the removal of a testimonial containing your information, contact us at <a href="mailto:privacy@madose.io" className="text-red-600 font-semibold hover:underline">privacy@madose.io</a>.
            </p>
          </section>

          {/* 12. Third-Party Websites and Services */}
          <section className="space-y-3 pt-4 border-t border-slate-100">
            <h2 className="text-xl font-extrabold text-slate-950 border-b border-slate-100 pb-2">
              12. Third-Party Websites and Services
            </h2>
            <p>
              Our platform may contain links to external third-party services whose privacy practices differ from ours. We encourage you to review their independent privacy policies.
            </p>
          </section>

          {/* 13. Data Security */}
          <section className="space-y-3 pt-4 border-t border-slate-100">
            <h2 className="text-xl font-extrabold text-slate-950 border-b border-slate-100 pb-2">
              13. Data Security
            </h2>
            <p>
              MadoseMedia implements administrative, technical, and organizational measures—including encryption, access controls, and infrastructure monitoring—to safeguard your personal information. While we work diligently to protect your data, no electronic transmission method is 100% secure.
            </p>
          </section>

          {/* 14. Retention of Information */}
          <section className="space-y-3 pt-4 border-t border-slate-100">
            <h2 className="text-xl font-extrabold text-slate-950 border-b border-slate-100 pb-2">
              14. Retention of Information
            </h2>
            <p>
              We retain personal information for as long as reasonably necessary to maintain your account, fulfill campaign transactions, comply with legal obligations, resolve disputes, and enforce agreements.
            </p>
          </section>

          {/* 15. Accessing, Correcting, or Deleting Your Information */}
          <section className="space-y-3 pt-4 border-t border-slate-100">
            <h2 className="text-xl font-extrabold text-slate-950 border-b border-slate-100 pb-2">
              15. Accessing, Correcting, or Deleting Your Information
            </h2>
            <p>Subject to applicable law, you may have the right to access, correct, delete, or restrict processing of your personal information, or request a copy. You can update profile information in your account settings or email us at <a href="mailto:privacy@madose.io" className="text-red-600 font-semibold hover:underline">privacy@madose.io</a>.</p>
          </section>

          {/* 16. Marketing Communications and Opt-Out */}
          <section className="space-y-3 pt-4 border-t border-slate-100">
            <h2 className="text-xl font-extrabold text-slate-950 border-b border-slate-100 pb-2">
              16. Marketing Communications and Opt-Out
            </h2>
            <p>
              You may opt out of promotional communications by clicking the <strong>“Unsubscribe”</strong> link in marketing emails or contacting us directly. Essential service notifications (e.g., transaction records and security alerts) will still be delivered.
            </p>
          </section>

          {/* 17. Children's Privacy */}
          <section className="space-y-3 pt-4 border-t border-slate-100">
            <h2 className="text-xl font-extrabold text-slate-950 border-b border-slate-100 pb-2">
              17. Children's Privacy
            </h2>
            <p>
              MadoseMedia does not knowingly collect personal information from children where prohibited by applicable law. Parents or guardians may contact us to request the deletion of such information.
            </p>
          </section>

          {/* 18. International Data Transfers */}
          <section className="space-y-3 pt-4 border-t border-slate-100">
            <h2 className="text-xl font-extrabold text-slate-950 border-b border-slate-100 pb-2">
              18. International Data Transfers
            </h2>
            <p>
              Your personal information may be processed and stored in countries outside your country of residence, subject to appropriate cross-border data protection safeguards.
            </p>
          </section>

          {/* 19. Changes to This Privacy Policy */}
          <section className="space-y-3 pt-4 border-t border-slate-100">
            <h2 className="text-xl font-extrabold text-slate-950 border-b border-slate-100 pb-2">
              19. Changes to This Privacy Policy
            </h2>
            <p>
              We may update this Privacy Policy periodically. When updates occur, the <strong>“Last Updated”</strong> date will be revised. Continued use of our Services constitutes acceptance of the updated terms.
            </p>
          </section>

          {/* 20. Contact Us */}
          <section className="space-y-4 pt-4 border-t border-slate-100">
            <h2 className="text-xl font-extrabold text-slate-950 border-b border-slate-100 pb-2">
              20. Contact Us
            </h2>
            <p>
              If you have questions, concerns, complaints, or requests regarding this Privacy Policy or how MadoseMedia handles personal information, please contact us:
            </p>

            <div className="p-5 rounded-2xl bg-slate-900 text-white space-y-3 shadow-xs">
              <div className="font-extrabold text-base text-white">MadoseMedia Legal & Privacy Team</div>
              <div className="space-y-1.5 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <MailOutlined className="text-red-400" />
                  <span>Email: <a href="mailto:privacy@madose.io" className="text-white hover:underline font-semibold">privacy@madose.io</a> • <a href="mailto:support@madose.io" className="text-white hover:underline font-semibold">support@madose.io</a></span>
                </div>
                <div className="flex items-center gap-2">
                  <GlobalOutlined className="text-red-400" />
                  <span>Website: <a href="https://madose.io" className="text-white hover:underline font-semibold">https://madose.io</a></span>
                </div>
                <div className="flex items-center gap-2">
                  <EnvironmentOutlined className="text-red-400" />
                  <span>Address: MadoseMedia Operations Center</span>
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
          <Link to="/privacy-policy" className="text-red-600 font-bold">Privacy Policy</Link>
          <span>•</span>
          <Link to="/login" className="hover:text-slate-700">Login</Link>
        </div>
      </footer>
    </div>
  );
}
