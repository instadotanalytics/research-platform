import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarDays,
  FileText,
  FolderTree,
  HelpCircle,
  Loader2,
  Megaphone,
  Newspaper,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import api from '../../services/api';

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

const LiveSearchInput = ({
  value,
  onChange,
  onSubmit,
  onSuggestionPick,
  onClose,
  placeholder = 'Search papers, blogs, announcements, events, journals, authors...',
  autoFocus = false,
  buttonLabel = 'Search',
  scopeLabel = 'All Database Content',
  className = '',
}) => {
  const navigate = useNavigate();
  const containerRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [payload, setPayload] = useState({ items: [], suggestions: [], total: 0 });

  useEffect(() => {
    const onDocClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const trimmed = String(value || '').trim();
    const timer = setTimeout(() => {
      setFetching(true);
      api
        .get('/public/search', { params: { q: trimmed, mode: 'suggest' } })
        .then((res) => {
          setPayload(res.data.data || { items: [], suggestions: [], total: 0 });
        })
        .catch(() => {})
        .finally(() => setFetching(false));
    }, 180);

    return () => clearTimeout(timer);
  }, [value, open]);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    setOpen(false);
    if (onSubmit) {
      onSubmit(String(value || '').trim());
    } else if (String(value || '').trim()) {
      onClose?.();
      navigate(`/search?q=${encodeURIComponent(String(value).trim())}`);
    }
  };

  const handleSelectChip = (term) => {
    onChange(term);
    if (onSuggestionPick) {
      onSuggestionPick(term);
    }
    setOpen(true);
  };

  const handleNavigateItem = (url) => {
    setOpen(false);
    onClose?.();
    navigate(url);
  };

  const trimmedVal = String(value || '').trim();

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <form onSubmit={handleFormSubmit} className="flex items-center gap-2">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-[#256FA3] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            autoFocus={autoFocus}
            value={value}
            onFocus={() => setOpen(true)}
            onChange={(e) => {
              onChange(e.target.value);
              setOpen(true);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setOpen(false);
            }}
            placeholder={placeholder}
            aria-label={placeholder}
            className="w-full pl-10 pr-9 py-2.5 text-sm rounded-xl glass-input"
          />
          {value && (
            <button
              type="button"
              aria-label="Clear search query"
              onClick={() => {
                onChange('');
                onSuggestionPick?.('');
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-[#777777] hover:text-[#17191D] hover:bg-[#EEEDE9]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <button
          type="submit"
          className="btn-accent px-5 py-2.5 rounded-xl text-sm font-medium inline-flex items-center gap-1.5 shrink-0"
        >
          <span>{buttonLabel}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </form>

      {open && (
        <div className="absolute left-0 right-0 mt-2 bg-[#FFFFFF] rounded-2xl shadow-editorial-hover border border-[#DCDDDF]/70 z-50 overflow-hidden max-h-[70vh] flex flex-col">
          <div className="px-4 py-2.5 bg-[#F7F6F3] flex items-center justify-between text-[11px] text-[#777777] shrink-0">
            <span className="font-medium text-[#17191D]">
              {trimmedVal ? `Live suggestions across ${scopeLabel}` : 'Popular Topics & Recent Entries'}
            </span>
            {fetching ? (
              <span className="inline-flex items-center gap-1 text-[#256FA3]">
                <Loader2 className="w-3 h-3 animate-spin" /> Searching DB...
              </span>
            ) : (
              <span>{payload.total || 0} matches</span>
            )}
          </div>

          <div className="overflow-y-auto p-3 space-y-3">
            {/* Suggested Search Chips */}
            {payload.suggestions?.length > 0 && (
              <div>
                <div className="px-1 text-[10.5px] font-semibold uppercase tracking-wider text-[#777777] mb-1.5">
                  Suggestions
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {payload.suggestions.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => handleSelectChip(term)}
                      className="px-3 py-1 rounded-full bg-[#EEEDE9] hover:bg-[#EBF3FA] text-[11.5px] font-medium text-[#17191D] hover:text-[#256FA3] transition-colors text-left truncate max-w-[260px]"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Direct Database Matches */}
            {payload.items?.length > 0 ? (
              <div className="space-y-1">
                <div className="px-1 text-[10.5px] font-semibold uppercase tracking-wider text-[#777777] mb-1">
                  Matching Records (Papers, Blogs, Announcements, Events &amp; More)
                </div>
                {payload.items.map((item) => {
                  const Icon = TYPE_ICONS[item.type] || FileText;
                  return (
                    <button
                      key={`${item.group}-${item.id}`}
                      type="button"
                      onClick={() => handleNavigateItem(item.url)}
                      className="w-full text-left flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#F7F6F3] transition-colors group"
                    >
                      <div className="w-8 h-8 rounded-lg bg-[#EBF3FA] text-[#256FA3] flex items-center justify-center shrink-0 mt-0.5">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 rounded-full bg-[#EEEDE9] text-[10px] font-medium text-[#17191D]">
                            {item.type}
                          </span>
                          <span className="text-xs font-semibold text-[#17191D] group-hover:text-[#256FA3] truncate">
                            {item.title}
                          </span>
                        </div>
                        {item.subtitle && (
                          <div className="text-[11px] text-[#777777] truncate mt-0.5">{item.subtitle}</div>
                        )}
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-[#777777] group-hover:text-[#256FA3] shrink-0 mt-2" />
                    </button>
                  );
                })}
              </div>
            ) : !fetching && trimmedVal ? (
              <div className="py-5 px-3 text-center text-xs text-[#777777]">
                No direct database matches found for &ldquo;{trimmedVal}&rdquo;. Try another keyword or browse full search.
              </div>
            ) : null}
          </div>

          {trimmedVal && (
            <Link
              to={`/search?q=${encodeURIComponent(trimmedVal)}`}
              onClick={() => {
                setOpen(false);
                onClose?.();
              }}
              className="px-4 py-2.5 bg-[#EBF3FA] hover:bg-[#256FA3] text-xs font-medium text-[#17191D] hover:text-[#FFFFFF] transition-colors flex items-center justify-between shrink-0 no-underline"
            >
              <span>View all database results for &ldquo;{trimmedVal}&rdquo;</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      )}
    </div>
  );
};

export default LiveSearchInput;
