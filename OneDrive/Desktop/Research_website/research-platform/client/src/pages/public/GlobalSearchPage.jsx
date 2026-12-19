import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarDays,
  FileText,
  FolderTree,
  HelpCircle,
  Megaphone,
  Newspaper,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import api from '../../services/api';
import SeoHead from '../../components/seo/SeoHead';
import GlassPageHeader from '../../components/common/GlassPageHeader';
import LiveSearchInput from '../../components/common/LiveSearchInput';
import SmartImage from '../../components/common/SmartImage';
import { formatDate } from '../../utils/format';

const GROUP_TABS = [
  { key: 'all', label: 'All Results' },
  { key: 'papers', label: 'Research Papers' },
  { key: 'announcements', label: 'Announcements' },
  { key: 'events', label: 'Events' },
  { key: 'blogs', label: 'Blogs' },
  { key: 'journals', label: 'Journals' },
  { key: 'authors', label: 'Authors' },
  { key: 'editorial', label: 'Editorial Board' },
  { key: 'categories', label: 'Categories' },
  { key: 'faqs', label: 'FAQs' },
];

const TYPE_ICONS = {
  'Research Paper': FileText,
  Announcement: Megaphone,
  'Conference & Event': CalendarDays,
  'Blog Article': Newspaper,
  Journal: BookOpen,
  Author: Users,
  'Editorial Board': Award,
  Category: FolderTree,
  FAQ: HelpCircle,
  Page: Sparkles,
};

const GlobalSearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQ = searchParams.get('q') || '';
  const initialType = searchParams.get('type') || 'all';

  const [queryInput, setQueryInput] = useState(initialQ);
  const [debouncedQ, setDebouncedQ] = useState(initialQ);
  const [activeType, setActiveType] = useState(initialType);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState({ items: [], suggestions: [], counts: {}, total: 0 });

  useEffect(() => {
    const paramQ = searchParams.get('q') || '';
    const paramType = searchParams.get('type') || 'all';
    setQueryInput(paramQ);
    setDebouncedQ(paramQ);
    setActiveType(paramType);
  }, [searchParams]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQ(queryInput);
    }, 200);
    return () => clearTimeout(timer);
  }, [queryInput]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get('/public/search', {
        params: { q: debouncedQ.trim(), type: activeType, limit: 25 },
      })
      .then((res) => {
        if (!active) return;
        setResults(res.data.data || { items: [], suggestions: [], counts: {}, total: 0 });
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [debouncedQ, activeType]);

  const commitSearch = (nextQ, nextType = activeType) => {
    const next = new URLSearchParams();
    if (nextQ) next.set('q', nextQ);
    if (nextType && nextType !== 'all') next.set('type', nextType);
    setSearchParams(next, { replace: true });
  };

  return (
    <>
      <SeoHead
        title={debouncedQ ? `Search Results: ${debouncedQ}` : 'Search Entire Archive'}
        description="Search research papers, blogs, announcements, conferences, journals, authors, editorial board, categories, and FAQs across the Meridian Press database."
        canonicalPath="/search"
      />
      <GlassPageHeader
        badge="Unified Database Search"
        title="Search Across Everything"
        subtitle="Real-time text search with autocomplete suggestions across papers, announcements, events, blogs, journals, authors, editorial board, and FAQs."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 space-y-6">
        <div className="glass-surface-strong rounded-3xl p-5 sm:p-6 shadow-editorial">
          <LiveSearchInput
            value={queryInput}
            onChange={(val) => setQueryInput(val)}
            onSubmit={(val) => commitSearch(val, activeType)}
            onSuggestionPick={(term) => commitSearch(term, activeType)}
            placeholder="Type any topic, paper title, announcement, event, blog, author, or FAQ..."
            autoFocus
          />

          <div className="mt-4 flex flex-wrap gap-2">
            {GROUP_TABS.map((t) => {
              const cnt = results.counts?.[t.key];
              const active = activeType === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => {
                    setActiveType(t.key);
                    commitSearch(queryInput.trim(), t.key);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors inline-flex items-center gap-1.5 ${
                    active ? 'btn-accent' : 'btn-surface text-[#17191D]'
                  }`}
                >
                  <span>{t.label}</span>
                  {typeof cnt === 'number' && debouncedQ.trim() && (
                    <span
                      className={`text-[10.5px] font-mono px-1.5 py-0.5 rounded-full ${
                        active ? 'bg-white/20 text-white' : 'bg-[#EEEDE9] text-[#555555]'
                      }`}
                    >
                      {cnt}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 gap-5">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-36 bg-[#FFFFFF] rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : results.items?.length === 0 ? (
          <div className="bg-[#FFFFFF] rounded-3xl p-10 text-center shadow-editorial space-y-2">
            <Search className="w-8 h-8 text-[#256FA3] mx-auto" />
            <h2 className="text-lg font-semibold text-[#17191D]">
              No database records matched &ldquo;{debouncedQ}&rdquo;
            </h2>
            <p className="text-sm text-[#777777]">
              Try shorter keywords (such as &ldquo;AI&rdquo;, &ldquo;Symposium&rdquo;, &ldquo;Clinical&rdquo;, or &ldquo;Open Access&rdquo;) or switch to All Results.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-5">
            {results.items.map((item) => {
              const Icon = TYPE_ICONS[item.type] || FileText;
              return (
                <Link
                  key={`${item.group}-${item.id}`}
                  to={item.url}
                  className="bg-[#FFFFFF] rounded-2xl p-5 shadow-editorial-sm hover:shadow-editorial-hover transition-all flex gap-4 items-start group no-underline"
                >
                  {item.imageUrl ? (
                    <SmartImage
                      src={item.imageUrl}
                      alt={item.title}
                      width={240}
                      className="w-20 h-20 rounded-xl object-cover shrink-0 bg-[#EEEDE9]"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-[#EBF3FA] text-[#256FA3] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#EBF3FA] text-[#256FA3] text-[10.5px] font-medium">
                        {item.type}
                      </span>
                      {item.date && <span className="text-[11px] text-[#777777]">{formatDate(item.date)}</span>}
                    </div>
                    <h2 className="text-base font-semibold text-[#17191D] group-hover:text-[#256FA3] transition-colors line-clamp-2">
                      {item.title}
                    </h2>
                    {item.subtitle && (
                      <p className="text-xs font-medium text-[#777777] mt-1 truncate">{item.subtitle}</p>
                    )}
                    {item.snippet && (
                      <p className="text-xs text-[#777777] mt-1.5 line-clamp-2 leading-relaxed">{item.snippet}</p>
                    )}
                  </div>

                  <ArrowRight className="w-4 h-4 text-[#777777] group-hover:text-[#256FA3] shrink-0 mt-1" />
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
};

export default GlobalSearchPage;
