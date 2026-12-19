import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  Brain,
  Briefcase,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Cog,
  Compass,
  Cpu,
  Download,
  FileText,
  Globe2,
  GraduationCap,
  Layers,
  Leaf,
  Quote,
  Send,
  ShieldCheck,
  Stethoscope,
  TrendingUp,
  Users,
} from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import PaperCard from '../../components/research/PaperCard';
import SeoHead from '../../components/seo/SeoHead';
import SmartImage from '../../components/common/SmartImage';
import Tilt3DCard from '../../components/ui/Tilt3DCard';
import {
  AnimatedCounter,
  ScrollReveal,
  StaggerGrid,
  StaggerItem,
} from '../../components/ui/MotionPrimitives';
import { formatDate, htmlToPlainText, truncateText } from '../../utils/format';

const categoryIconMap = {
  Cpu,
  Brain,
  Cog,
  Stethoscope,
  Briefcase,
  Users,
  GraduationCap,
  TrendingUp,
  Leaf,
  Compass,
  BookOpen,
};

const HERO_ARCHITECTURAL_BG =
  'https://res.cloudinary.com/fhbxjf3n/image/upload/f_auto,q_auto,c_limit,w_1800/v1797627715/research-platform/homepage/1797627714871-c131072dd5-about_research_lab_1797627549384.jpg';

const ARCH_CANOPY_BG =
  'https://res.cloudinary.com/fhbxjf3n/image/upload/f_auto,q_auto,c_limit,w_1600/v1797629175/research-platform/homepage/1797629169245-531fac82d9-hero_architecture.jpg';

const LIBRARY_STUDY_BG =
  'https://res.cloudinary.com/fhbxjf3n/image/upload/f_auto,q_auto,c_limit,w_1600/v1797629188/research-platform/homepage/1797629176848-3baf03692f-library_study.jpg';

const publicationSteps = [
  {
    step: '01',
    title: 'Manuscript Submission',
    desc: 'Submit your PDF manuscript, structured abstract, keywords, and originality declarations through our 4-step editorial portal.',
    detail: 'Instant Submission ID issuance and email receipt.',
    icon: Send,
  },
  {
    step: '02',
    title: 'Editorial Screening',
    desc: 'Subject editors evaluate scope fit, citation structure, and research ethics compliance prior to full review.',
    detail: 'Live milestone updates accessible via Track Submission.',
    icon: Layers,
  },
  {
    step: '03',
    title: 'Substantive Review & Revisions',
    desc: 'Constructive editorial feedback ensures methodological clarity, precision, and scholarly rigor.',
    detail: 'Structured revision rounds handled cleanly within the console.',
    icon: Clock,
  },
  {
    step: '04',
    title: 'Archival Publication',
    desc: 'Accepted papers receive metadata verification, canonical URLs, citation exporters, and open PDF access.',
    detail: 'Global discoverability across scholarly indexes.',
    icon: CheckCircle2,
  },
];

const scholarlyVoices = [
  {
    quote:
      'Clean metadata structuring, instantaneous BibTeX and RIS citation generation, and transparent tracking transform how interdisciplinary teams share technical findings.',
    name: 'Prof. Henrik Lindholm',
    role: 'Editor-in-Chief • Computational Systems Division',
  },
  {
    quote:
      'Separating open manuscript discovery from heavy paywalls empowers researchers across emerging laboratories to read, verify, and build on foundational data.',
    name: 'Dr. Amara Okafor',
    role: 'Senior Associate Editor • Biomedical & Applied Informatics',
  },
  {
    quote:
      'From 4-step manuscript intake to structured archival pages, every stage prioritizes clarity, ethical disclosure, and long-term scholarly readability.',
    name: 'Prof. Mei-Ling Zhou',
    role: 'Managing Editor • Environmental & Earth Systems',
  },
];

const HomePage = () => {
  const { toast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeStep, setActiveStep] = useState(0);
  const [voiceIndex, setVoiceIndex] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterState, setNewsletterState] = useState({ status: 'idle', message: '' });
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    let active = true;
    api
      .get('/public/bootstrap?track=1')
      .then((res) => {
        if (active) setData(res.data.data);
      })
      .catch((err) => console.error(err))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) {
      toast.error('Please enter an email address.', 'Email Required');
      return;
    }
    setNewsletterState({ status: 'loading', message: '' });
    try {
      const res = await api.post('/public/newsletter', { email: newsletterEmail.trim() });
      setNewsletterState({ status: 'success', message: res.data.message });
      toast.success(res.data.message || 'Subscribed to Meridian Press updates.', 'Subscribed');
      setNewsletterEmail('');
    } catch (err) {
      const msg = getErrorMessage(err);
      setNewsletterState({ status: 'error', message: msg });
      toast.error(msg, 'Subscription Error');
    }
  };

  const settings = data?.settings;
  const stats = data?.stats || {
    publishedPapers: 0,
    researchers: 0,
    categories: 0,
    journals: 0,
    countries: 0,
  };
  const featuredPapers = data?.featuredPapers || [];
  const latestPapers = data?.latestPapers || [];
  const latestBlogs = data?.latestBlogs || [];
  const announcements = data?.announcements || [];
  const categories = data?.categories || [];
  const editorialBoard = data?.editorialBoard || [];
  const journals = data?.journals || [];
  const gallery = settings?.gallery || [];

  const leadPaper = featuredPapers[0] || latestPapers[0] || null;
  const secondaryFeatured = featuredPapers.slice(1, 3);
  const heroBg = settings?.hero?.bannerImageUrl || HERO_ARCHITECTURAL_BG;
  const aboutImg = gallery[1]?.url || ARCH_CANOPY_BG;
  const ctaImg = gallery[3]?.url || LIBRARY_STUDY_BG;

  const leadBlog = latestBlogs[0] || null;
  const sideBlogs = latestBlogs.slice(1, 3);

  const apiBase = import.meta.env.VITE_API_BASE_URL || '/api';

  const orgSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: settings?.organizationName || 'Meridian Press & Research Institute',
    url: window.location.origin,
    description: settings?.description,
  };

  return (
    <>
      <SeoHead
        title="Advancing Knowledge Through Research and Innovation"
        description={settings?.seo?.metaDescription}
        keywords={settings?.seo?.keywords}
        canonicalPath="/"
        structuredData={orgSchema}
      />

      {/* 1. CINEMATIC LUXURY EDITORIAL HERO SECTION (NO FOREGROUND 3D GEOMETRY) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-9 pb-12">
        <div className="relative rounded-[2.25rem] bg-[#FFFFFF] overflow-hidden shadow-editorial min-h-[540px] lg:min-h-[600px] flex items-center">
          {/* Full-Bleed Architectural Background Photography */}
          <img
            src={heroBg}
            alt="Meridian Press international research institute architectural atrium"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center opacity-[0.38]"
          />
          {/* Subtle Warm Editorial Scrim for Crisp Text Separation */}
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#F7F6F3]/95 via-[#F7F6F3]/85 to-[#FFFFFF]/55"
            aria-hidden="true"
          />

          <div className="relative w-full p-7 sm:p-12 lg:p-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-7 min-w-0"
            >
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFFFFF]/90 text-[#17191D] text-[11.5px] font-medium tracking-[0.18em] uppercase mb-6 shadow-editorial-sm">
                <span className="w-2 h-2 rounded-full bg-[#256FA3]" />
                International Academic Publishing
              </div>

              <h1 className="font-serif text-[34px] sm:text-[46px] lg:text-[58px] font-semibold leading-[1.14] tracking-[-0.025em] text-[#17191D] max-w-2xl">
                {htmlToPlainText(settings?.hero?.heading) || 'Advancing Knowledge Through Research and Innovation'}
              </h1>

              <p className="mt-6 text-[15.5px] sm:text-[17.5px] font-normal text-[#17191D]/80 leading-[1.75] max-w-xl">
                {htmlToPlainText(settings?.hero?.subheading) ||
                  'Meridian Press & Research Institute promotes rigorous scholarship, interdisciplinary inquiry, and open-access academic publications across science, engineering, medicine, and the humanities.'}
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <Link
                  to="/research"
                  className="btn-accent inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full text-[14.5px] font-medium"
                >
                  <span>{settings?.hero?.primaryCtaText || 'Explore Research'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/submit"
                  className="btn-surface inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-[14.5px] font-medium"
                >
                  <span>{settings?.hero?.secondaryCtaText || 'Submit Your Paper'}</span>
                </Link>
                <Link
                  to="/journals"
                  className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#17191D] hover:text-[#256FA3] ml-1 transition-colors"
                >
                  Browse Journals <ArrowUpRight className="w-4 h-4 text-[#256FA3]" />
                </Link>
              </div>

              {announcements[0] && (
                <div className="mt-9 flex items-center gap-3 rounded-2xl bg-[#FFFFFF]/90 px-4 py-3 w-full max-w-xl min-w-0 shadow-editorial-sm">
                  <span className="px-3 py-1 rounded-full bg-[#256FA3]/20 text-[10.5px] font-medium uppercase tracking-wider text-[#17191D] shrink-0">
                    {announcements[0].type}
                  </span>
                  <Link
                    to="/announcements"
                    className="text-xs sm:text-[13px] font-medium text-[#17191D] hover:text-[#256FA3] truncate min-w-0 flex-1 transition-colors"
                  >
                    {announcements[0].title}
                  </Link>
                  <ArrowRight className="w-4 h-4 text-[#256FA3] shrink-0" />
                </div>
              )}
            </motion.div>

            {/* Right Clean Editorial Spotlight Card Over Architectural Depth */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-5 min-w-0 flex flex-col gap-5"
            >
              {leadPaper && (
                <Tilt3DCard className="bg-[#FFFFFF]/95 backdrop-blur-md rounded-2xl p-6 sm:p-7 shadow-editorial-hover">
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em] mb-3.5">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#256FA3]/20 text-[#17191D] font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#256FA3]" />
                      Spotlight Paper
                    </span>
                    <span className="text-[#777777] font-mono">
                      {formatDate(leadPaper.publicationDate)}
                    </span>
                  </div>
                  <h2 className="font-serif text-[20px] sm:text-[22px] font-semibold text-[#17191D] leading-[1.3]">
                    <Link to={`/research/${leadPaper.slug}`} className="hover:text-[#256FA3] transition-colors">
                      {leadPaper.title}
                    </Link>
                  </h2>
                  <p className="mt-3 text-[13.5px] font-normal text-[#777777] leading-[1.7] line-clamp-2">
                    {truncateText(leadPaper.abstract, 130)}
                  </p>
                  <div className="mt-4 pt-3.5 border-t border-[#DCDDDF]/70 flex items-center justify-between gap-2 text-xs">
                    <span className="text-[#17191D] font-medium truncate">
                      {leadPaper.authorName}
                    </span>
                    <Link
                      to={`/research/${leadPaper.slug}`}
                      className="text-[#17191D] hover:text-[#256FA3] font-medium shrink-0 inline-flex items-center gap-1 transition-colors"
                    >
                      Read Paper <ArrowRight className="w-3.5 h-3.5 text-[#256FA3]" />
                    </Link>
                  </div>
                </Tilt3DCard>
              )}

              <div className="bg-[#EEEDE9]/95 backdrop-blur-md rounded-2xl p-5 flex items-center justify-between gap-4 shadow-editorial-sm">
                <div>
                  <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#777777]">
                    Author Portal
                  </div>
                  <div className="text-sm font-semibold text-[#17191D] mt-0.5">
                    Submitted a manuscript?
                  </div>
                </div>
                <Link
                  to="/track-submission"
                  className="btn-surface px-4 py-2 rounded-full text-xs font-medium shrink-0"
                >
                  Track Status &rarr;
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. MINIMAL TYPOGRAPHY-DRIVEN STATISTICS BAND */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
        <StaggerGrid className="bg-[#FFFFFF] rounded-2xl p-6 sm:p-8 shadow-editorial grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 sm:gap-8 lg:divide-x lg:divide-[#DCDDDF]/70">
          {[
            { label: 'Published Papers', value: stats.publishedPapers, icon: FileText },
            { label: 'Researchers', value: stats.researchers, icon: Users },
            { label: 'Research Categories', value: stats.categories, icon: Layers },
            { label: 'Academic Journals', value: stats.journals, icon: BookOpen },
            { label: 'Countries Represented', value: stats.countries, icon: Globe2 },
          ].map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <StaggerItem key={stat.label} className={idx > 0 ? 'lg:pl-8' : ''}>
                <div className="flex flex-col justify-between h-full">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11.5px] font-medium uppercase tracking-[0.14em] text-[#777777]">
                      {stat.label}
                    </span>
                    <Icon className="w-4 h-4 text-[#256FA3]" />
                  </div>
                  <div className="font-serif text-[34px] sm:text-[42px] font-semibold text-[#17191D] leading-none">
                    {loading ? '—' : <AnimatedCounter value={stat.value} />}
                  </div>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </section>

      {/* 3. ABOUT THE ORGANIZATION — EDITORIAL SPLIT WITH LARGE ARCHITECTURAL PHOTOGRAPHY */}
      <section className="bg-[#EEEDE9] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              <div className="lg:col-span-6 min-w-0">
                <div className="rounded-2xl overflow-hidden shadow-editorial-hover bg-[#FFFFFF]">
                  <SmartImage
                    src={aboutImg}
                    alt="Meridian Press architectural research canopy and scholarly campus"
                    width={1200}
                    className="w-full h-72 sm:h-[420px] object-cover"
                  />
                </div>
              </div>

              <div className="lg:col-span-6 min-w-0">
                <span className="inline-flex items-center gap-2 text-[11.5px] font-medium uppercase tracking-[0.2em] text-[#777777]">
                  <span className="w-5 h-[2px] bg-[#256FA3]" />
                  Institutional Mission
                </span>
                <h2 className="font-serif text-[28px] sm:text-[36px] lg:text-[42px] font-semibold leading-[1.2] text-[#17191D] mt-3">
                  Built for Rigorous Research Dissemination Across Disciplines
                </h2>
                <p className="mt-5 text-[15.5px] sm:text-[17px] font-normal text-[#777777] leading-[1.78]">
                  {settings?.description ||
                    'Meridian Press & Research Institute connects scholars, engineers, clinicians, and policy analysts through curated journals, transparent manuscript screening, and frictionless open-access publication.'}
                </p>

                <div className="mt-7 grid sm:grid-cols-2 gap-4">
                  <div className="bg-[#FFFFFF] rounded-xl p-5 shadow-editorial-sm">
                    <div className="text-sm font-semibold text-[#17191D]">Verified Editorial Flow</div>
                    <p className="text-[13.5px] font-normal text-[#777777] mt-1.5 leading-[1.65]">
                      Structured screening, revision requests, and final metadata checks prior to release.
                    </p>
                  </div>
                  <div className="bg-[#FFFFFF] rounded-xl p-5 shadow-editorial-sm">
                    <div className="text-sm font-semibold text-[#17191D]">Scholar-First Access</div>
                    <p className="text-[13.5px] font-normal text-[#777777] mt-1.5 leading-[1.65]">
                      Full PDF streaming, APA/MLA/BibTeX/RIS exports, and discipline search.
                    </p>
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap gap-3.5">
                  <Link to="/about" className="btn-accent px-6 py-3 rounded-full text-sm font-medium inline-flex items-center gap-2">
                    Explore Institute Mission <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link to="/authors" className="btn-surface px-6 py-3 rounded-full text-sm font-medium">
                    Contributing Authors
                  </Link>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 4. FEATURED RESEARCH PAPERS — EDITORIAL SPOTLIGHT LAYOUT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="inline-flex items-center gap-2 text-[11.5px] font-medium uppercase tracking-[0.2em] text-[#777777]">
              <span className="w-5 h-[2px] bg-[#256FA3]" />
              Curated Scholarship
            </span>
            <h2 className="font-serif text-[28px] sm:text-[36px] lg:text-[42px] font-semibold text-[#17191D] mt-2 leading-[1.2]">
              Featured Research Papers
            </h2>
          </div>
          <Link
            to="/research"
            className="btn-surface inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-medium self-start sm:self-auto"
          >
            Browse Full Archive <ArrowRight className="w-3.5 h-3.5 text-[#256FA3]" />
          </Link>
        </ScrollReveal>

        {loading ? (
          <div className="grid md:grid-cols-2 gap-6">
            {[1, 2].map((n) => (
              <div key={n} className="h-64 bg-[#FFFFFF] rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : leadPaper ? (
          <div className="space-y-8">
            <ScrollReveal>
              <Tilt3DCard className="bg-[#FFFFFF] rounded-[1.75rem] p-6 sm:p-10 shadow-editorial hover:shadow-editorial-hover">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-5 min-w-0">
                    <Link to={`/research/${leadPaper.slug}`} className="block rounded-xl overflow-hidden bg-[#EEEDE9]">
                      <SmartImage
                        src={leadPaper.coverImageUrl || HERO_ARCHITECTURAL_BG}
                        alt={`${leadPaper.title} cover artwork`}
                        width={900}
                        className="w-full h-64 sm:h-80 object-cover transition-transform duration-500 hover:scale-[1.02]"
                      />
                    </Link>
                  </div>
                  <div className="lg:col-span-7 min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5 text-xs mb-4">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEEDE9] text-[#17191D] font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#256FA3]" />
                        {leadPaper.category?.name || leadPaper.categoryName}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-[#256FA3]/20 text-[#17191D] font-medium">
                        Lead Featured Study
                      </span>
                      <span className="text-[#777777] font-normal ml-auto">
                        {formatDate(leadPaper.publicationDate)}
                      </span>
                    </div>

                    <h3 className="font-serif text-2xl sm:text-[28px] font-semibold text-[#17191D] leading-[1.25]">
                      <Link to={`/research/${leadPaper.slug}`} className="hover:text-[#256FA3] transition-colors">
                        {leadPaper.title}
                      </Link>
                    </h3>
                    <p className="mt-2.5 text-sm font-medium text-[#17191D]">
                      {leadPaper.authorName}
                      {leadPaper.journalName ? <span className="text-[#777777] font-normal"> &bull; {leadPaper.journalName}</span> : ''}
                    </p>
                    <p className="mt-4 text-[15px] sm:text-[16px] font-normal text-[#777777] leading-[1.75]">
                      {truncateText(leadPaper.abstract, 240)}
                    </p>

                    <div className="mt-7 flex flex-wrap items-center gap-3.5">
                      <Link
                        to={`/research/${leadPaper.slug}`}
                        className="btn-accent px-6 py-3 rounded-full text-xs sm:text-sm font-medium inline-flex items-center gap-2"
                      >
                        <FileText className="w-4 h-4" />
                        <span>Read Paper &amp; Citations</span>
                      </Link>
                      <a
                        href={`${apiBase}/public/papers/${leadPaper._id}/pdf?download=1`}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-surface px-6 py-3 rounded-full text-xs sm:text-sm font-medium inline-flex items-center gap-2"
                      >
                        <Download className="w-4 h-4 text-[#256FA3]" />
                        <span>Download PDF</span>
                      </a>
                    </div>
                  </div>
                </div>
              </Tilt3DCard>
            </ScrollReveal>

            {secondaryFeatured.length > 0 && (
              <StaggerGrid className="grid md:grid-cols-2 gap-6">
                {secondaryFeatured.map((paper) => (
                  <StaggerItem key={paper._id}>
                    <PaperCard paper={paper} />
                  </StaggerItem>
                ))}
              </StaggerGrid>
            )}
          </div>
        ) : (
          <p className="text-sm text-[#777777] py-10 text-center bg-[#FFFFFF] rounded-2xl">
            Featured publications will appear here once published by the editorial board.
          </p>
        )}
      </section>

      {/* 5. RESEARCH CATEGORIES — MINIMAL ARCHITECTURAL DISCIPLINE DIRECTORY */}
      <section className="bg-[#EEEDE9] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="inline-flex items-center gap-2 text-[11.5px] font-medium uppercase tracking-[0.2em] text-[#777777]">
                <span className="w-5 h-[2px] bg-[#256FA3]" />
                Academic Divisions
              </span>
              <h2 className="font-serif text-[28px] sm:text-[36px] lg:text-[42px] font-semibold text-[#17191D] mt-2 leading-[1.2]">
                Research Categories
              </h2>
            </div>
            <p className="text-sm font-normal text-[#777777] max-w-md leading-[1.7]">
              Explore ten core academic divisions spanning computational sciences, clinical research, engineering, and policy.
            </p>
          </ScrollReveal>

          <StaggerGrid className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5" stagger={0.04}>
            {categories.map((cat) => {
              const Icon = categoryIconMap[cat.icon] || BookOpen;
              return (
                <StaggerItem key={cat._id}>
                  <Link to={`/research?category=${encodeURIComponent(cat.slug)}`} className="block h-full group">
                    <Tilt3DCard className="bg-[#FFFFFF] rounded-2xl p-5 shadow-editorial-sm hover:shadow-editorial-hover h-full flex flex-col justify-between">
                      <div className="flex items-center justify-between mb-6">
                        <div className="w-10 h-10 rounded-xl bg-[#EEEDE9] group-hover:bg-[#256FA3]/25 text-[#17191D] flex items-center justify-center transition-colors">
                          <Icon className="w-4 h-4 text-[#256FA3]" />
                        </div>
                        <span className="text-xs font-mono text-[#777777] bg-[#F7F6F3] px-2.5 py-0.5 rounded-full">
                          {cat.paperCount || 0}
                        </span>
                      </div>
                      <h3 className="font-sans text-[15px] font-semibold text-[#17191D] leading-snug group-hover:text-[#256FA3] transition-colors">
                        {cat.name}
                      </h3>
                    </Tilt3DCard>
                  </Link>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>
      </section>

      {/* 6. LATEST PUBLICATIONS — ASYMMETRIC ARCHITECTURAL GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="inline-flex items-center gap-2 text-[11.5px] font-medium uppercase tracking-[0.2em] text-[#777777]">
              <span className="w-5 h-[2px] bg-[#256FA3]" />
              Recent Releases
            </span>
            <h2 className="font-serif text-[28px] sm:text-[36px] lg:text-[42px] font-semibold text-[#17191D] mt-2 leading-[1.2]">
              Latest Publications
            </h2>
          </div>
          <Link
            to="/research"
            className="btn-surface inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-medium self-start sm:self-auto"
          >
            View All Papers <ArrowRight className="w-3.5 h-3.5 text-[#256FA3]" />
          </Link>
        </ScrollReveal>

        {latestPapers.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <ScrollReveal direction="left" className="lg:col-span-5 min-w-0">
              <PaperCard paper={latestPapers[0]} />
            </ScrollReveal>

            <StaggerGrid className="lg:col-span-7 min-w-0 grid sm:grid-cols-2 gap-5">
              {latestPapers.slice(1, 5).map((paper) => (
                <StaggerItem key={paper._id}>
                  <Tilt3DCard className="bg-[#FFFFFF] rounded-2xl p-6 shadow-editorial-sm hover:shadow-editorial-hover h-full flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px] mb-3">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#EEEDE9] text-[#17191D] font-medium">
                          {paper.category?.name || paper.categoryName}
                        </span>
                        <span className="text-[#777777]">{formatDate(paper.publicationDate)}</span>
                      </div>
                      <h3 className="font-serif text-[17px] font-semibold text-[#17191D] leading-[1.35]">
                        <Link to={`/research/${paper.slug}`} className="hover:text-[#256FA3] transition-colors">
                          {paper.title}
                        </Link>
                      </h3>
                      <p className="text-[13.5px] font-normal text-[#777777] mt-2.5 line-clamp-2 leading-[1.68]">
                        {truncateText(paper.abstract, 110)}
                      </p>
                    </div>

                    <div className="mt-5 pt-3 border-t border-[#DCDDDF]/60 flex items-center justify-between text-xs">
                      <span className="text-[#777777] truncate pr-2">{paper.authorName}</span>
                      <a
                        href={`${apiBase}/public/papers/${paper._id}/pdf?download=1`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[#17191D] hover:text-[#256FA3] shrink-0 transition-colors"
                      >
                        PDF <ArrowUpRight className="w-3.5 h-3.5 text-[#256FA3]" />
                      </a>
                    </div>
                  </Tilt3DCard>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        )}
      </section>

      {/* 7. ACADEMIC JOURNALS SHOWCASE */}
      {journals.length > 0 && (
        <section className="bg-[#EEEDE9] py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <span className="inline-flex items-center gap-2 text-[11.5px] font-medium uppercase tracking-[0.2em] text-[#777777]">
                  <span className="w-5 h-[2px] bg-[#256FA3]" />
                  Serial Periodicals
                </span>
                <h2 className="font-serif text-[28px] sm:text-[36px] lg:text-[42px] font-semibold text-[#17191D] mt-2 leading-[1.2]">
                  Academic Journals
                </h2>
              </div>
              <Link
                to="/journals"
                className="btn-surface inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-medium self-start sm:self-auto"
              >
                Explore All Journals <ArrowRight className="w-3.5 h-3.5 text-[#256FA3]" />
              </Link>
            </ScrollReveal>

            <StaggerGrid className="grid md:grid-cols-3 gap-6">
              {journals.slice(0, 3).map((journal) => (
                <StaggerItem key={journal._id}>
                  <Link to={`/journals/${journal.slug}`} className="block h-full group">
                    <Tilt3DCard className="bg-[#FFFFFF] rounded-2xl p-5 shadow-editorial-sm hover:shadow-editorial-hover h-full flex flex-col justify-between">
                      <div>
                        <div className="relative rounded-xl overflow-hidden bg-[#EEEDE9] mb-5 aspect-[4/3]">
                          {journal.coverImageUrl ? (
                            <SmartImage
                              src={journal.coverImageUrl}
                              alt={`${journal.name} cover visual`}
                              width={720}
                              className="w-full h-full object-cover grayscale-[30%] contrast-105 transition-transform duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <BookOpen className="w-10 h-10 text-[#256FA3]" />
                            </div>
                          )}
                          {journal.abbreviation && (
                            <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#FFFFFF]/95 text-[11px] font-mono font-medium text-[#17191D] shadow-editorial-sm">
                              {journal.abbreviation}
                            </span>
                          )}
                        </div>

                        <h3 className="font-serif text-[20px] font-semibold text-[#17191D] leading-[1.3] group-hover:text-[#256FA3] transition-colors">
                          {journal.name}
                        </h3>
                        <p className="mt-2.5 text-[14px] font-normal text-[#777777] line-clamp-2 leading-[1.7]">
                          {journal.description}
                        </p>
                      </div>

                      <div className="mt-5 pt-3 border-t border-[#DCDDDF]/60 flex items-center justify-between text-xs text-[#777777]">
                        <span>{journal.publicationFrequency || 'Quarterly'}</span>
                        <span className="inline-flex items-center gap-1 font-medium text-[#17191D] group-hover:text-[#256FA3] transition-colors">
                          Inspect Journal <ArrowRight className="w-3.5 h-3.5 text-[#256FA3]" />
                        </span>
                      </div>
                    </Tilt3DCard>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </section>
      )}

      {/* 8. INTERACTIVE PUBLICATION TIMELINE & STANDARDS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <ScrollReveal>
          <div className="bg-[#FFFFFF] rounded-[2rem] p-7 sm:p-12 shadow-editorial">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-7 min-w-0">
                <span className="inline-flex items-center gap-2 text-[11.5px] font-medium uppercase tracking-[0.2em] text-[#777777]">
                  <span className="w-5 h-[2px] bg-[#256FA3]" />
                  Publishing Workflow
                </span>
                <h2 className="font-serif text-[28px] sm:text-[36px] font-semibold text-[#17191D] mt-2 mb-7 leading-[1.2]">
                  Publication Process
                </h2>

                <div className="space-y-3.5">
                  {publicationSteps.map((item, idx) => {
                    const Icon = item.icon;
                    const isActive = activeStep === idx;
                    return (
                      <button
                        key={item.step}
                        type="button"
                        onClick={() => setActiveStep(idx)}
                        className={`w-full text-left rounded-2xl p-5 transition-all duration-300 flex items-start gap-4 ${
                          isActive
                            ? 'bg-[#EEEDE9] shadow-editorial-sm'
                            : 'bg-[#F7F6F3] hover:bg-[#EEEDE9]/70'
                        }`}
                      >
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                            isActive
                              ? 'bg-[#256FA3] text-[#FFFFFF]'
                              : 'bg-[#FFFFFF] text-[#777777]'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="font-sans text-[15.5px] font-semibold text-[#17191D]">
                              {item.step}. {item.title}
                            </h3>
                            <span className="text-[11px] font-mono text-[#777777] shrink-0">
                              Stage {idx + 1}/4
                            </span>
                          </div>
                          <p className="text-[13.5px] font-normal text-[#777777] mt-1.5 leading-[1.68]">
                            {item.desc}
                          </p>
                          {isActive && (
                            <motion.div
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="mt-3 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFFFFF] text-[11.5px] font-medium text-[#17191D] shadow-editorial-sm"
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-[#256FA3]" />
                              {item.detail}
                            </motion.div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Pillars Panel */}
              <div className="lg:col-span-5 min-w-0 space-y-5">
                <div className="bg-[#EEEDE9] rounded-2xl p-6 sm:p-7">
                  <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#777777]">
                    Why Publish With Us
                  </span>
                  <h3 className="font-serif text-[22px] font-semibold text-[#17191D] mt-2 mb-5 leading-snug">
                    Editorial Standards Built for Long-Term Discovery
                  </h3>
                  <div className="space-y-3.5">
                    {[
                      {
                        icon: ShieldCheck,
                        title: 'Structured Editorial Oversight',
                        desc: 'Every manuscript receives multi-stage editorial screening before acceptance.',
                      },
                      {
                        icon: Globe2,
                        title: 'Canonical Open Access',
                        desc: 'Dedicated SEO URLs, ScholarlyArticle structured data, and public PDF downloads.',
                      },
                      {
                        icon: FileText,
                        title: 'One-Click Citation Exports',
                        desc: 'Built-in APA, MLA, Chicago, BibTeX, and RIS generators on every article.',
                      },
                    ].map((pillar) => {
                      const PIcon = pillar.icon;
                      return (
                        <div key={pillar.title} className="flex items-start gap-3.5 rounded-xl bg-[#FFFFFF] p-4 shadow-editorial-sm">
                          <div className="w-9 h-9 rounded-lg bg-[#EEEDE9] flex items-center justify-center shrink-0">
                            <PIcon className="w-4 h-4 text-[#256FA3]" />
                          </div>
                          <div>
                            <div className="text-[13.5px] font-semibold text-[#17191D]">{pillar.title}</div>
                            <p className="text-[12.5px] font-normal text-[#777777] mt-1 leading-[1.65]">
                              {pillar.desc}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* 9. EDITORIAL BOARD — PORTRAIT GALLERY */}
      {editorialBoard.length > 0 && (
        <section className="bg-[#EEEDE9] py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <span className="inline-flex items-center gap-2 text-[11.5px] font-medium uppercase tracking-[0.2em] text-[#777777]">
                  <span className="w-5 h-[2px] bg-[#256FA3]" />
                  Academic Leadership
                </span>
                <h2 className="font-serif text-[28px] sm:text-[36px] lg:text-[42px] font-semibold text-[#17191D] mt-2 leading-[1.2]">
                  Editorial Board
                </h2>
              </div>
              <Link
                to="/editorial-board"
                className="btn-surface inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-medium self-start sm:self-auto"
              >
                View Full Board <ArrowRight className="w-3.5 h-3.5 text-[#256FA3]" />
              </Link>
            </ScrollReveal>

            <StaggerGrid className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {editorialBoard.map((member) => (
                <StaggerItem key={member._id}>
                  <Tilt3DCard className="bg-[#FFFFFF] rounded-2xl p-6 flex flex-col justify-between shadow-editorial-sm hover:shadow-editorial-hover h-full">
                    <div>
                      <div className="w-20 h-20 rounded-2xl bg-[#EEEDE9] text-[#17191D] flex items-center justify-center text-lg font-semibold overflow-hidden mb-4">
                        {member.profileImageUrl ? (
                          <SmartImage
                            src={member.profileImageUrl}
                            alt={`${member.name} — ${member.designation}`}
                            width={240}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          member.name
                            .split(' ')
                            .slice(0, 2)
                            .map((p) => p[0])
                            .join('')
                        )}
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-[#777777]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#256FA3]" />
                        {member.designation}
                      </span>
                      <h3 className="font-serif text-[19px] font-semibold text-[#17191D] mt-1.5">
                        {member.name}
                      </h3>
                      <p className="text-[13px] font-normal text-[#777777] mt-1 leading-relaxed">{member.institution}</p>
                    </div>
                    <p className="text-[11.5px] font-medium text-[#17191D] mt-4 pt-3 border-t border-[#DCDDDF]/60">
                      {member.country}
                    </p>
                  </Tilt3DCard>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </div>
        </section>
      )}

      {/* 10. LATEST BLOGS — EDITORIAL MAGAZINE LAYOUT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="inline-flex items-center gap-2 text-[11.5px] font-medium uppercase tracking-[0.2em] text-[#777777]">
              <span className="w-5 h-[2px] bg-[#256FA3]" />
              Scholarly Perspectives
            </span>
            <h2 className="font-serif text-[28px] sm:text-[36px] lg:text-[42px] font-semibold text-[#17191D] mt-2 leading-[1.2]">
              Latest Blogs &amp; Academic Articles
            </h2>
          </div>
          <Link
            to="/blogs"
            className="btn-surface inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-medium self-start sm:self-auto"
          >
            All Articles <ArrowRight className="w-3.5 h-3.5 text-[#256FA3]" />
          </Link>
        </ScrollReveal>

        {leadBlog && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <ScrollReveal direction="left" className="lg:col-span-7 min-w-0">
              <Tilt3DCard className="bg-[#FFFFFF] rounded-2xl overflow-hidden shadow-editorial hover:shadow-editorial-hover h-full flex flex-col justify-between group">
                <div>
                  {leadBlog.featuredImageUrl && (
                    <Link to={`/blogs/${leadBlog.slug}`} className="block overflow-hidden h-64 sm:h-72 bg-[#EEEDE9]">
                      <SmartImage
                        src={leadBlog.featuredImageUrl}
                        alt={`${leadBlog.title} — ${leadBlog.category}`}
                        width={900}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </Link>
                  )}
                  <div className="p-6 sm:p-8">
                    <div className="flex items-center justify-between text-xs text-[#777777] mb-3">
                      <span className="px-3 py-1 rounded-full bg-[#EEEDE9] text-[#17191D] font-medium text-[11px]">
                        {leadBlog.category}
                      </span>
                      <span>{formatDate(leadBlog.publishedAt)}</span>
                    </div>
                    <h3 className="font-serif text-2xl sm:text-[26px] font-semibold text-[#17191D] leading-[1.28]">
                      <Link to={`/blogs/${leadBlog.slug}`} className="hover:text-[#256FA3] transition-colors">
                        {leadBlog.title}
                      </Link>
                    </h3>
                    <p className="mt-3.5 text-[15px] font-normal text-[#777777] leading-[1.75]">
                      {truncateText(leadBlog.excerpt, 175)}
                    </p>
                  </div>
                </div>
                <div className="px-6 sm:px-8 pb-6 flex items-center justify-between text-xs">
                  <span className="text-[#777777] font-normal">By {leadBlog.authorName}</span>
                  <Link to={`/blogs/${leadBlog.slug}`} className="font-medium text-[#17191D] hover:text-[#256FA3] inline-flex items-center gap-1.5 transition-colors">
                    Read Feature <ArrowRight className="w-3.5 h-3.5 text-[#256FA3]" />
                  </Link>
                </div>
              </Tilt3DCard>
            </ScrollReveal>

            <div className="lg:col-span-5 min-w-0 flex flex-col gap-5">
              {sideBlogs.map((blog) => (
                <ScrollReveal key={blog._id} direction="right" className="flex-1">
                  <Tilt3DCard className="bg-[#FFFFFF] rounded-2xl p-5 shadow-editorial-sm hover:shadow-editorial-hover h-full flex flex-col sm:flex-row gap-4 items-center group">
                    {blog.featuredImageUrl && (
                      <Link
                        to={`/blogs/${blog.slug}`}
                        className="w-full sm:w-36 h-36 sm:h-32 rounded-xl overflow-hidden shrink-0 bg-[#EEEDE9]"
                      >
                        <SmartImage
                          src={blog.featuredImageUrl}
                          alt={`${blog.title} — ${blog.category}`}
                          width={400}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </Link>
                    )}
                    <div className="flex-1 min-w-0 flex flex-col justify-between h-full">
                      <div>
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#EEEDE9] text-[#17191D] text-[10.5px] font-medium mb-2">
                          {blog.category}
                        </span>
                        <h3 className="font-serif text-[16.5px] font-semibold text-[#17191D] leading-[1.32] line-clamp-2">
                          <Link to={`/blogs/${blog.slug}`} className="hover:text-[#256FA3] transition-colors">
                            {blog.title}
                          </Link>
                        </h3>
                        <p className="text-[13px] font-normal text-[#777777] mt-1.5 line-clamp-2 leading-[1.65]">
                          {truncateText(blog.excerpt, 90)}
                        </p>
                      </div>
                      <div className="mt-3 flex items-center justify-between text-[11.5px] text-[#777777]">
                        <span>{formatDate(blog.publishedAt)}</span>
                        <Link to={`/blogs/${blog.slug}`} className="font-medium text-[#17191D] hover:text-[#256FA3]">
                          Read &rarr;
                        </Link>
                      </div>
                    </div>
                  </Tilt3DCard>
                </ScrollReveal>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 11. SCHOLARLY PERSPECTIVES CAROUSEL */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
        <ScrollReveal>
          <div className="bg-[#EEEDE9] rounded-[2rem] p-8 sm:p-12 shadow-editorial-sm">
            <div className="flex items-center justify-between gap-4 mb-6">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FFFFFF] text-[11px] font-medium uppercase tracking-widest text-[#17191D]">
                <Quote className="w-3.5 h-3.5 text-[#256FA3]" />
                Editorial Voices
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setVoiceIndex((i) => (i - 1 + scholarlyVoices.length) % scholarlyVoices.length)}
                  aria-label="Previous quote"
                  className="p-2.5 rounded-full btn-surface"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setVoiceIndex((i) => (i + 1) % scholarlyVoices.length)}
                  aria-label="Next quote"
                  className="p-2.5 rounded-full btn-surface"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={voiceIndex}
                initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="min-h-[115px] flex flex-col justify-between"
              >
                <p className="font-serif italic text-lg sm:text-2xl font-normal text-[#17191D] leading-[1.55]">
                  &ldquo;{scholarlyVoices[voiceIndex].quote}&rdquo;
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-[#17191D]">{scholarlyVoices[voiceIndex].name}</div>
                    <div className="text-xs font-normal text-[#777777]">{scholarlyVoices[voiceIndex].role}</div>
                  </div>
                  <div className="flex gap-1.5">
                    {scholarlyVoices.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setVoiceIndex(i)}
                        aria-label={`Select quote ${i + 1}`}
                        className={`h-2 rounded-full transition-all ${
                          i === voiceIndex ? 'w-7 bg-[#256FA3]' : 'w-2 bg-[#DCDDDF]'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </ScrollReveal>
      </section>

      {/* 12. SUBMISSION CTA & NEWSLETTER WITH ARCHIVAL LIBRARY BACKGROUND */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <ScrollReveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7 min-w-0 bg-[#FFFFFF] rounded-[2rem] p-8 sm:p-12 relative overflow-hidden flex flex-col justify-between shadow-editorial">
                <img
                  src={ctaImg}
                  alt="Archival reading room decorative backdrop"
                  aria-hidden="true"
                  loading="lazy"
                  className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-[0.14] grayscale"
                />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#FFFFFF]/95 via-[#FFFFFF]/88 to-[#F7F6F3]/80"
                aria-hidden="true"
              />
              <div className="relative">
                <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#EEEDE9] text-[11px] font-medium uppercase tracking-[0.18em] text-[#17191D]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#256FA3]" />
                  Open Submissions
                </span>
                <h2 className="font-serif text-[28px] sm:text-[36px] font-semibold text-[#17191D] mt-4 leading-[1.2]">
                  Share Your Research With the World
                </h2>
                <p className="mt-4 text-[15px] sm:text-[16px] font-normal text-[#777777] leading-[1.75] max-w-xl">
                  Submit your original manuscript for editorial consideration across our academic journals and open-access research repository.
                </p>
              </div>
              <div className="relative mt-8 flex flex-wrap gap-3.5">
                <Link
                  to="/submit"
                  className="btn-accent px-7 py-3.5 rounded-full text-sm font-medium"
                >
                  Submit Manuscript
                </Link>
                <Link
                  to="/publication-guidelines"
                  className="btn-surface px-7 py-3.5 rounded-full text-sm font-medium"
                >
                  Author Guidelines
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 min-w-0 bg-[#FFFFFF] rounded-[2rem] p-8 sm:p-10 flex flex-col justify-between shadow-editorial">
              <div>
                <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#EEEDE9] text-[11px] font-medium uppercase tracking-[0.18em] text-[#17191D]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#256FA3]" />
                  Scholarly Alerts
                </span>
                <h3 className="font-serif text-2xl font-semibold text-[#17191D] mt-3.5 leading-snug">
                  Subscribe to Our Newsletter
                </h3>
                <p className="text-[14px] font-normal text-[#777777] mt-2 mb-6 leading-[1.7]">
                  Receive notifications on new journal issues, calls for papers, and upcoming academic symposia.
                </p>
              </div>
              <div>
                <form onSubmit={handleNewsletterSubmit} className="space-y-3.5">
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Enter your institutional or personal email"
                    className="w-full px-4 py-3 text-sm rounded-xl glass-input"
                  />
                  <button
                    type="submit"
                    disabled={newsletterState.status === 'loading'}
                    className="w-full py-3.5 rounded-full btn-accent text-sm font-medium disabled:opacity-60"
                  >
                    {newsletterState.status === 'loading' ? 'Subscribing...' : 'Subscribe for Updates'}
                  </button>
                </form>
                {newsletterState.message && (
                  <p
                    className={`mt-3 text-xs font-medium ${
                      newsletterState.status === 'success' ? 'text-[#17191D]' : 'text-rose-700'
                    }`}
                  >
                    {newsletterState.message}
                  </p>
                )}
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </>
  );
};

export default HomePage;
