import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { SiteProvider } from './context/SiteContext';
import { AuthProvider } from './context/AuthContext';
import { ReadingListProvider } from './context/ReadingListContext';
import { ToastProvider } from './context/ToastContext';
import PublicLayout from './layouts/PublicLayout';
import AdminLayout from './layouts/AdminLayout';
import ProtectedAdminRoute from './routes/ProtectedAdminRoute';
import ScrollToTop from './components/common/ScrollToTop';
import TawkToWidget from './components/common/TawkToWidget';

// Primary landing kept fast; secondary public & admin routes code-split via React.lazy
import HomePage from './pages/public/HomePage';

const ResearchCatalogPage = lazy(() => import('./pages/public/ResearchCatalogPage'));
const ResearchDetailPage = lazy(() => import('./pages/public/ResearchDetailPage'));
const SubmitPaperPage = lazy(() => import('./pages/public/SubmitPaperPage'));
const TrackSubmissionPage = lazy(() => import('./pages/public/TrackSubmissionPage'));
const JournalsPage = lazy(() => import('./pages/public/JournalsPage'));
const JournalDetailPage = lazy(() => import('./pages/public/JournalDetailPage'));
const AuthorsPage = lazy(() => import('./pages/public/AuthorsPage'));
const EditorialBoardPage = lazy(() => import('./pages/public/EditorialBoardPage'));
const BlogsPage = lazy(() => import('./pages/public/BlogsPage'));
const BlogDetailPage = lazy(() => import('./pages/public/BlogDetailPage'));
const GlobalSearchPage = lazy(() => import('./pages/public/GlobalSearchPage'));
const AnnouncementsPage = lazy(() => import('./pages/public/AnnouncementsPage'));
const EventsPage = lazy(() => import('./pages/public/EventsPage'));
const PolicyPage = lazy(() => import('./pages/public/PolicyPage'));
const FaqsPage = lazy(() => import('./pages/public/FaqsPage'));
const ContactPage = lazy(() => import('./pages/public/ContactPage'));
const AiAssistantPage = lazy(() => import('./pages/public/AiAssistantPage'));

// Lazy-loaded Admin Console Modules
const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const AdminPapersPage = lazy(() => import('./pages/admin/AdminPapersPage'));
const AdminPaperFormPage = lazy(() => import('./pages/admin/AdminPaperFormPage'));
const AdminSubmissionsPage = lazy(() => import('./pages/admin/AdminSubmissionsPage'));
const AdminJournalsPage = lazy(() => import('./pages/admin/AdminJournalsPage'));
const AdminBlogsPage = lazy(() => import('./pages/admin/AdminBlogsPage'));
const AdminAiSettingsPage = lazy(() => import('./pages/admin/AdminAiSettingsPage'));
const AdminLiveChatPage = lazy(() => import('./pages/admin/AdminLiveChatPage'));

const AdminCategoriesPage = lazy(() =>
  import('./pages/admin/AdminTaxonomyPages').then((m) => ({ default: m.AdminCategoriesPage }))
);
const AdminAuthorsPage = lazy(() =>
  import('./pages/admin/AdminTaxonomyPages').then((m) => ({ default: m.AdminAuthorsPage }))
);
const AdminEditorialBoardPage = lazy(() =>
  import('./pages/admin/AdminTaxonomyPages').then((m) => ({ default: m.AdminEditorialBoardPage }))
);
const AdminAnnouncementsPage = lazy(() =>
  import('./pages/admin/AdminEngagementPages').then((m) => ({ default: m.AdminAnnouncementsPage }))
);
const AdminEventsPage = lazy(() =>
  import('./pages/admin/AdminEngagementPages').then((m) => ({ default: m.AdminEventsPage }))
);
const AdminMessagesPage = lazy(() =>
  import('./pages/admin/AdminEngagementPages').then((m) => ({ default: m.AdminMessagesPage }))
);
const AdminSubscribersPage = lazy(() =>
  import('./pages/admin/AdminEngagementPages').then((m) => ({ default: m.AdminSubscribersPage }))
);
const AdminWebsitePagesPage = lazy(() =>
  import('./pages/admin/AdminSettingsPages').then((m) => ({ default: m.AdminWebsitePagesPage }))
);
const AdminSeoSettingsPage = lazy(() =>
  import('./pages/admin/AdminSettingsPages').then((m) => ({ default: m.AdminSeoSettingsPage }))
);
const AdminMediaLibraryPage = lazy(() =>
  import('./pages/admin/AdminSettingsPages').then((m) => ({ default: m.AdminMediaLibraryPage }))
);
const AdminWebsiteSettingsPage = lazy(() =>
  import('./pages/admin/AdminSettingsPages').then((m) => ({ default: m.AdminWebsiteSettingsPage }))
);
const AdminProfilePage = lazy(() =>
  import('./pages/admin/AdminSettingsPages').then((m) => ({ default: m.AdminProfilePage }))
);

const RouteFallback = () => (
  <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
    <div className="bg-[#FFFFFF] rounded-2xl p-12 text-center shadow-editorial animate-pulse">
      <div className="w-12 h-12 rounded-xl bg-[#EEEDE9] mx-auto mb-4" />
      <div className="h-3.5 w-48 bg-[#EEEDE9] rounded-full mx-auto" />
    </div>
  </div>
);

function App() {
  return (
    <ToastProvider>
      <SiteProvider>
        <AuthProvider>
          <ReadingListProvider>
          <BrowserRouter>
          <ScrollToTop />
          <TawkToWidget />
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              {/* Public Website Routes */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/research" element={<ResearchCatalogPage />} />
                <Route path="/research/:slug" element={<ResearchDetailPage />} />
                <Route path="/journals" element={<JournalsPage />} />
                <Route path="/journals/:slug" element={<JournalDetailPage />} />
                <Route path="/submit" element={<SubmitPaperPage />} />
                <Route path="/track-submission" element={<TrackSubmissionPage />} />
                <Route path="/authors" element={<AuthorsPage />} />
                <Route path="/editorial-board" element={<EditorialBoardPage />} />
                <Route path="/blogs" element={<BlogsPage />} />
                <Route path="/blogs/:slug" element={<BlogDetailPage />} />
                <Route path="/announcements" element={<AnnouncementsPage />} />
                <Route path="/events" element={<EventsPage />} />
                <Route path="/faqs" element={<FaqsPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/search" element={<GlobalSearchPage />} />
                <Route path="/ai-assistant" element={<AiAssistantPage />} />

                {/* Dynamic Institutional & Policy Pages */}
                <Route
                  path="/about"
                  element={
                    <PolicyPage
                      pageKey="aboutUs"
                      title="About Us"
                      subtitle="Our scholarly mission, editorial independence, and commitment to international academic exchange."
                      canonicalPath="/about"
                    />
                  }
                />
                <Route
                  path="/publication-guidelines"
                  element={
                    <PolicyPage
                      pageKey="publicationGuidelines"
                      title="Publication Guidelines"
                      subtitle="Formatting, structural standards, and submission preparation for prospective authors."
                      canonicalPath="/publication-guidelines"
                    />
                  }
                />
                <Route
                  path="/research-ethics"
                  element={
                    <PolicyPage
                      pageKey="researchEthics"
                      title="Research Ethics Policy"
                      subtitle="Standards governing originality, data integrity, ethical approvals, and conflict disclosures."
                      canonicalPath="/research-ethics"
                    />
                  }
                />
                <Route
                  path="/peer-review-policy"
                  element={
                    <PolicyPage
                      pageKey="peerReviewPolicy"
                      title="Peer Review Policy"
                      subtitle="Transparent editorial screening, substantive evaluation, and final acceptance rules."
                      canonicalPath="/peer-review-policy"
                    />
                  }
                />
                <Route
                  path="/publication-process"
                  element={
                    <PolicyPage
                      pageKey="publicationProcess"
                      title="Publication Process"
                      subtitle="End-to-end manuscript lifecycle from initial submission to public archiving."
                      canonicalPath="/publication-process"
                    />
                  }
                />
                <Route
                  path="/privacy-policy"
                  element={
                    <PolicyPage
                      pageKey="privacyPolicy"
                      title="Privacy Policy"
                      subtitle="How we safeguard author, reviewer, and reader information."
                      canonicalPath="/privacy-policy"
                    />
                  }
                />
                <Route
                  path="/terms"
                  element={
                    <PolicyPage
                      pageKey="termsAndConditions"
                      title="Terms & Conditions"
                      subtitle="Terms governing access, intellectual property, and manuscript submissions."
                      canonicalPath="/terms"
                    />
                  }
                />
              </Route>

              {/* Admin Login (Isolated, No Public Registration) */}
              <Route path="/admin/login" element={<AdminLoginPage />} />

              {/* Protected Admin Console Routes */}
              <Route
                path="/admin"
                element={
                  <ProtectedAdminRoute>
                    <AdminLayout />
                  </ProtectedAdminRoute>
                }
              >
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboardPage />} />
                <Route path="papers" element={<AdminPapersPage />} />
                <Route path="papers/new" element={<AdminPaperFormPage />} />
                <Route path="papers/edit/:id" element={<AdminPaperFormPage />} />
                <Route path="published-papers" element={<AdminPapersPage publishedOnly />} />
                <Route path="submissions" element={<AdminSubmissionsPage />} />
                <Route path="categories" element={<AdminCategoriesPage />} />
                <Route path="authors" element={<AdminAuthorsPage />} />
                <Route path="journals" element={<AdminJournalsPage />} />
                <Route path="editorial-board" element={<AdminEditorialBoardPage />} />
                <Route path="blogs" element={<AdminBlogsPage />} />
                <Route path="announcements" element={<AdminAnnouncementsPage />} />
                <Route path="events" element={<AdminEventsPage />} />
                <Route path="messages" element={<AdminMessagesPage />} />
                <Route path="subscribers" element={<AdminSubscribersPage />} />
                <Route path="pages" element={<AdminWebsitePagesPage />} />
                <Route path="seo" element={<AdminSeoSettingsPage />} />
                <Route path="media" element={<AdminMediaLibraryPage />} />
                <Route path="ai-settings" element={<AdminAiSettingsPage />} />
                <Route path="live-chat" element={<AdminLiveChatPage />} />
                <Route path="settings" element={<AdminWebsiteSettingsPage />} />
                <Route path="profile" element={<AdminProfilePage />} />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
          </BrowserRouter>
          </ReadingListProvider>
        </AuthProvider>
      </SiteProvider>
    </ToastProvider>
  );
}

export default App;
