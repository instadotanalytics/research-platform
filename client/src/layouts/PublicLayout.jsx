import React from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Mail,
  Phone,
  MapPin,
  BookOpen,
  Award,
  ShieldCheck,
  CalendarDays,
  Megaphone,
  Users,
  Globe,
  ExternalLink,
  FileCheck2,
  Sparkles,
} from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo';
import SmartHeader from '../components/common/SmartHeader';
import ReadingLibraryDrawer from '../components/research/ReadingLibraryDrawer';
import { useSite } from '../context/SiteContext';
import { useReadingList } from '../context/ReadingListContext';
import { htmlToPlainText } from '../utils/format';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/research', label: 'Research Papers' },
  { to: '/journals', label: 'Journals' },
  { to: '/blogs', label: 'Blogs' },
  { to: '/editorial-board', label: 'Editorial Board' },
  { to: '/contact', label: 'Contact' },
];

const academyMenuItems = [
  { to: '/ai-assistant', label: 'AI Research Assistant', desc: 'Gemini-powered summaries, Q&A & citations', icon: Sparkles },
  { to: '/authors', label: 'Contributing Authors', desc: 'Scholarly directory & profiles', icon: Users },
  { to: '/publication-guidelines', label: 'Publication Guidelines', desc: 'Manuscript & formatting rules', icon: BookOpen },
  { to: '/publication-process', label: 'Publication Process', desc: 'Submission to archival release', icon: FileCheck2 },
  { to: '/peer-review-policy', label: 'Peer Review Policy', desc: 'Editorial quality standards', icon: ShieldCheck },
  { to: '/events', label: 'Conferences & Events', desc: 'Symposia & scholarly workshops', icon: CalendarDays },
  { to: '/announcements', label: 'Announcements', desc: 'Calls for papers & notices', icon: Megaphone },
];

const defaultPublicationLinks = [
  { label: 'Research Papers', to: '/research' },
  { label: 'Academic Journals', to: '/journals' },
  { label: 'Contributing Authors', to: '/authors' },
  { label: 'Editorial Board', to: '/editorial-board' },
  { label: 'Blogs & Perspectives', to: '/blogs' },
];

const defaultResourceLinks = [
  { label: 'Submit Research Paper', to: '/submit' },
  { label: 'Track Submission', to: '/track-submission' },
  { label: 'Publication Guidelines', to: '/publication-guidelines' },
  { label: 'Research Ethics', to: '/research-ethics' },
  { label: 'Peer Review Policy', to: '/peer-review-policy' },
  { label: 'Publication Process', to: '/publication-process' },
];

const PublicLayout = () => {
  const { settings } = useSite();
  const { savedPapers, setDrawerOpen } = useReadingList();
  const navigate = useNavigate();
  const location = useLocation();
  const prefersReduced = useReducedMotion();

  const orgName = htmlToPlainText(settings?.organizationName || 'Meridian Press & Research Institute');
  const footer = settings?.footer || {};
  const publicationLinks =
    footer.publicationLinks?.length > 0 ? footer.publicationLinks : defaultPublicationLinks;
  const resourceLinks =
    footer.resourceLinks?.length > 0 ? footer.resourceLinks : defaultResourceLinks;

  const socialEntries = [
    { key: 'orcid', label: 'ORCID', url: settings?.socialLinks?.orcid },
    { key: 'linkedin', label: 'LinkedIn', url: settings?.socialLinks?.linkedin },
    { key: 'twitter', label: 'X / Twitter', url: settings?.socialLinks?.twitter },
    { key: 'googleScholar', label: 'Google Scholar', url: settings?.socialLinks?.googleScholar },
  ].filter((s) => s.url && s.url.trim());

  const handleSearchNavigate = (queryText) => {
    navigate(`/search?q=${encodeURIComponent(queryText)}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F3] text-[#17191D] relative overflow-x-hidden">
      <SmartHeader
        settings={settings}
        orgName={orgName}
        navLinks={navLinks}
        academyMenuItems={academyMenuItems}
        savedCount={savedPapers.length}
        onOpenLibrary={() => setDrawerOpen(true)}
        pathname={location.pathname}
        onSearchNavigate={handleSearchNavigate}
      />

      {/* Main Content */}
      <main className="flex-1 relative z-10 pb-14">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={prefersReduced ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Dynamic Footer Reflecting Admin Footer & Website Settings */}
      <footer className="relative z-10 bg-[#EEEDE9] border-t border-[#DCDDDF] mt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            <div>
              <Link to="/" className="inline-block no-underline">
                <BrandLogo
                  logoUrl={settings?.logoUrl}
                  orgName={settings?.shortName === 'MPRI' ? 'Meridian Press' : settings?.organizationName || 'Meridian Press'}
                  subtitle="Research Institute"
                  size="footer"
                />
              </Link>
              <p className="mt-4 text-[14.5px] font-normal leading-[1.75] text-[#777777]">
                {htmlToPlainText(
                  footer.description ||
                    settings?.description ||
                    'An independent scholarly publishing and academic research institute supporting open-access knowledge dissemination worldwide.'
                )}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-2 text-[11px] font-medium text-[#17191D]">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFFFFF] shadow-editorial-sm">
                  <Award className="w-3.5 h-3.5 text-[#256FA3]" /> Open Scholarship
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFFFFF] shadow-editorial-sm">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#256FA3]" /> Ethical Standards
                </span>
              </div>
              {footer.showSocialLinks !== false && socialEntries.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {socialEntries.map((s) => (
                    <a
                      key={s.key}
                      href={s.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FFFFFF] text-[11.5px] font-medium text-[#17191D] hover:bg-[#256FA3] hover:text-[#FFFFFF] shadow-editorial-sm transition-colors no-underline"
                    >
                      <Globe className="w-3 h-3" />
                      <span>{s.label}</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-[#17191D] mb-4">
                Publications
              </h3>
              <ul className="space-y-2.5 text-[14px] font-normal text-[#777777]">
                {publicationLinks.map((lnk, idx) => (
                  <li key={`${lnk.to}-${idx}`}>
                    <Link to={lnk.to || '/'} className="hover:text-[#256FA3] transition-colors no-underline">
                      {lnk.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-[#17191D] mb-4">
                Author Resources
              </h3>
              <ul className="space-y-2.5 text-[14px] font-normal text-[#777777]">
                {resourceLinks.map((lnk, idx) => (
                  <li key={`${lnk.to}-${idx}`}>
                    <Link to={lnk.to || '/'} className="hover:text-[#256FA3] transition-colors no-underline">
                      {lnk.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-[#17191D] mb-4">
                Institutional Office
              </h3>
              {footer.showContactInfo !== false && (
                <ul className="space-y-3 text-[14px] font-normal text-[#777777]">
                  <li className="flex items-start gap-2.5">
                    <Mail className="w-4 h-4 text-[#256FA3] shrink-0 mt-1" />
                    <span>{settings?.email || 'editorial@meridianresearch.org'}</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Phone className="w-4 h-4 text-[#256FA3] shrink-0 mt-1" />
                    <span>{settings?.phone || '+1 (617) 555-0194'}</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#256FA3] shrink-0 mt-1" />
                    <span>{settings?.address || '240 Scholarly Way, Suite 400, Cambridge, MA 02138'}</span>
                  </li>
                </ul>
              )}
              <div className="mt-5 flex flex-wrap gap-4 text-xs font-medium">
                <Link to="/privacy-policy" className="text-[#17191D] hover:text-[#256FA3] transition-colors no-underline">
                  Privacy Policy
                </Link>
                <Link to="/terms" className="text-[#17191D] hover:text-[#256FA3] transition-colors no-underline">
                  Terms &amp; Conditions
                </Link>
                <Link to="/faqs" className="text-[#17191D] hover:text-[#256FA3] transition-colors no-underline">
                  FAQs
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-[#DCDDDF] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-normal text-[#777777]">
            <p>
              {footer.copyrightText && footer.copyrightText.trim()
                ? htmlToPlainText(footer.copyrightText)
                : `© ${new Date().getFullYear()} ${orgName}. All rights reserved.`}
            </p>
            <Link to="/admin/login" className="text-[#17191D] hover:text-[#256FA3] font-medium transition-colors no-underline">
              Editorial Console
            </Link>
          </div>
        </div>
      </footer>
      <ReadingLibraryDrawer />
      {location.pathname !== '/ai-assistant' &&
        settings?.aiAssistant?.enabled !== false &&
        settings?.aiAssistant?.allowPublicAccess !== false && (
          <Link
            to="/ai-assistant"
            aria-label="Open AI Research Assistant"
            className="fixed bottom-4 left-4 sm:bottom-5 sm:left-5 z-40 btn-accent inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-full text-xs font-medium shadow-editorial-hover no-underline"
          >
            <Sparkles className="w-4 h-4" />
            <span className="hidden sm:inline">AI Research Assistant</span>
          </Link>
        )}
    </div>
  );
};

export default PublicLayout;
