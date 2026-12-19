import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Calendar, User, ArrowRight } from 'lucide-react';
import api from '../../services/api';
import SeoHead from '../../components/seo/SeoHead';
import GlassPageHeader from '../../components/common/GlassPageHeader';
import SmartImage from '../../components/common/SmartImage';
import Tilt3DCard from '../../components/ui/Tilt3DCard';
import { ScrollReveal, StaggerGrid, StaggerItem } from '../../components/ui/MotionPrimitives';
import { formatDate, truncateText } from '../../utils/format';

const BlogsPage = () => {
  const [blogs, setBlogs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCat, setSelectedCat] = useState('');
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);

  const loadBlogs = (query = q, cat = selectedCat) => {
    setLoading(true);
    api
      .get('/public/blogs', { params: { q: query, category: cat, limit: 24 } })
      .then((res) => {
        setBlogs(res.data.data.blogs || []);
        setCategories(res.data.data.categories || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBlogs('', '');
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    loadBlogs(q, selectedCat);
  };

  const lead = blogs[0] || null;
  const rest = blogs.slice(1);

  return (
    <>
      <SeoHead
        title="Academic Blogs & Articles"
        description="Read essays on research methodology, scholarly writing, reproducibility, and academic ethics."
        canonicalPath="/blogs"
      />
      <GlassPageHeader
        badge="Editorial Commentary"
        title="Blogs & Academic Articles"
        subtitle="Perspectives on artificial intelligence, research methodology, publishing standards, and scientific innovation."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9">
        <div className="glass-surface-strong rounded-[2rem] p-4 sm:p-5 mb-8 flex flex-wrap items-center justify-between gap-4 shadow-editorial">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedCat('');
                loadBlogs(q, '');
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                selectedCat === '' ? 'btn-accent' : 'btn-surface text-[#17191D]'
              }`}
            >
              All Topics
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCat(cat);
                  loadBlogs(q, cat);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                  selectedCat === cat ? 'btn-accent' : 'btn-surface text-[#17191D]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <form onSubmit={handleSearch} className="flex gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-[#777777] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search articles..."
                className="w-full pl-10 pr-3 py-2 text-sm rounded-2xl glass-input"
              />
            </div>
            <button type="submit" className="btn-accent px-4 py-2 rounded-2xl text-xs font-medium">
              Search
            </button>
          </form>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-64 glass-surface rounded-3xl animate-pulse" />
            ))}
          </div>
        ) : blogs.length === 0 ? (
          <div className="glass-surface rounded-3xl p-10 text-center text-sm text-[#777777]">
            No articles match your filter.
          </div>
        ) : (
          <div className="space-y-8">
            {/* Editorial Magazine Lead Feature */}
            {lead && (
              <ScrollReveal direction="depth">
                <Tilt3DCard
                  as="article"
                  maxTilt={3.5}
                  className="glass-surface-strong rounded-[2.25rem] p-5 sm:p-8 shadow-editorial hover:shadow-editorial-hover group"
                >
                  <div className="grid lg:grid-cols-12 gap-7 items-center">
                    {lead.featuredImageUrl && (
                      <Link
                        to={`/blogs/${lead.slug}`}
                        className="lg:col-span-6 rounded-2xl overflow-hidden shadow-editorial-sm block h-64 sm:h-80"
                      >
                        <SmartImage
                          src={lead.featuredImageUrl}
                          alt={`${lead.title} — ${lead.category}`}
                          width={950}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </Link>
                    )}
                    <div className={lead.featuredImageUrl ? 'lg:col-span-6' : 'lg:col-span-12'}>
                      <div className="flex flex-wrap items-center gap-2.5 text-xs mb-3">
                        <span className="px-3 py-1 rounded-full bg-[#256FA3]/55 text-[#17191D] font-medium">
                          {lead.category}
                        </span>
                        <span className="px-3 py-1 rounded-full bg-[#256FA3]/45 text-[#17191D] font-medium">
                          Editorial Highlight
                        </span>
                        <span className="text-[#777777] ml-auto inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" /> {formatDate(lead.publishedAt)}
                        </span>
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-semibold text-[#17191D] leading-snug">
                        <Link to={`/blogs/${lead.slug}`} className="hover:text-[#256FA3] transition-colors">
                          {lead.title}
                        </Link>
                      </h2>
                      <p className="mt-3 text-sm font-normal text-[#777777] leading-relaxed">
                        {truncateText(lead.excerpt, 220)}
                      </p>
                      <div className="mt-6 flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-1.5 text-[#777777]">
                          <User className="w-3.5 h-3.5" /> {lead.authorName}
                        </span>
                        <Link
                          to={`/blogs/${lead.slug}`}
                          className="btn-accent px-5 py-2.5 rounded-full text-xs font-medium inline-flex items-center gap-1.5"
                        >
                          Read Full Essay <ArrowRight className="w-3.5 h-3.5 text-[#256FA3]" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </Tilt3DCard>
              </ScrollReveal>
            )}

            {/* Staggered Article Cards */}
            {rest.length > 0 && (
              <StaggerGrid className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {rest.map((b) => (
                  <StaggerItem key={b._id}>
                    <Tilt3DCard
                      as="article"
                      maxTilt={5}
                      scaleOnHover={1.015}
                      className="glass-surface hover:glass-surface-strong rounded-[2rem] overflow-hidden flex flex-col justify-between shadow-editorial-sm hover:shadow-editorial h-full group"
                    >
                      <div>
                        {b.featuredImageUrl && (
                          <Link to={`/blogs/${b.slug}`} className="block h-44 overflow-hidden">
                            <SmartImage
                              src={b.featuredImageUrl}
                              alt={`${b.title} — ${b.category}`}
                              width={700}
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          </Link>
                        )}
                        <div className="p-6">
                          <div className="flex items-center justify-between text-xs text-[#777777] mb-2.5">
                            <span className="px-2.5 py-0.5 rounded-full bg-[#256FA3]/55 text-[#17191D] font-medium text-[11px]">
                              {b.category}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5" /> {formatDate(b.publishedAt)}
                            </span>
                          </div>
                          <h2 className="text-lg font-semibold text-[#17191D] leading-snug mb-2">
                            <Link to={`/blogs/${b.slug}`} className="hover:text-[#256FA3] transition-colors">
                              {b.title}
                            </Link>
                          </h2>
                          <p className="text-sm font-normal text-[#777777] leading-relaxed">
                            {truncateText(b.excerpt, 145)}
                          </p>
                        </div>
                      </div>
                      <div className="px-6 pb-5 flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-1 text-[#777777]">
                          <User className="w-3.5 h-3.5" /> {b.authorName}
                        </span>
                        <Link to={`/blogs/${b.slug}`} className="font-medium text-[#17191D] hover:text-[#256FA3]">
                          Read More &rarr;
                        </Link>
                      </div>
                    </Tilt3DCard>
                  </StaggerItem>
                ))}
              </StaggerGrid>
            )}
          </div>
        )}
      </div>
    </>
  );
};

export default BlogsPage;
