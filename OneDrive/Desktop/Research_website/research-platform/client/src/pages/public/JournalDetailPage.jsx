import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BookOpen, Calendar, ChevronRight } from 'lucide-react';
import api from '../../services/api';
import SeoHead from '../../components/seo/SeoHead';
import PaperCard from '../../components/research/PaperCard';
import GlassPageHeader from '../../components/common/GlassPageHeader';
import Tilt3DCard from '../../components/ui/Tilt3DCard';
import { StaggerGrid, StaggerItem, ScrollReveal } from '../../components/ui/MotionPrimitives';
import { formatDate, stripHtml } from '../../utils/format';

const JournalDetailPage = () => {
  const { slug } = useParams();
  const [journal, setJournal] = useState(null);
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/public/journals/${slug}`)
      .then((res) => {
        setJournal(res.data.data.journal);
        setPapers(res.data.data.papers || []);
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return <div className="max-w-6xl mx-auto px-4 py-14 h-64 glass-surface rounded-3xl animate-pulse" />;
  }

  if (!journal) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="glass-surface-strong rounded-[2rem] p-10 shadow-editorial">
          <h1 className="text-3xl text-[#17191D] font-semibold">Journal Not Found</h1>
          <Link to="/journals" className="btn-accent inline-block mt-4 px-5 py-2.5 rounded-full text-sm font-medium">
            Back to Journals
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <SeoHead
        title={journal.name}
        description={stripHtml(journal.description).slice(0, 160)}
        canonicalPath={`/journals/${journal.slug}`}
      />

      <GlassPageHeader
        badge={journal.abbreviation}
        title={journal.name}
        backgroundImage={journal.coverImageUrl || ''}
      >
        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[#777777]">
          <span className="inline-flex items-center gap-1">
            <Link to="/" className="hover:text-[#17191D]">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link to="/journals" className="hover:text-[#17191D]">Journals</Link>
          </span>
          {journal.issn && (
            <span className="px-3 py-1 rounded-full bg-[#FFFFFF]/85 font-mono text-[#17191D] shadow-editorial-sm">
              ISSN: {journal.issn}
            </span>
          )}
          <span className="px-3 py-1 rounded-full bg-[#256FA3]/55 font-medium text-[#17191D]">
            Frequency: {journal.publicationFrequency}
          </span>
          <span className="px-3 py-1 rounded-full bg-[#256FA3]/55 font-medium text-[#17191D]">
            Articles: {papers.length}
          </span>
        </div>
      </GlassPageHeader>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
          <ScrollReveal>
            <section className="glass-surface-strong rounded-[2rem] p-7 sm:p-8 shadow-editorial">
              <h2 className="text-xl font-semibold text-[#17191D] mb-3">About the Journal</h2>
              <div className="academic-prose" dangerouslySetInnerHTML={{ __html: journal.description }} />
              {journal.researchScope && (
                <div className="mt-6 pt-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#17191D] mb-2">
                    Research Scope &amp; Aims
                  </h3>
                  <div className="academic-prose text-sm" dangerouslySetInnerHTML={{ __html: journal.researchScope }} />
                </div>
              )}
              {journal.guidelines && (
                <div className="mt-6 pt-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#17191D] mb-2">
                    Submission Guidelines
                  </h3>
                  <div className="academic-prose text-sm" dangerouslySetInnerHTML={{ __html: journal.guidelines }} />
                </div>
              )}
            </section>
          </ScrollReveal>

          <section>
            <h2 className="text-2xl font-semibold text-[#17191D] mb-5">
              Published Papers ({papers.length})
            </h2>
            {papers.length === 0 ? (
              <div className="glass-surface rounded-3xl p-8 text-center text-sm text-[#777777]">
                No papers published in this journal yet.
              </div>
            ) : (
              <StaggerGrid className="space-y-5">
                {papers.map((p) => (
                  <StaggerItem key={p._id}>
                    <PaperCard paper={p} />
                  </StaggerItem>
                ))}
              </StaggerGrid>
            )}
          </section>
        </div>

        <aside className="lg:col-span-4 space-y-6">
          <div className="glass-surface-strong rounded-[2rem] p-6 shadow-editorial">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#17191D] mb-4 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-[#256FA3]" /> Volumes &amp; Issues
            </h3>
            {journal.volumes?.length > 0 ? (
              <div className="space-y-4">
                {journal.volumes.map((vol, i) => (
                  <div key={i} className="rounded-2xl bg-[#FFFFFF]/75 p-3.5 shadow-editorial-sm">
                    <div className="text-sm font-semibold text-[#17191D]">
                      {vol.volumeNumber} ({vol.year})
                    </div>
                    <ul className="mt-2 space-y-1.5 pl-2">
                      {(vol.issues || []).map((iss, j) => (
                        <li key={j} className="text-xs font-normal text-[#777777]">
                          <span className="font-semibold text-[#17191D]">{iss.issueNumber}</span>
                          {iss.title ? ` — ${iss.title}` : ''}
                          {iss.publishedAt && (
                            <span className="block text-[11px] text-[#777777]">
                              <Calendar className="w-3 h-3 inline mr-1" />
                              {formatDate(iss.publishedAt)}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs font-normal text-[#777777]">Current rolling volume.</p>
            )}
          </div>

          {journal.editorialBoard?.length > 0 && (
            <div className="glass-surface-strong rounded-[2rem] p-6 shadow-editorial">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#17191D] mb-3.5">
                Journal Editorial Board
              </h3>
              <div className="space-y-3">
                {journal.editorialBoard.map((m) => (
                  <div key={m._id} className="text-xs rounded-2xl bg-[#FFFFFF]/75 p-3.5 shadow-editorial-sm">
                    <div className="font-semibold text-[#17191D]">{m.name}</div>
                    <div className="text-[#256FA3] font-medium">{m.designation}</div>
                    <div className="text-[#777777]">
                      {m.institution}, {m.country}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <Tilt3DCard maxTilt={5} className="glass-surface-strong rounded-[2rem] p-6 shadow-editorial">
            <h3 className="text-lg font-semibold text-[#17191D]">Submit to {journal.abbreviation}</h3>
            <p className="text-xs font-normal text-[#777777] mt-1.5 mb-4 leading-relaxed">
              Select this journal as your preferred venue during manuscript submission.
            </p>
            <Link to="/submit" className="btn-accent inline-block px-5 py-2.5 rounded-full text-xs font-medium">
              Submit Manuscript &rarr;
            </Link>
          </Tilt3DCard>
        </aside>
      </div>
    </>
  );
};

export default JournalDetailPage;
