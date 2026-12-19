import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Building2, BookOpen } from 'lucide-react';
import api from '../../services/api';
import SeoHead from '../../components/seo/SeoHead';
import GlassPageHeader from '../../components/common/GlassPageHeader';
import SmartImage from '../../components/common/SmartImage';
import Tilt3DCard from '../../components/ui/Tilt3DCard';
import { StaggerGrid, StaggerItem } from '../../components/ui/MotionPrimitives';

const AuthorsPage = () => {
  const [authors, setAuthors] = useState([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);

  const loadAuthors = (query = '') => {
    setLoading(true);
    api
      .get('/public/authors', { params: { q: query } })
      .then((res) => setAuthors(res.data.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAuthors();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    loadAuthors(q);
  };

  return (
    <>
      <SeoHead
        title="Contributing Authors & Researchers"
        description="Directory of contributing researchers, academics, and institutional scholars publishing with Meridian Press & Research Institute."
        canonicalPath="/authors"
      />
      <GlassPageHeader
        badge="Scholarly Community"
        title="Authors & Researchers"
        subtitle="Explore contributing researchers and browse their open-access publications."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9">
        <form onSubmit={handleSearch} className="max-w-lg mb-8 flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#777777] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search authors by name, affiliation, or country..."
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-2xl glass-input"
            />
          </div>
          <button type="submit" className="btn-accent px-5 py-2.5 rounded-2xl text-sm font-medium">
            Filter
          </button>
        </form>

        {loading ? (
          <div className="grid md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-44 glass-surface rounded-3xl animate-pulse" />
            ))}
          </div>
        ) : authors.length === 0 ? (
          <div className="glass-surface rounded-3xl p-8 text-center text-sm text-[#777777]">
            No matching authors found.
          </div>
        ) : (
          <StaggerGrid className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {authors.map((a, idx) => (
              <StaggerItem key={a._id}>
                <Tilt3DCard
                  maxTilt={5.5}
                  className="glass-surface hover:glass-surface-strong rounded-[2rem] p-6 flex flex-col justify-between shadow-editorial-sm hover:shadow-editorial h-full"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {a.avatarUrl ? (
                          <SmartImage
                            src={a.avatarUrl}
                            alt={`${a.name} profile portrait`}
                            width={160}
                            className="w-12 h-12 rounded-2xl object-cover shrink-0 shadow-editorial-sm"
                          />
                        ) : (
                          <div
                            className={`w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center text-sm font-semibold text-[#17191D] shadow-editorial-sm ${
                              idx % 2 === 0 ? 'bg-[#256FA3]/65' : 'bg-[#256FA3]/65'
                            }`}
                          >
                            {(a.name || 'AR')
                              .split(' ')
                              .slice(0, 2)
                              .map((p) => p[0])
                              .join('')}
                          </div>
                        )}
                        <div>
                          <h2 className="text-lg font-semibold text-[#17191D]">{a.name}</h2>
                          {a.orcid && (
                            <span className="text-[11px] font-mono text-[#256FA3]">ORCID: {a.orcid}</span>
                          )}
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-full text-xs font-mono bg-[#256FA3]/55 text-[#17191D] font-medium shrink-0">
                        {a.paperCount} {a.paperCount === 1 ? 'paper' : 'papers'}
                      </span>
                    </div>

                    <div className="mt-3.5 space-y-1.5 text-xs font-normal text-[#777777]">
                      {a.affiliation && (
                        <div className="flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-[#256FA3] shrink-0" />
                          <span>{a.affiliation}</span>
                        </div>
                      )}
                      {a.country && (
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#256FA3] shrink-0" />
                          <span>{a.country}</span>
                        </div>
                      )}
                    </div>

                    {a.bio && <p className="mt-3 text-xs font-normal text-[#777777] leading-relaxed">{a.bio}</p>}
                    {a.researchInterests?.length > 0 && (
                      <div className="mt-3.5 flex flex-wrap gap-1.5">
                        {a.researchInterests.map((ri, idx2) => (
                          <span key={idx2} className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#FFFFFF]/85 text-[#17191D]">
                            {ri}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-5 pt-2 flex justify-between items-center text-xs">
                    <Link
                      to={`/research?q=${encodeURIComponent(a.name)}`}
                      className="btn-surface inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-medium text-[#17191D]"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-[#256FA3]" /> View Publications
                    </Link>
                  </div>
                </Tilt3DCard>
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}
      </div>
    </>
  );
};

export default AuthorsPage;
