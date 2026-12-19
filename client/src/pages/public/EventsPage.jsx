import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, MapPin, Globe } from 'lucide-react';
import api from '../../services/api';
import SeoHead from '../../components/seo/SeoHead';
import GlassPageHeader from '../../components/common/GlassPageHeader';
import SmartImage from '../../components/common/SmartImage';
import Tilt3DCard from '../../components/ui/Tilt3DCard';
import { StaggerGrid, StaggerItem } from '../../components/ui/MotionPrimitives';
import { formatDate } from '../../utils/format';

const EventsPage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/public/events')
      .then((res) => setEvents(res.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <SeoHead
        title="Conferences & Academic Events"
        description="Upcoming scholarly conferences, research workshops, and academic symposia hosted by Meridian Press & Research Institute."
        canonicalPath="/events"
      />
      <GlassPageHeader
        badge="Scholarly Gatherings"
        title="Conferences & Events"
        subtitle="Symposia, methodology workshops, and interdisciplinary academic forums."
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-9">
        {loading ? (
          <div className="h-44 glass-surface rounded-3xl animate-pulse" />
        ) : events.length === 0 ? (
          <div className="glass-surface rounded-3xl p-8 text-center text-sm text-[#777777]">
            No scheduled events at this time.
          </div>
        ) : (
          <StaggerGrid className="space-y-6">
            {events.map((ev) => (
              <StaggerItem key={ev._id}>
                <Tilt3DCard
                  maxTilt={3}
                  className="glass-surface-strong rounded-[2rem] p-6 sm:p-8 flex flex-col md:flex-row gap-6 justify-between shadow-editorial hover:shadow-editorial-hover"
                >
                  <div className="space-y-3 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-3 py-1 rounded-full text-[11px] font-medium uppercase tracking-wider bg-[#EBF3FA] text-[#17191D]">
                        {ev.eventType}
                      </span>
                      <span className="px-3 py-1 rounded-full text-[11px] font-medium bg-[#EEEDE9] text-[#17191D]">
                        {ev.status}
                      </span>
                      {ev.isVirtual && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FFFFFF]/85 text-xs text-[#17191D] font-medium shadow-editorial-sm">
                          <Globe className="w-3.5 h-3.5 text-[#256FA3]" /> Virtual Access Available
                        </span>
                      )}
                    </div>

                    <h2 className="text-2xl font-semibold text-[#17191D]">{ev.title}</h2>
                    {ev.coverImageUrl && (
                      <SmartImage
                        src={ev.coverImageUrl}
                        alt={`${ev.title} event banner`}
                        width={960}
                        className="w-full max-h-60 object-cover rounded-2xl my-3 shadow-editorial-sm"
                      />
                    )}
                    <p className="text-sm font-medium text-[#777777]">{ev.summary}</p>
                    <div className="academic-prose text-sm" dangerouslySetInnerHTML={{ __html: ev.description }} />
                  </div>

                  <div className="md:w-64 shrink-0 glass-surface-subtle rounded-2xl p-5 flex flex-col justify-between space-y-4">
                    <div className="space-y-3.5 text-xs font-normal text-[#777777]">
                      <div className="flex items-start gap-2.5">
                        <CalendarDays className="w-4 h-4 text-[#256FA3] shrink-0 mt-0.5" />
                        <div>
                          <div className="font-semibold text-[#17191D]">Dates</div>
                          <div>
                            {formatDate(ev.startDate)}
                            {ev.endDate ? ` – ${formatDate(ev.endDate)}` : ''}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <MapPin className="w-4 h-4 text-[#256FA3] shrink-0 mt-0.5" />
                        <div>
                          <div className="font-semibold text-[#17191D]">Location</div>
                          <div>{ev.location}</div>
                        </div>
                      </div>
                    </div>

                    {ev.registrationUrl && (
                      ev.registrationUrl.startsWith('http') ? (
                        <a
                          href={ev.registrationUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="btn-accent block text-center py-2.5 rounded-full text-xs font-medium"
                        >
                          Register / Details &rarr;
                        </a>
                      ) : (
                        <Link
                          to={ev.registrationUrl}
                          className="btn-accent block text-center py-2.5 rounded-full text-xs font-medium"
                        >
                          Inquire / Register &rarr;
                        </Link>
                      )
                    )}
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

export default EventsPage;
