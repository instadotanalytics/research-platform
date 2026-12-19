import React, { useEffect, useState } from 'react';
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
  ArrowUpRight,
} from 'lucide-react';
import api from '../services/api';
import BrandLogo from '../components/common/BrandLogo';
import SmartImage from '../components/common/SmartImage';
import SmartHeader from '../components/common/SmartHeader';
import ReadingLibraryDrawer from '../components/research/ReadingLibraryDrawer';
import { useSite } from '../context/SiteContext';
import { useReadingList } from '../context/ReadingListContext';
import { htmlToPlainText, resolveAssetUrl } from '../utils/format';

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
  { label: 'Search Repository', to: '/search' },
];

const defaultResourceLinks = [
  { label: 'Submit Research Paper', to: '/submit' },
  { label: 'Track Submission', to: '/track-submission' },
  { label: 'AI Research Assistant', to: '/ai-assistant' },
  { label: 'Publication Guidelines', to: '/publication-guidelines' },
  { label: 'Research Ethics', to: '/research-ethics' },
  { label: 'Peer Review Policy', to: '/peer-review-policy' },
  { label: 'Publication Process', to: '/publication-process' },
];

const instituteLinks = [
  { label: 'About the Institute', to: '/about' },
  { label: 'Conferences & Events', to: '/events' },
  { label: 'Announcements & Calls', to: '/announcements' },
  { label: 'Research Disciplines', to: '/research' },
  { label: 'Frequently Asked Questions', to: '/faqs' },
  { label: 'Contact Editorial Office', to: '/contact' },
];

const PublicLayout = () => {
  const { settings, categories = [] } = useSite();
  const { savedPapers, setDrawerOpen } = useReadingList();
  const navigate = useNavigate();
  const location = useLocation();
  const prefersReduced = useReducedMotion();
  const [footerVisuals, setFooterVisuals] = useState([]);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      api.get('/public/papers', { params: { limit: 6, sort: 'newest' } }),
      api.get('/public/journals'),
    ]).then(([papersRes, journalsRes]) => {
      if (!active) return;
      const papersPayload = papersRes.status === 'fulfilled' ? papersRes.value?.data?.data : null;
      const papers = Array.isArray(papersPayload)
        ? papersPayload
        : Array.isArray(papersPayload?.papers)
          ? papersPayload.papers
          : [];

      const journalsPayload = journalsRes.status === 'fulfilled' ? journalsRes.value?.data?.data : null;
      const journals = Array.isArray(journalsPayload)
        ? journalsPayload
        : Array.isArray(journalsPayload?.journals)
          ? journalsPayload.journals
          : [];

      const paperItems = papers
        .filter((p) => p?.slug && p?.coverImageUrl)
        .map((p) => ({
          id: `paper-${p._id}`,
          title: p.title,
          tag: p.category?.name || p.categoryName || 'Research Paper',
          to: `/research/${p.slug}`,
          imageUrl: p.coverImageUrl,
          cta: 'Read Paper',
        }));

      const journalItems = journals
        .filter((j) => j?.slug && j?.coverImageUrl)
        .map((j) => ({
          id: `journal-${j._id}`,
          title: j.name || j.title,
          tag: 'Scholarly Journal',
          to: `/journals/${j.slug}`,
          imageUrl: j.coverImageUrl,
          cta: 'Explore Journal',
        }));

      const combined = [...paperItems, ...journalItems].slice(0, 4);
      setFooterVisuals(combined);
    });

    return () => {
      active = false;
    };
  }, []);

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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-24 sm:pb-20">
          {/* Featured Research & Journal Visual Highlights */}
          {footerVisuals.length > 0 && (
            <div className="mb-12 pb-10 border-b border-[#DCDDDF]">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#256FA3]">
                    Featured Archive
                  </span>
                  <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#17191D] mt-1">
                    Recent Research &amp; Scholarly Visuals
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
                  <Link
                    to="/research"
                    className="inline-flex items-center gap-1 text-[#17191D] hover:text-[#256FA3] transition-colors no-underline"
                  >
                    <span>All Research Papers</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    to="/journals"
                    className="inline-flex items-center gap-1 text-[#17191D] hover:text-[#256FA3] transition-colors no-underline"
                  >
                    <span>Browse Journals</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {footerVisuals.map((item) => (
                  <Link
                    key={item.id}
                    to={item.to}
                    className="group bg-[#FFFFFF] rounded-2xl p-3 shadow-editorial-sm hover:shadow-editorial-hover transition-all duration-300 flex flex-col justify-between no-underline"
                  >
                    <div>
                      <div className="relative h-28 w-full rounded-xl overflow-hidden bg-[#F7F6F3] mb-3">
                        <SmartImage
                          src={resolveAssetUrl(item.imageUrl)}
                          alt={`${item.title} visual`}
                          width={480}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                        />
                      </div>
                      <span className="inline-block text-[10.5px] font-semibold uppercase tracking-wider text-[#256FA3] mb-1">
                        {item.tag}
                      </span>
                      <h3 className="font-serif text-[14px] font-semibold text-[#17191D] leading-snug line-clamp-2 group-hover:text-[#256FA3] transition-colors">
                        {item.title}
                      </h3>
                    </div>
                    <span className="mt-2.5 inline-flex items-center gap-1 text-[11.5px] font-medium text-[#777777] group-hover:text-[#256FA3] transition-colors">
                      <span>{item.cta}</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-6">
            <div className="sm:col-span-2 lg:col-span-3">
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

            <div className="lg:col-span-2">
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

            <div className="lg:col-span-2">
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

            <div className="lg:col-span-2">
              <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-[#17191D] mb-4">
                Institute &amp; Events
              </h3>
              <ul className="space-y-2.5 text-[14px] font-normal text-[#777777]">
                {instituteLinks.map((lnk) => (
                  <li key={lnk.to + lnk.label}>
                    <Link to={lnk.to} className="hover:text-[#256FA3] transition-colors no-underline">
                      {lnk.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-3">
              <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-[#17191D] mb-4">
                Institutional Office
              </h3>
              {footer.showContactInfo !== false && (
                <ul className="space-y-3 text-[13.5px] font-normal text-[#777777]">
                  <li className="flex items-start gap-2.5">
                    <Mail className="w-4 h-4 text-[#256FA3] shrink-0 mt-0.5" />
                    <span className="break-words">{settings?.email || 'editorial@meridianresearch.org'}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Phone className="w-4 h-4 text-[#256FA3] shrink-0 mt-0.5" />
                    <span>{settings?.phone || '+1 (617) 555-0194'}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-[#256FA3] shrink-0 mt-0.5" />
                    <span>{settings?.address || '240 Scholarly Way, Suite 400, Cambridge, MA 02138'}</span>
                  </li>
                </ul>
              )}
              <div className="mt-5 flex flex-wrap gap-3 text-xs font-medium">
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

          {/* Research Disciplines Quick Links */}
          {categories.length > 0 && (
            <div className="mt-10 pt-6 border-t border-[#DCDDDF]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#17191D] mr-1">
                  Research Disciplines:
                </span>
                {categories.slice(0, 10).map((cat) => (
                  <Link
                    key={cat._id || cat.slug}
                    to={`/research?category=${encodeURIComponent(cat.slug || '')}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFFFFF] text-[12px] font-medium text-[#17191D] hover:bg-[#256FA3] hover:text-[#FFFFFF] shadow-editorial-sm transition-colors no-underline"
                  >
                    {cat.imageUrl && (
                      <img
                        src={resolveAssetUrl(cat.imageUrl)}
                        alt={cat.name}
                        loading="lazy"
                        className="w-4 h-4 rounded-full object-cover"
                      />
                    )}
                    <span>{cat.name}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 pt-6 border-t border-[#DCDDDF] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-normal text-[#777777] pb-4 sm:pb-2 sm:pr-24">
            <p>
              {footer.copyrightText && footer.copyrightText.trim()
                ? htmlToPlainText(footer.copyrightText)
                : `© ${new Date().getFullYear()} ${orgName}. All rights reserved.`}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 font-medium text-[#17191D]">
              <Link to="/about" className="hover:text-[#256FA3] transition-colors no-underline">
                About
              </Link>
              <Link to="/submit" className="hover:text-[#256FA3] transition-colors no-underline">
                Submit Paper
              </Link>
              <Link to="/track-submission" className="hover:text-[#256FA3] transition-colors no-underline">
                Track Status
              </Link>
              <Link to="/contact" className="hover:text-[#256FA3] transition-colors no-underline">
                Contact
              </Link>
            </div>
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
