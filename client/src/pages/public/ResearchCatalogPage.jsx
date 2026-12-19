import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Calendar,
  Download,
  LayoutGrid,
  List,
  Search,
  SlidersHorizontal,
  Tag,
  X,
} from 'lucide-react';
import api from '../../services/api';
import PaperCard from '../../components/research/PaperCard';
import SeoHead from '../../components/seo/SeoHead';
import GlassPageHeader from '../../components/common/GlassPageHeader';
import { StaggerGrid, StaggerItem, ScrollReveal } from '../../components/ui/MotionPrimitives';
import { useSite } from '../../context/SiteContext';
import { useReadingList } from '../../context/ReadingListContext';
import { formatDate } from '../../utils/format';

const ResearchCatalogPage = () => {
  const { categories } = useSite();
  const { savedPapers, isSaved, toggleSave, setDrawerOpen } = useReadingList();
  const [searchParams, setSearchParams] = useSearchParams();

  const navigate = useNavigate();
  const suggestBoxRef = useRef(null);
  const [q, setQ] = useState(searchParams.get('q') || '');
  const [debouncedQ, setDebouncedQ] = useState(searchParams.get('q') || '');
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [suggestData, setSuggestData] = useState({ suggestions: [], items: [], total: 0 });
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [year, setYear] = useState(searchParams.get('year') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const [viewMode, setViewMode] = useState('grid');

  const [papers, setPapers] = useState([]);
  const [availableYears, setAvailableYears] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);

  const popularKeywords = useMemo(() => {
    const counts = new Map();
    papers.forEach((p) => {
      (p.keywords || []).forEach((kw) => {
        const clean = kw.trim();
        if (clean) counts.set(clean, (counts.get(clean) || 0) + 1);
      });
    });
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([kw]) => kw);
  }, [papers]);

  useEffect(() => {
    const paramQ = searchParams.get('q') || '';
    setQ(paramQ);
    setDebouncedQ(paramQ);
    setCategory(searchParams.get('category') || '');
    setYear(searchParams.get('year') || '');
    setSort(searchParams.get('sort') || 'newest');
    setPage(Number(searchParams.get('page')) || 1);
  }, [searchParams]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (suggestBoxRef.current && !suggestBoxRef.current.contains(e.target)) {
        setSuggestOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQ(q);
    }, 200);
    return () => clearTimeout(timer);
  }, [q]);

  useEffect(() => {
    if (!suggestOpen) return undefined;
    const timer = setTimeout(() => {
      api
        .get('/public/search', { params: { q: q.trim(), mode: 'suggest' } })
        .then((res) => setSuggestData(res.data.data || { suggestions: [], items: [], total: 0 }))
        .catch(() => {});
    }, 180);
    return () => clearTimeout(timer);
  }, [q, suggestOpen]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get('/public/papers', {
        params: { q: debouncedQ, category, year, sort, page, limit: 20 },
      })
      .then((res) => {
        if (!active) return;
        setPapers(res.data.data.papers || []);
        setPagination(res.data.data.pagination || { total: 0, page: 1, pages: 1 });
        setAvailableYears(res.data.data.availableYears || []);
      })
      .catch((err) => console.error(err))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [debouncedQ, category, year, sort, page]);

  const updateFilters = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([k, v]) => {
      if (v) next.set(k, v);
      else next.delete(k);
    });
    if (!updates.page) next.delete('page');
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateFilters({ q: q.trim(), page: 1 });
  };

  const clearAll = () => {
    setQ('');
    setSearchParams({});
  };

  return (
    <>
      <SeoHead
        title="Research Papers Archive"
        description="Search and explore academic research papers across computer science, AI, engineering, medicine, economics, and environmental science."
        canonicalPath="/research"
      />

      <GlassPageHeader
        badge="Scholarly Repository"
        title="Research Papers"
        subtitle="Browse open-access research publications, filter by discipline or publication year, and export citations in standard academic formats."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Quick 3D Pill Taxonomy Ribbon */}
        {categories.length > 0 && (
          <ScrollReveal className="flex flex-wrap gap-2 mb-5">
            <button
              type="button"
              onClick={() => updateFilters({ category: '' })}
              className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${
                !category ? 'btn-accent' : 'btn-surface text-[#17191D]'
              }`}
            >
              All Disciplines
            </button>
            {categories.map((cat) => (
              <button
                key={cat._id}
                type="button"
                onClick={() => updateFilters({ category: cat.slug })}
                className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${
                  category === cat.slug ? 'btn-accent' : 'btn-surface text-[#17191D]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </ScrollReveal>
        )}

        {/* Borderless Glass Filter Bar */}
        <div className="glass-surface-strong rounded-2xl p-5 mb-8 shadow-editorial">
          <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-3.5 items-center">
            <div ref={suggestBoxRef} className="lg:col-span-4 relative">
              <div className="relative flex items-center">
                <Search className="w-4 h-4 text-[#777777] absolute left-3.5 pointer-events-none" />
                <input
                  type="text"
                  value={q}
                  onFocus={() => setSuggestOpen(true)}
                  onChange={(e) => {
                    setQ(e.target.value);
                    setSuggestOpen(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setSuggestOpen(false);
                  }}
                  placeholder="Search title, author, keyword, or site topic..."
                  className="w-full pl-10 pr-8 py-2.5 text-sm rounded-xl glass-input"
                />
                {q && (
                  <button
                    type="button"
                    aria-label="Clear filter text"
                    onClick={() => {
                      setQ('');
                      setDebouncedQ('');
                      updateFilters({ q: '' });
                    }}
                    className="absolute right-2.5 p-1 rounded-full text-[#777777] hover:text-[#17191D] hover:bg-[#EEEDE9]"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {suggestOpen && (suggestData.suggestions?.length > 0 || suggestData.items?.length > 0) && (
                <div className="absolute left-0 right-0 sm:w-[440px] max-w-[92vw] mt-2 bg-[#FFFFFF] rounded-2xl shadow-editorial-hover border border-[#DCDDDF]/70 z-50 overflow-hidden max-h-[65vh] flex flex-col">
                  <div className="p-3 overflow-y-auto space-y-2.5">
                    {suggestData.suggestions?.length > 0 && (
                      <div>
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-[#777777] mb-1.5 px-1">
                          Suggested Topics &amp; Terms
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {suggestData.suggestions.slice(0, 6).map((term) => (
                            <button
                              key={term}
                              type="button"
                              onClick={() => {
                                setQ(term);
                                setDebouncedQ(term);
                                setSuggestOpen(false);
                                updateFilters({ q: term, page: 1 });
                              }}
                              className="px-2.5 py-1 rounded-full bg-[#EEEDE9] hover:bg-[#EBF3FA] text-[11px] font-medium text-[#17191D] hover:text-[#256FA3] transition-colors truncate max-w-[220px]"
                            >
                              {term}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {suggestData.items?.length > 0 && (
                      <div className="space-y-1">
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-[#777777] px-1">
                          Direct Database Matches
                        </div>
                        {suggestData.items.slice(0, 8).map((item) => (
                          <button
                            key={`${item.group}-${item.id}`}
                            type="button"
                            onClick={() => {
                              setSuggestOpen(false);
                              navigate(item.url);
                            }}
                            className="w-full text-left flex items-center justify-between gap-2 p-2 rounded-xl hover:bg-[#F7F6F3] transition-colors"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="px-2 py-0.5 rounded-full bg-[#EBF3FA] text-[#256FA3] text-[9.5px] font-medium shrink-0">
                                  {item.type}
                                </span>
                                <span className="text-xs font-semibold text-[#17191D] truncate">{item.title}</span>
                              </div>
                              {item.subtitle && (
                                <div className="text-[10.5px] text-[#777777] truncate mt-0.5">{item.subtitle}</div>
                              )}
                            </div>
                            <ArrowRight className="w-3.5 h-3.5 text-[#256FA3] shrink-0" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {q.trim() && (
                    <Link
                      to={`/search?q=${encodeURIComponent(q.trim())}`}
                      onClick={() => setSuggestOpen(false)}
                      className="px-3.5 py-2.5 bg-[#EBF3FA] hover:bg-[#256FA3] text-xs font-medium text-[#17191D] hover:text-[#FFFFFF] flex items-center justify-between transition-colors no-underline"
                    >
                      <span>Search all papers, blogs, events &amp; announcements for &ldquo;{q.trim()}&rdquo;</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              )}
            </div>

            <div className="lg:col-span-3">
              <select
                value={category}
                onChange={(e) => updateFilters({ category: e.target.value })}
                aria-label="Filter by category"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl glass-input truncate"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <select
                value={year}
                onChange={(e) => updateFilters({ year: e.target.value })}
                aria-label="Filter by year"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl glass-input"
              >
                <option value="">All Years</option>
                {availableYears.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-3 flex gap-2">
              <select
                value={sort}
                onChange={(e) => updateFilters({ sort: e.target.value })}
                aria-label="Sort papers"
                className="flex-1 min-w-0 px-3.5 py-2.5 text-sm rounded-xl glass-input"
              >
                <option value="newest">Newest First</option>
                <option value="alphabetical">A – Z (Title)</option>
                <option value="popular">Most Downloaded</option>
                <option value="oldest">Oldest First</option>
              </select>
              <button
                type="submit"
                className="btn-accent px-5 py-2.5 rounded-xl text-sm font-medium shrink-0"
              >
                Search
              </button>
            </div>
          </form>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#777777]">
            <div className="inline-flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#256FA3]" />
              <span>
                Showing <span className="font-semibold text-[#17191D]">{papers.length}</span> of{' '}
                <span className="font-semibold text-[#17191D]">{pagination.total}</span> published papers
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFFFFF] text-[#17191D] hover:bg-[#17191D] hover:text-[#FFFFFF] font-medium transition-colors shadow-editorial-sm"
              >
                <Bookmark className="w-3.5 h-3.5 text-[#256FA3]" />
                Saved Library ({savedPapers.length})
              </button>

              <div className="inline-flex items-center rounded-full bg-[#EEEDE9] p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-medium transition-colors ${
                    viewMode === 'grid' ? 'bg-[#FFFFFF] text-[#17191D] shadow-editorial-sm' : 'text-[#777777]'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" /> Grid
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-medium transition-colors ${
                    viewMode === 'list' ? 'bg-[#FFFFFF] text-[#17191D] shadow-editorial-sm' : 'text-[#777777]'
                  }`}
                >
                  <List className="w-3.5 h-3.5" /> Bibliography
                </button>
              </div>

              {(q || category || year || sort !== 'newest') && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#EEEDE9] text-[#17191D] font-medium hover:bg-[#17191D] hover:text-white transition-colors"
                >
                  <X className="w-3.5 h-3.5" /> Reset Filters
                </button>
              )}
            </div>
          </div>

          {popularKeywords.length > 0 && (
            <div className="mt-4 pt-3 border-t border-[#DCDDDF]/60 flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#777777] mr-1">
                <Tag className="w-3 h-3 text-[#256FA3]" /> Research Topics:
              </span>
              {popularKeywords.map((kw) => (
                <button
                  key={kw}
                  type="button"
                  onClick={() => {
                    setQ(kw);
                    updateFilters({ q: kw, page: 1 });
                  }}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors ${
                    q.toLowerCase() === kw.toLowerCase()
                      ? 'bg-[#256FA3] text-[#FFFFFF]'
                      : 'bg-[#FFFFFF] text-[#777777] hover:text-[#17191D]'
                  }`}
                >
                  {kw}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Results */}
        {loading ? (
          <div className="grid md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-56 glass-surface rounded-3xl animate-pulse" />
            ))}
          </div>
        ) : papers.length === 0 ? (
          <div className="glass-surface-strong rounded-[2rem] p-12 text-center shadow-editorial">
            <h2 className="text-xl font-semibold text-[#17191D]">No Matching Publications Found</h2>
            <p className="text-sm font-normal text-[#777777] mt-1.5">
              Try broadening your search terms or clearing active category/year filters.
            </p>
            <button
              type="button"
              onClick={clearAll}
              className="mt-5 btn-accent px-5 py-2.5 rounded-full text-xs font-medium"
            >
              Show All Papers
            </button>
          </div>
        ) : viewMode === 'list' ? (
          <div className="space-y-3">
            {papers.map((paper) => {
              const saved = isSaved(paper._id);
              const apiBase = import.meta.env.VITE_API_BASE_URL || '/api';
              return (
                <div
                  key={paper._id}
                  className="bg-[#FFFFFF] rounded-2xl p-5 shadow-editorial-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#777777]">
                      <span className="font-medium text-[#256FA3]">{paper.category?.name || paper.categoryName}</span>
                      <span>&bull;</span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> {formatDate(paper.publicationDate)}
                      </span>
                      {paper.journalName && (
                        <>
                          <span>&bull;</span>
                          <span className="italic">{paper.journalName}</span>
                        </>
                      )}
                    </div>
                    <Link
                      to={`/research/${paper.slug}`}
                      className="block font-serif text-lg font-semibold text-[#17191D] hover:text-[#256FA3] transition-colors no-underline"
                    >
                      {paper.title}
                    </Link>
                    <div className="text-xs text-[#777777]">
                      {paper.authorName}
                      {paper.coAuthors?.length > 0 ? ` + ${paper.coAuthors.length} co-author(s)` : ''}
                      {paper.doi ? ` • DOI: ${paper.doi}` : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleSave(paper)}
                      className={`p-2 rounded-full transition-colors ${
                        saved ? 'bg-[#256FA3]/15 text-[#256FA3]' : 'bg-[#EEEDE9] text-[#777777] hover:text-[#17191D]'
                      }`}
                      title={saved ? 'Saved in Library' : 'Save to Library'}
                    >
                      {saved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                    </button>
                    <Link
                      to={`/research/${paper.slug}`}
                      className="btn-surface px-4 py-2 rounded-full text-xs font-medium no-underline"
                    >
                      Abstract &amp; Cite
                    </Link>
                    <a
                      href={`${apiBase}/public/papers/${paper._id}/pdf?download=1`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-accent inline-flex items-center gap-1 px-4 py-2 rounded-full text-xs font-medium no-underline"
                    >
                      <Download className="w-3.5 h-3.5" /> PDF
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <StaggerGrid className="grid md:grid-cols-2 gap-6">
            {papers.map((paper) => (
              <StaggerItem key={paper._id}>
                <PaperCard paper={paper} />
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="mt-8 flex justify-center gap-2">
            {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => updateFilters({ page: p })}
                className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${
                  p === pagination.page ? 'btn-accent' : 'btn-surface text-[#17191D]'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default ResearchCatalogPage;
