import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Megaphone, Pin, Calendar, ArrowRight } from 'lucide-react';
import api from '../../services/api';
import SeoHead from '../../components/seo/SeoHead';
import GlassPageHeader from '../../components/common/GlassPageHeader';
import SmartImage from '../../components/common/SmartImage';
import Tilt3DCard from '../../components/ui/Tilt3DCard';
import { StaggerGrid, StaggerItem } from '../../components/ui/MotionPrimitives';
import { formatDate } from '../../utils/format';

const AnnouncementsPage = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/public/announcements')
      .then((res) => setItems(res.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <SeoHead
        title="Announcements & Calls for Papers"
        description="Official notices, calls for papers, and editorial policy updates from Meridian Press & Research Institute."
        canonicalPath="/announcements"
      />
      <GlassPageHeader
        badge="Official Bulletins"
        title="Announcements"
        subtitle="Calls for papers, special issues, and editorial updates from the institute."
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-9">
        {loading ? (
          <div className="h-44 glass-surface rounded-3xl animate-pulse" />
        ) : items.length === 0 ? (
          <div className="glass-surface rounded-3xl p-8 text-center text-sm text-[#777777]">
            No active announcements.
          </div>
        ) : (
          <StaggerGrid className="space-y-6">
            {items.map((item) => (
              <StaggerItem key={item._id}>
                <Tilt3DCard
                  as="article"
                  maxTilt={3}
                  className="glass-surface-strong rounded-[2rem] p-6 sm:p-8 shadow-editorial hover:shadow-editorial-hover"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-medium uppercase tracking-wider bg-[#EBF3FA] text-[#17191D]">
                        <Megaphone className="w-3 h-3 text-[#256FA3]" /> {item.type}
                      </span>
                      {item.isPinned && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-medium bg-[#EEEDE9] text-[#17191D]">
                          <Pin className="w-3 h-3 text-[#256FA3]" /> Pinned
                        </span>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-normal text-[#777777]">
                      <Calendar className="w-3.5 h-3.5" /> {formatDate(item.publishedAt)}
                    </span>
                  </div>

                  <h2 className="text-2xl font-semibold text-[#17191D]">{item.title}</h2>
                  {item.imageUrl && (
                    <SmartImage
                      src={item.imageUrl}
                      alt={`${item.title} — announcement visual`}
                      width={960}
                      className="w-full max-h-64 object-cover rounded-2xl my-4 shadow-editorial-sm"
                    />
                  )}
                  <p className="text-sm font-medium text-[#777777] mt-2">{item.summary}</p>
                  <div
                    className="mt-3 academic-prose text-sm"
                    dangerouslySetInnerHTML={{ __html: item.content }}
                  />
                  {item.actionLink && (
                    <div className="mt-5">
                      <Link
                        to={item.actionLink}
                        className="btn-accent inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-medium"
                      >
                        Learn More <ArrowRight className="w-3.5 h-3.5 text-[#FFFFFF]" />
                      </Link>
                    </div>
                  )}
                </Tilt3DCard>
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}
      </div>
    </>
  );
};

export default AnnouncementsPage;
