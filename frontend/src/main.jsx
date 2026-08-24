import { StrictMode, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router";

// Layout Wrappers
import AppInfluencer from "./AppInfluencer";
import AppBrand from "./AppBrand";
import AppAdmin from "./AppAdmin";
import ScrollToTop from "@components/ScrollToTop";

// Lazy-loaded Pages for optimal performance & code-splitting
const LandingPage = lazy(() => import("@pages/LandingPage"));
const Login = lazy(() => import("@pages/auth/Login"));
const Register = lazy(() => import("@pages/auth/Register"));
const PrivacyPolicy = lazy(() => import("@pages/PrivacyPolicy"));
const TermsCondition = lazy(() => import("@pages/TermsCondition"));
const Disclosure = lazy(() => import("@pages/Disclosure"));

// Influencer Portal Pages
const InfluencerDashboard = lazy(() => import("@pages/influencer/Dashboard"));
const InfluencerProfile = lazy(() => import("@pages/influencer/Profile"));
const InfluencerSettings = lazy(() => import("@pages/influencer/Settings"));
const InfluencerCampaigns = lazy(() => import("@pages/influencer/Campaings"));
const InfluencerApplications = lazy(
  () => import("@pages/influencer/Applications"),
);
const InfluencerCollaborations = lazy(
  () => import("@pages/influencer/Collaborations"),
);
const InfluencerCollaborationDetails = lazy(
  () => import("@pages/influencer/CollaborationDetails"),
);
const InfluencerPayments = lazy(() => import("@pages/influencer/Payments"));

// Brand Portal Pages
const BrandDashboard = lazy(() => import("@pages/brand/Dashboard"));
const CreateCampaign = lazy(() => import("@pages/brand/CreateCampaign"));
const Campaigns = lazy(() => import("@pages/brand/Campaigns"));
const DiscoverInfluencer = lazy(
  () => import("@pages/brand/DiscoverInfluencer"),
);
const InfluencerProfileView = lazy(
  () => import("@pages/brand/InfluencerProfileView"),
);
const CampaignApplications = lazy(
  () => import("@pages/brand/CampaignApplications"),
);
const BrandCollaborations = lazy(() => import("@pages/brand/Collaborations"));
const BrandCollaborationDetails = lazy(
  () => import("@pages/brand/CollaborationDetails"),
);
const BrandProfile = lazy(() => import("@pages/brand/Profile"));
const BrandSettings = lazy(() => import("@pages/brand/Settings"));
const BrandPayments = lazy(() => import("@pages/brand/Payments"));

// Admin Portal Pages
const AdminDashboard = lazy(() => import("@pages/admin/Dashboard"));
const AdminCampaigns = lazy(() => import("@pages/admin/Campaigns"));
const AdminBrands = lazy(() => import("@pages/admin/Brands"));
const AdminBrandDetails = lazy(() => import("@pages/admin/BrandDetails"));
const AdminInfluencers = lazy(() => import("@pages/admin/Influencers"));
const AdminInfluencerDetails = lazy(
  () => import("@pages/admin/InfluencerDetails"),
);
const AdminCollaborations = lazy(() => import("@pages/admin/Collaborations"));
const AdminPayments = lazy(() => import("@pages/admin/Payments"));
const AdminSettings = lazy(() => import("@pages/admin/Settings"));

// Loading Placeholder
const PageLoader = () => (
  <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center space-y-4">
    <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
    <span className="text-xs text-slate-400 font-medium tracking-wide">
      Loading...
    </span>
  </div>
);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <ScrollToTop />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public & Root Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms-condition" element={<TermsCondition />} />
          <Route path="/disclosure" element={<Disclosure />} />

          {/* Protected Routes wrapped in MainLayout */}
          <Route path="/influencer" element={<AppInfluencer />}>
            <Route index element={<InfluencerDashboard />} />
            <Route path="campaigns" element={<InfluencerCampaigns />} />
            <Route
              path="collaborations"
              element={<InfluencerCollaborations />}
            />
            <Route
              path="collaborations/:id"
              element={<InfluencerCollaborationDetails />}
            />
            <Route path="applications" element={<InfluencerApplications />} />
            <Route path="payments" element={<InfluencerPayments />} />
            <Route path="profile" element={<InfluencerProfile />} />
            <Route path="settings" element={<InfluencerSettings />} />
          </Route>

          <Route path="/brand" element={<AppBrand />}>
            <Route index element={<BrandDashboard />} />
            <Route path="create-campaign" element={<CreateCampaign />} />
            <Route path="my-campaigns" element={<Campaigns />} />
            <Route path="applications" element={<CampaignApplications />} />
            <Route
              path="campaigns/applications"
              element={<CampaignApplications />}
            />
            <Route path="collaborations" element={<BrandCollaborations />} />
            <Route
              path="collaborations/:id"
              element={<BrandCollaborationDetails />}
            />
            <Route path="influencers" element={<DiscoverInfluencer />} />
            <Route path="influencers/:id" element={<InfluencerProfileView />} />
            <Route path="payments" element={<BrandPayments />} />
            <Route path="profile" element={<BrandProfile />} />
            <Route path="settings" element={<BrandSettings />} />
          </Route>

          <Route path="/admin" element={<AppAdmin />}>
            <Route index element={<AdminDashboard />} />
            <Route path="campaigns" element={<AdminCampaigns />} />
            <Route path="brands" element={<AdminBrands />} />
            <Route path="brands/:id" element={<AdminBrandDetails />} />
            <Route path="influencers" element={<AdminInfluencers />} />
            <Route
              path="influencers/:id"
              element={<AdminInfluencerDetails />}
            />
            <Route path="collaborations" element={<AdminCollaborations />} />
            <Route path="payments" element={<AdminPayments />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>

          {/* Fallback Catch-All */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  </StrictMode>,
);
