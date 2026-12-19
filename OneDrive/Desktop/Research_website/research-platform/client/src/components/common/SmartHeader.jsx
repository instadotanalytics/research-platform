import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Bookmark,
  ChevronDown,
  FileCheck2,
  Menu,
  Search,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import LiveSearchInput from './LiveSearchInput';

const HIDE_AFTER_Y = 96;
const TOP_LOCK_Y = 36;
const DOWN_DELTA_THRESHOLD = 8;
const UP_DELTA_THRESHOLD = 5;

const SmartHeader = ({
  settings,
  orgName,
  navLinks,
  academyMenuItems,
  savedCount,
  onOpenLibrary,
  pathname,
  onSearchNavigate,
}) => {
  const prefersReduced = useReducedMotion();
  const baseBarRef = useRef(null);
  const lastScrollYRef = useRef(0);
  const tickingRef = useRef(false);

  const [isVisible, setIsVisible] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const [spacerHeight, setSpacerHeight] = useState(132);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Keep header visible and close transient menus on route change
  useEffect(() => {
    setMobileOpen(false);
    setDropdownOpen(false);
    setSearchOpen(false);
    setIsVisible(true);
    lastScrollYRef.current = typeof window !== 'undefined' ? window.scrollY : 0;
  }, [pathname]);

  // Escape closes open drawers / dropdowns
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setMobileOpen(false);
        setDropdownOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Measure base header stack height so main content never overlaps or jumps
  useEffect(() => {
    const el = baseBarRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;

    const updateHeight = () => {
      const next = Math.ceil(el.getBoundingClientRect().height);
      if (next > 0) setSpacerHeight(next);
    };
    updateHeight();

    const ro = new ResizeObserver(updateHeight);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Keep header visible whenever user opens search, mobile menu, or resources dropdown
  useEffect(() => {
    if (searchOpen || mobileOpen || dropdownOpen) {
      setIsVisible(true);
    }
  }, [searchOpen, mobileOpen, dropdownOpen]);

  // Efficient rAF-throttled scroll direction detection with jitter hysteresis
  useEffect(() => {
    lastScrollYRef.current = Math.max(0, window.scrollY || 0);

    const evaluateScroll = () => {
      tickingRef.current = false;
      const currentY = Math.max(0, window.scrollY || 0);
      const prevY = lastScrollYRef.current;
      const delta = currentY - prevY;

      setIsScrolled(currentY > 12);

      // Always keep header visible near the very top or while overlays are active
      if (currentY <= TOP_LOCK_Y || searchOpen || mobileOpen || dropdownOpen) {
        setIsVisible(true);
        lastScrollYRef.current = currentY;
        return;
      }

      if (delta > DOWN_DELTA_THRESHOLD && currentY > HIDE_AFTER_Y) {
        setIsVisible(false);
        lastScrollYRef.current = currentY;
      } else if (delta < -UP_DELTA_THRESHOLD) {
        setIsVisible(true);
        lastScrollYRef.current = currentY;
      } else if (Math.abs(delta) > 2) {
        // Track small movements smoothly without toggling state prematurely
        lastScrollYRef.current = currentY;
      }
    };

    const onScroll = () => {
      if (!tickingRef.current) {
        tickingRef.current = true;
        window.requestAnimationFrame(evaluateScroll);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [searchOpen, mobileOpen, dropdownOpen]);

  const handleSearchSubmit = (submittedVal) => {
    const val = (typeof submittedVal === 'string' ? submittedVal : searchQuery).trim();
    if (!val) return;
    setSearchOpen(false);
    setMobileOpen(false);
    setSearchQuery('');
    onSearchNavigate(val);
  };

  return (
    <>
      {/* Exact layout spacer preventing content overlap under fixed SmartHeader */}
      <div style={{ height: `${spacerHeight}px` }} aria-hidden="true" className="shrink-0" />

      <div
        className={`fixed top-0 left-0 right-0 z-40 will-change-transform ${
          prefersReduced ? '' : 'transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]'
        } ${isVisible ? 'translate-y-0 pointer-events-auto' : '-translate-y-[110%] pointer-events-none'}`}
        aria-hidden={!isVisible}
      >
        <div ref={baseBarRef}>
          {/* Top Architectural Utility Strip */}
          <div className="relative z-30 bg-[#EEEDE9] text-[11px] sm:text-[12px] text-[#777777]">
            <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-2 sm:gap-3">
              <div className="flex items-center gap-2.5 sm:gap-5 whitespace-nowrap min-w-0">
                <span className="hidden md:inline-flex items-center gap-2 text-[#17191D] font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#256FA3]" />
                  International Scholarly Publishing
                </span>
                <Link to="/announcements" className="hover:text-[#17191D] transition-colors font-medium no-underline">
                  Announcements
                </Link>
                <Link to="/events" className="hover:text-[#17191D] transition-colors font-medium no-underline">
                  <span className="sm:hidden">Events</span>
                  <span className="hidden sm:inline">Conferences &amp; Events</span>
                </Link>
                <Link to="/authors" className="hidden sm:inline hover:text-[#17191D] transition-colors font-medium no-underline">
                  Authors
                </Link>
                <Link to="/publication-guidelines" className="hidden lg:inline hover:text-[#17191D] transition-colors font-medium no-underline">
                  Guidelines
                </Link>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
                <Link
                  to="/ai-assistant"
                  className="inline-flex items-center gap-1 px-2 sm:px-3 py-1 rounded-full bg-[#256FA3] text-[#FFFFFF] hover:bg-[#17191D] font-medium transition-colors shadow-editorial-sm no-underline"
                >
                  <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  <span className="hidden md:inline">AI Assistant</span>
                  <span className="md:hidden">AI</span>
                </Link>
                <button
                  type="button"
                  onClick={onOpenLibrary}
                  className="inline-flex items-center gap-1 px-2 sm:px-3 py-1 rounded-full bg-[#FFFFFF] text-[#17191D] hover:bg-[#17191D] hover:text-[#FFFFFF] font-medium transition-colors shadow-editorial-sm"
                >
                  <Bookmark className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#256FA3]" />
                  <span className="hidden sm:inline">Library</span>
                  <span className="font-mono text-[10.5px] sm:text-[11px]">({savedCount})</span>
                </button>
                <Link
                  to="/track-submission"
                  className="inline-flex items-center gap-1 px-2 sm:px-3 py-1 rounded-full bg-[#FFFFFF] text-[#17191D] hover:bg-[#17191D] hover:text-[#FFFFFF] font-medium transition-colors shadow-editorial-sm no-underline"
                >
                  <FileCheck2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#256FA3]" />
                  <span className="hidden sm:inline">Track Submission</span>
                  <span className="sm:hidden">Track</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Editorial Glass Navigation Bar */}
          <header className="relative z-40 px-3 sm:px-6 lg:px-8 pt-1.5 pb-1">
            <div
              className={`max-w-7xl mx-auto glass-nav rounded-2xl px-4 sm:px-6 min-h-[82px] md:min-h-[90px] py-2 flex items-center justify-between gap-4 transition-shadow duration-300 ${
                isScrolled ? 'shadow-editorial-hover' : ''
              }`}
            >
              <Link to="/" className="shrink-0 no-underline flex items-center" aria-label={orgName}>
                <BrandLogo
                  logoUrl={settings?.logoUrl}
                  orgName={settings?.shortName === 'MPRI' ? 'Meridian Press' : settings?.organizationName || 'Meridian Press'}
                  subtitle="Research Institute"
                  size="header"
                />
              </Link>

              {/* Desktop Navigation — Clean Hover & Active Pills (No Underlines) */}
              <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1" aria-label="Primary Navigation">
                {navLinks.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) =>
                      `px-2.5 xl:px-3.5 py-2 rounded-full text-[13.5px] xl:text-[14px] font-medium transition-colors duration-200 whitespace-nowrap no-underline focus:outline-none ${
                        isActive
                          ? 'bg-[#256FA3]/15 text-[#256FA3]'
                          : 'text-[#777777] hover:text-[#17191D] hover:bg-[#EEEDE9]'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}

                {/* Resources Dropdown */}
                <div
                  className="relative"
                  onMouseEnter={() => setDropdownOpen(true)}
                  onMouseLeave={() => setDropdownOpen(false)}
                >
                  <button
                    type="button"
                    onClick={() => setDropdownOpen((v) => !v)}
                    className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-full text-[14px] font-medium transition-colors whitespace-nowrap focus:outline-none ${
                      dropdownOpen
                        ? 'bg-[#EEEDE9] text-[#17191D]'
                        : 'text-[#777777] hover:text-[#17191D] hover:bg-[#EEEDE9]'
                    }`}
                  >
                    <span>Resources</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-[#256FA3] transition-transform duration-200 ${
                        dropdownOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence>
                    {dropdownOpen && (
                      <motion.div
                        initial={prefersReduced ? false : { opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
                        transition={{ duration: 0.18 }}
                        className="absolute right-0 mt-2 w-80 bg-[#FFFFFF] rounded-2xl p-2.5 shadow-editorial-hover z-50"
                      >
                        <div className="space-y-1">
                          {academyMenuItems.map((entry) => {
                            const Icon = entry.icon;
                            return (
                              <Link
                                key={entry.to}
                                to={entry.to}
                                className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#F7F6F3] transition-colors no-underline"
                              >
                                <div className="w-8 h-8 rounded-lg bg-[#EEEDE9] flex items-center justify-center shrink-0">
                                  <Icon className="w-4 h-4 text-[#256FA3]" />
                                </div>
                                <div>
                                  <div className="text-[13px] font-medium text-[#17191D]">{entry.label}</div>
                                  <div className="text-[11.5px] font-normal text-[#777777]">{entry.desc}</div>
                                </div>
                              </Link>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <Link
                  to="/submit"
                  className="ml-2 btn-accent inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-[14px] font-medium whitespace-nowrap no-underline"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit Paper</span>
                </Link>

                <button
                  type="button"
                  onClick={() => setSearchOpen((v) => !v)}
                  aria-label="Search research papers"
                  title="Search publications"
                  className={`ml-1 p-2.5 rounded-full transition-all ${
                    searchOpen ? 'btn-accent' : 'btn-surface text-[#17191D]'
                  }`}
                >
                  {searchOpen ? <X className="w-4 h-4" /> : <Search className="w-4 h-4 text-[#256FA3]" />}
                </button>
              </nav>

              {/* Mobile & Tablet Actions */}
              <div className="flex lg:hidden items-center gap-2">
                <Link
                  to="/submit"
                  className="hidden sm:inline-flex items-center gap-1.5 btn-accent px-4 py-2 rounded-full text-xs font-medium no-underline"
                >
                  Submit Paper
                </Link>
                <button
                  type="button"
                  onClick={() => setSearchOpen((v) => !v)}
                  aria-label="Search"
                  className="p-2.5 rounded-full btn-surface"
                >
                  {searchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5 text-[#256FA3]" />}
                </button>
                <button
                  type="button"
                  onClick={() => setMobileOpen((v) => !v)}
                  aria-label="Toggle navigation menu"
                  className="p-2.5 rounded-full btn-surface"
                >
                  {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
              </div>
            </div>
          </header>
        </div>

        {/* Expandable Search Bar (Overlay inside fixed bar; does not shift content layout) */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="px-3 sm:px-6 lg:px-8"
            >
              <div className="max-w-3xl mx-auto mt-1 bg-[#FFFFFF] rounded-2xl p-3 shadow-editorial-hover">
                <LiveSearchInput
                  value={searchQuery}
                  onChange={setSearchQuery}
                  onSubmit={handleSearchSubmit}
                  onSuggestionPick={(term) => setSearchQuery(term)}
                  onClose={() => {
                    setSearchOpen(false);
                    setMobileOpen(false);
                  }}
                  autoFocus
                  placeholder="Search papers, announcements, events, blogs, journals, authors, FAQs..."
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden px-3 sm:px-6"
            >
              <div className="max-w-7xl mx-auto mt-1 bg-[#FFFFFF] rounded-2xl p-4 shadow-editorial-hover max-h-[calc(100vh-140px)] overflow-y-auto">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {[
                    ...navLinks,
                    ...academyMenuItems.map(({ to, label }) => ({ to, label })),
                    { to: '/faqs', label: 'FAQs' },
                  ].map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === '/'}
                      className={({ isActive }) =>
                        `block px-4 py-2.5 rounded-xl text-sm font-medium transition-colors no-underline ${
                          isActive
                            ? 'bg-[#256FA3]/15 text-[#256FA3]'
                            : 'text-[#777777] hover:bg-[#EEEDE9] hover:text-[#17191D]'
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  ))}
                </div>
                <div className="mt-3 pt-3 border-t border-[#DCDDDF]/60 flex flex-wrap gap-2">
                  <Link
                    to="/submit"
                    className="flex-1 text-center btn-accent px-4 py-2.5 rounded-xl text-sm font-medium no-underline"
                  >
                    Submit Your Paper
                  </Link>
                  <Link
                    to="/track-submission"
                    className="flex-1 text-center btn-surface px-4 py-2.5 rounded-xl text-sm font-medium no-underline"
                  >
                    Track Status
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
};

export default SmartHeader;
