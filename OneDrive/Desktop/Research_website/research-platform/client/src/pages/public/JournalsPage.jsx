import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Calendar, FileText } from 'lucide-react';
import api from '../../services/api';
import SeoHead from '../../components/seo/SeoHead';
import GlassPageHeader from '../../components/common/GlassPageHeader';
import SmartImage from '../../components/common/SmartImage';
import Tilt3DCard from '../../components/ui/Tilt3DCard';
import { StaggerGrid, StaggerItem } from '../../components/ui/MotionPrimitives';
import { stripHtml } from '../../utils/format';

const coverFallbacks = [
  'from-[#256FA3]/75 via-[#FFFFFF]/90 to-[#256FA3]/70',
  'from-[#256FA3]/75 via-[#256FA3]/65 to-[#DCDDDF]/80',
  'from-[#DCDDDF]/85 via-[#FFFFFF]/90 to-[#256FA3]/70',
];

const JournalsPage = () => {
  const [journals, setJournals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/public/journals')
      .then((res) => setJournals(res.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <SeoHead
        title="Academic Journals"
        description="Explore academic journals published by Meridian Press & Research Institute."
        canonicalPath="/journals"
      />
      <GlassPageHeader
        badge="Scholarly Periodicals"
        title="Research Journals"
        subtitle="Our flagship scholarly journals cover computing, artificial intelligence, medical science, environmental studies, economics, and governance."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9">
        {loading ? (
          <div className="grid md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-72 glass-surface rounded-3xl animate-pulse" />
            ))}
          </div>
        ) : (
          <StaggerGrid className="grid md:grid-cols-2 lg:grid-cols-3 gap-7">
            {journals.map((j, idx) => (
              <StaggerItem key={j._id}>
                <Tilt3DCard
                  as="article"
                  maxTilt={6}
                  scaleOnHover={1.018}
                  className="glass-surface-strong rounded-[2rem] p-5 flex flex-col justify-between shadow-editorial hover:shadow-editorial-hover h-full group"
                >
                  <div>
                    <Link to={`/journals/${j.slug}`} className="block aspect-[4/3] relative rounded-2xl overflow-hidden shadow-editorial-sm mb-5">
                      {j.coverImageUrl ? (
                        <SmartImage
                          src={j.coverImageUrl}
                          alt={`${j.name} journal cover`}
                          width={750}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className={`w-full h-full p-5 flex flex-col justify-between bg-gradient-to-br ${coverFallbacks[idx % coverFallbacks.length]} text-[#17191D]`}>
                          <span className="font-mono text-xs font-medium uppercase tracking-widest px-3 py-1 rounded-full bg-[#FFFFFF]/85 self-start">
                            {j.abbreviation}
                          </span>
                          <BookOpen className="w-8 h-8 text-[#17191D]/65 self-end" />
                        </div>
                      )}
                      {j.abbreviation && (
                        <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#FFFFFF]/90 text-[11px] font-mono font-medium text-[#17191D] shadow-editorial-sm">
                          {j.abbreviation}
                        </span>
                      )}
                    </Link>

                    <div className="px-1">
                      <div className="flex items-center justify-between text-xs text-[#777777] mb-2.5">
                        <span className="font-mono">{j.issn ? `ISSN ${j.issn}` : j.abbreviation}</span>
                        <span className="inline-flex items-center gap-1 font-normal">
                          <Calendar className="w-3.5 h-3.5 text-[#256FA3]" />
                          {j.publicationFrequency}
                        </span>
                      </div>
                      <h2 className="text-xl font-semibold text-[#17191D] leading-snug mb-2">
                        <Link to={`/journals/${j.slug}`} className="hover:text-[#256FA3] transition-colors">
                          {j.name}
                        </Link>
                      </h2>
                      <p className="text-sm font-normal text-[#777777] line-clamp-3 leading-relaxed">
                        {stripHtml(j.description)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 px-1 flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 text-[#777777] font-medium">
                      <FileText className="w-3.5 h-3.5 text-[#256FA3]" /> {j.paperCount || 0} Published Papers
                    </span>
                    <Link
                      to={`/journals/${j.slug}`}
                      className="btn-accent inline-flex items-center gap-1 px-4 py-2 rounded-full text-xs font-medium"
                    >
                      View Journal <ArrowRight className="w-3.5 h-3.5 text-[#256FA3]" />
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

export default JournalsPage;
