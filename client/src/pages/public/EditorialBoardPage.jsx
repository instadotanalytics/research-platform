import React, { useEffect, useState } from 'react';
import { Award, Building2, Mail, MapPin } from 'lucide-react';
import api from '../../services/api';
import SeoHead from '../../components/seo/SeoHead';
import GlassPageHeader from '../../components/common/GlassPageHeader';
import SmartImage from '../../components/common/SmartImage';
import Tilt3DCard from '../../components/ui/Tilt3DCard';
import { StaggerGrid, StaggerItem } from '../../components/ui/MotionPrimitives';

const avatarPastels = ['bg-[#256FA3]/65', 'bg-[#256FA3]/65', 'bg-[#DCDDDF]', 'bg-[#256FA3]/45'];

const EditorialBoardPage = () => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/public/editorial-board')
      .then((res) => setMembers(res.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <SeoHead
        title="Editorial Board"
        description="Meet the international scholars and editors overseeing manuscript quality and academic integrity at Meridian Press & Research Institute."
        canonicalPath="/editorial-board"
      />
      <GlassPageHeader
        badge="Academic Leadership"
        title="Editorial Board"
        subtitle="Our editorial board comprises international scholars guiding disciplinary scope, methodological standards, and publication ethics."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9">
        {loading ? (
          <div className="grid md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-48 glass-surface rounded-3xl animate-pulse" />
            ))}
          </div>
        ) : (
          <StaggerGrid className="grid md:grid-cols-2 gap-6">
            {members.map((m, idx) => (
              <StaggerItem key={m._id}>
                <Tilt3DCard
                  maxTilt={5}
                  className="glass-surface hover:glass-surface-strong rounded-[2rem] p-6 sm:p-7 flex flex-col sm:flex-row gap-5 shadow-editorial-sm hover:shadow-editorial h-full"
                >
                  <div
                    className={`w-24 h-24 sm:w-28 sm:h-28 rounded-3xl ${
                      avatarPastels[idx % avatarPastels.length]
                    } text-[#17191D] shrink-0 flex items-center justify-center text-2xl font-semibold overflow-hidden shadow-editorial-sm`}
                  >
                    {m.profileImageUrl ? (
                      <SmartImage
                        src={m.profileImageUrl}
                        alt={`${m.name} — ${m.designation}`}
                        width={280}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      m.name
                        .split(' ')
                        .slice(0, 2)
                        .map((p) => p[0])
                        .join('')
                    )}
                  </div>

                  <div className="flex-1">
                    <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-[#EBF3FA] text-[11px] font-medium uppercase tracking-wider text-[#17191D]">
                      <Award className="w-3.5 h-3.5 text-[#256FA3]" /> {m.designation}
                    </span>
                    <h2 className="text-xl font-semibold text-[#17191D] mt-2">{m.name}</h2>
                    <p className="text-xs font-medium text-[#777777] mt-0.5">{m.qualification}</p>

                    <div className="mt-2.5 space-y-1 text-xs font-normal text-[#777777]">
                      <div className="flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-[#256FA3]" />
                        <span>{m.institution}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#256FA3]" />
                        <span>{m.country}</span>
                      </div>
                      {m.showEmail && m.email && (
                        <div className="flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-[#256FA3]" />
                          <a href={`mailto:${m.email}`} className="text-[#17191D] font-medium hover:underline">
                            {m.email}
                          </a>
                        </div>
                      )}
                    </div>

                    {m.biography && (
                      <p className="mt-3 text-xs font-normal text-[#777777] leading-relaxed">{m.biography}</p>
                    )}

                    {m.researchInterests?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {m.researchInterests.map((ri, i) => (
                          <span
                            key={i}
                            className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#FFFFFF]/85 text-[#17191D] shadow-editorial-sm"
                          >
                            {ri}
                          </span>
                        ))}
                      </div>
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

export default EditorialBoardPage;
