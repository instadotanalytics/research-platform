import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Compass, ShieldCheck, Sparkles } from 'lucide-react';
import SeoHead from '../../components/seo/SeoHead';
import GlassPageHeader from '../../components/common/GlassPageHeader';
import SmartImage from '../../components/common/SmartImage';
import Tilt3DCard from '../../components/ui/Tilt3DCard';
import { ScrollReveal, StaggerGrid, StaggerItem } from '../../components/ui/MotionPrimitives';
import { useSite } from '../../context/SiteContext';

const PolicyPage = ({ pageKey, title, subtitle, canonicalPath }) => {
  const { settings, loading } = useSite();
  const isAbout = pageKey === 'aboutUs';
  const about = isAbout ? settings?.pages?.aboutPage : null;
  const content = settings?.pages?.[pageKey] || '';
  const aboutHeroImg = about?.missionImageUrl || settings?.gallery?.[0]?.url || settings?.hero?.bannerImageUrl || '';

  const pageTitle = isAbout && about?.heading ? about.heading : title;
  const pageSubtitle = isAbout && about?.introduction ? about.introduction : subtitle;

  const sortedSections = isAbout && Array.isArray(about?.sections)
    ? [...about.sections].filter((s) => s.title || s.content || s.imageUrl).sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    : [];

  return (
    <>
      <SeoHead title={pageTitle} description={pageSubtitle} canonicalPath={canonicalPath} />
      <GlassPageHeader
        badge={isAbout ? 'Institutional Profile' : 'Institutional Documentation'}
        title={pageTitle}
        subtitle={pageSubtitle}
        threeVariant={isAbout ? 'orbital' : 'crystal'}
        backgroundImage={isAbout ? aboutHeroImg : ''}
      />

      {isAbout && !loading && about ? (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
          {/* Institutional Highlights Strip */}
          {Array.isArray(about.highlights) && about.highlights.length > 0 && (
            <ScrollReveal>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
                {about.highlights.map((h, i) => (
                  <div
                    key={i}
                    className="bg-[#FFFFFF] rounded-3xl p-6 shadow-editorial-sm text-center sm:text-left"
                  >
                    <div className="font-serif text-2xl sm:text-3xl font-semibold text-[#256FA3]">
                      {h.value}
                    </div>
                    <div className="text-xs font-medium uppercase tracking-wider text-[#777777] mt-1.5">
                      {h.label}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollReveal>
          )}

          {/* Mission & Visual Split */}
          {(about.missionTitle || about.missionContent || about.missionImageUrl) && (
            <ScrollReveal direction="depth">
              <div className="glass-surface-strong rounded-[2.25rem] p-7 sm:p-11 shadow-editorial">
                <div className={`grid gap-8 items-center ${about.missionImageUrl ? 'lg:grid-cols-12' : ''}`}>
                  <div className={about.missionImageUrl ? 'lg:col-span-7' : ''}>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#256FA3]">
                      <Compass className="w-3.5 h-3.5" /> Mission &amp; Mandate
                    </span>
                    {about.missionTitle && (
                      <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#17191D]">
                        {about.missionTitle}
                      </h2>
                    )}
                    {about.missionContent && (
                      <div
                        className="academic-prose mt-4"
                        dangerouslySetInnerHTML={{ __html: about.missionContent }}
                      />
                    )}
                  </div>
                  {about.missionImageUrl && (
                    <div className="lg:col-span-5">
                      <Tilt3DCard maxTilt={4} className="rounded-3xl overflow-hidden shadow-editorial">
                        <SmartImage
                          src={about.missionImageUrl}
                          alt={about.missionTitle || 'Institutional mission visual'}
                          width={760}
                          className="w-full h-72 sm:h-80 object-cover"
                        />
                      </Tilt3DCard>
                    </div>
                  )}
                </div>
              </div>
            </ScrollReveal>
          )}

          {/* Vision & Legacy About Prose */}
          {(about.visionTitle || about.visionContent || content) && (
            <ScrollReveal>
              <div className="bg-[#EEEDE9]/70 rounded-[2.25rem] p-7 sm:p-11 space-y-6">
                {(about.visionTitle || about.visionContent) && (
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#256FA3]">
                      <Sparkles className="w-3.5 h-3.5" /> Vision &amp; Strategy
                    </span>
                    {about.visionTitle && (
                      <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#17191D]">
                        {about.visionTitle}
                      </h2>
                    )}
                    {about.visionContent && (
                      <div
                        className="academic-prose mt-4"
                        dangerouslySetInnerHTML={{ __html: about.visionContent }}
                      />
                    )}
                  </div>
                )}
                {content && (
                  <div
                    className="academic-prose pt-4 border-t border-[#DCDDDF]"
                    dangerouslySetInnerHTML={{ __html: content }}
                  />
                )}
              </div>
            </ScrollReveal>
          )}

          {/* Core Values */}
          {Array.isArray(about.coreValues) && about.coreValues.length > 0 && (
            <ScrollReveal>
              <div className="space-y-6">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#256FA3]">
                    Editorial Standards
                  </span>
                  <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#17191D]">
                    Core Institutional Values
                  </h2>
                </div>
                <StaggerGrid className="grid md:grid-cols-3 gap-6">
                  {about.coreValues.map((val, idx) => (
                    <StaggerItem key={idx}>
                      <div className="h-full bg-[#FFFFFF] rounded-3xl p-7 shadow-editorial-sm space-y-3">
                        <div className="w-10 h-10 rounded-2xl bg-[#EEEDE9] flex items-center justify-center text-[#256FA3]">
                          <ShieldCheck className="w-5 h-5" />
                        </div>
                        <h3 className="font-serif text-xl font-semibold text-[#17191D]">{val.title}</h3>
                        <p className="text-sm leading-relaxed text-[#777777]">{val.description}</p>
                      </div>
                    </StaggerItem>
                  ))}
                </StaggerGrid>
              </div>
            </ScrollReveal>
          )}

          {/* Research Focus Areas */}
          {Array.isArray(about.focusAreas) && about.focusAreas.length > 0 && (
            <ScrollReveal>
              <div className="space-y-6">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#256FA3]">
                    Scholarly Scope
                  </span>
                  <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-semibold text-[#17191D]">
                    Research &amp; Academic Focus Areas
                  </h2>
                </div>
                <StaggerGrid className="grid md:grid-cols-3 gap-6">
                  {about.focusAreas.map((area, idx) => (
                    <StaggerItem key={idx}>
                      <div className="h-full glass-surface-strong rounded-3xl p-7 shadow-editorial-sm space-y-3">
                        <div className="w-10 h-10 rounded-2xl bg-[#256FA3]/10 flex items-center justify-center text-[#256FA3]">
                          <BookOpen className="w-5 h-5" />
                        </div>
                        <h3 className="font-serif text-xl font-semibold text-[#17191D]">{area.title}</h3>
                        <p className="text-sm leading-relaxed text-[#777777]">{area.description}</p>
                      </div>
                    </StaggerItem>
                  ))}
                </StaggerGrid>
              </div>
            </ScrollReveal>
          )}

          {/* Custom Admin-Ordered Sections */}
          {sortedSections.map((sec, idx) => (
            <ScrollReveal key={sec._id || idx} direction="depth">
              <div className="bg-[#FFFFFF] rounded-[2.25rem] p-7 sm:p-11 shadow-editorial">
                <div className={`grid gap-8 items-center ${sec.imageUrl ? 'lg:grid-cols-12' : ''}`}>
                  <div className={`${sec.imageUrl ? 'lg:col-span-7' : ''} ${idx % 2 === 1 && sec.imageUrl ? 'lg:order-2' : ''}`}>
                    {sec.title && (
                      <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#17191D]">
                        {sec.title}
                      </h2>
                    )}
                    {sec.content && (
                      <div
                        className="academic-prose mt-4"
                        dangerouslySetInnerHTML={{ __html: sec.content }}
                      />
                    )}
                  </div>
                  {sec.imageUrl && (
                    <div className={`lg:col-span-5 ${idx % 2 === 1 ? 'lg:order-1' : ''}`}>
                      <Tilt3DCard maxTilt={4} className="rounded-3xl overflow-hidden shadow-editorial-sm">
                        <SmartImage
                          src={sec.imageUrl}
                          alt={sec.title || 'Editorial section visual'}
                          width={720}
                          className="w-full h-64 sm:h-72 object-cover"
                        />
                      </Tilt3DCard>
                    </div>
                  )}
                </div>
              </div>
            </ScrollReveal>
          ))}

          {/* Visual Identity Gallery */}
          {about.showGallery !== false && settings?.gallery?.length > 0 && (
            <ScrollReveal>
              <div className="space-y-6">
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#17191D]">
                  Research Environment &amp; Visual Identity
                </h2>
                <StaggerGrid className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {settings.gallery.map((g, i) => (
                    <StaggerItem key={g._id || i}>
                      <Tilt3DCard maxTilt={5} className="bg-[#FFFFFF] rounded-3xl overflow-hidden shadow-editorial-sm">
                        <SmartImage
                          src={g.url}
                          alt={g.alt || g.caption || 'Institute gallery visual'}
                          width={640}
                          className="w-full h-52 object-cover"
                        />
                        {g.caption && (
                          <figcaption className="p-4 text-xs font-medium text-[#777777]">
                            {g.caption}
                          </figcaption>
                        )}
                      </Tilt3DCard>
                    </StaggerItem>
                  ))}
                </StaggerGrid>
              </div>
            </ScrollReveal>
          )}

          {/* Call to Action Bar */}
          <div className="glass-surface-strong rounded-[2.25rem] p-7 sm:p-9 shadow-editorial flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-serif text-xl font-semibold text-[#17191D]">
                Collaborate &amp; Publish With {settings?.shortName === 'MPRI' ? 'Meridian Press' : settings?.organizationName || 'Our Editorial Team'}
              </h3>
              <p className="text-xs text-[#777777] mt-1">
                Questions regarding editorial policies, open-access indexing, or manuscript submission rules?
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/submit" className="btn-accent px-6 py-2.5 rounded-full text-xs font-medium no-underline">
                Submit Paper
              </Link>
              <Link to="/contact" className="btn-surface px-6 py-2.5 rounded-full text-xs font-medium no-underline">
                Contact Editorial Office
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-9">
          <ScrollReveal direction="depth">
            <div className="glass-surface-strong rounded-[2.25rem] p-7 sm:p-11 shadow-editorial">
              {loading ? (
                <div className="space-y-3 animate-pulse">
                  <div className="h-6 bg-[#DCDDDF]/60 rounded-xl w-1/3" />
                  <div className="h-4 bg-[#DCDDDF]/60 rounded-xl w-full" />
                  <div className="h-4 bg-[#DCDDDF]/60 rounded-xl w-5/6" />
                </div>
              ) : content ? (
                <div
                  className="academic-prose"
                  dangerouslySetInnerHTML={{ __html: content }}
                />
              ) : (
                <p className="text-sm font-normal text-[#777777]">
                  Documentation for this section can be configured in the Editorial Admin Console under Website Pages.
                </p>
              )}

              <div className="mt-10 pt-4 flex flex-wrap items-center justify-between gap-4">
                <span className="text-xs font-normal text-[#777777]">
                  Questions regarding editorial policies or submission rules?
                </span>
                <div className="flex gap-3">
                  <Link to="/submit" className="btn-accent px-5 py-2.5 rounded-full text-xs font-medium no-underline">
                    Submit Paper
                  </Link>
                  <Link to="/contact" className="btn-surface px-5 py-2.5 rounded-full text-xs font-medium no-underline">
                    Contact Editorial Office
                  </Link>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      )}
    </>
  );
};

export default PolicyPage;
