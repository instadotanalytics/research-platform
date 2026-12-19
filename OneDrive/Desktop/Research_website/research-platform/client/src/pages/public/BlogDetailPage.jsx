import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Calendar, ChevronRight, Eye, User } from 'lucide-react';
import api from '../../services/api';
import SeoHead from '../../components/seo/SeoHead';
import SmartImage from '../../components/common/SmartImage';
import Tilt3DCard from '../../components/ui/Tilt3DCard';
import { ScrollReveal, StaggerGrid, StaggerItem } from '../../components/ui/MotionPrimitives';
import { formatDate } from '../../utils/format';

const BlogDetailPage = () => {
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/public/blogs/${slug}`)
      .then((res) => {
        setBlog(res.data.data.blog);
        setRelated(res.data.data.related || []);
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="max-w-4xl mx-auto px-4 py-14 h-72 glass-surface rounded-3xl animate-pulse" />;

  if (!blog) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="glass-surface-strong rounded-[2rem] p-10 shadow-editorial">
          <h1 className="text-3xl text-[#17191D] font-semibold">Article Not Found</h1>
          <Link to="/blogs" className="btn-accent inline-block mt-4 px-5 py-2.5 rounded-full text-sm font-medium">
            Back to Blogs
          </Link>
        </div>
      </div>
    );
  }

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: blog.title,
    description: blog.excerpt,
    author: { '@type': 'Person', name: blog.authorName },
    datePublished: blog.publishedAt,
  };

  return (
    <>
      <SeoHead
        title={blog.seo?.metaTitle || blog.title}
        description={blog.seo?.metaDescription || blog.excerpt}
        keywords={blog.tags}
        canonicalPath={`/blogs/${blog.slug}`}
        ogType="article"
        ogImage={blog.featuredImageUrl}
        structuredData={articleSchema}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-7">
        <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full glass-surface text-xs text-[#777777]">
          <Link to="/" className="hover:text-[#17191D]">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/blogs" className="hover:text-[#17191D]">Blogs</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#17191D] font-medium truncate max-w-xs">{blog.title}</span>
        </div>
      </div>

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ScrollReveal direction="depth">
          <div className="glass-surface-strong rounded-[2.25rem] p-6 sm:p-11 shadow-editorial">
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#256FA3]/55 text-xs font-medium uppercase tracking-widest text-[#17191D]">
              {blog.category}
            </span>
            <h1 className="text-3xl sm:text-4xl font-semibold text-[#17191D] mt-3.5 leading-tight">
              {blog.title}
            </h1>

            <div className="mt-4 pb-5 flex flex-wrap items-center gap-4 text-xs text-[#777777]">
              <span className="inline-flex items-center gap-1.5 text-[#17191D] font-medium">
                <User className="w-3.5 h-3.5 text-[#256FA3]" /> {blog.authorName}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" /> {formatDate(blog.publishedAt)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5" /> {blog.viewsCount} reads
              </span>
            </div>

            {blog.featuredImageUrl && (
              <Tilt3DCard maxTilt={3} className="rounded-2xl overflow-hidden shadow-editorial my-4">
                <SmartImage
                  src={blog.featuredImageUrl}
                  alt={`${blog.title} — featured illustration`}
                  width={1100}
                  className="w-full max-h-96 object-cover"
                />
              </Tilt3DCard>
            )}

            <p className="mt-5 text-base font-medium text-[#17191D] rounded-2xl bg-[#256FA3]/30 p-5 leading-relaxed">
              {blog.excerpt}
            </p>

            <div className="mt-6 academic-prose" dangerouslySetInnerHTML={{ __html: blog.content }} />

            {blog.tags?.length > 0 && (
              <div className="mt-8 pt-4 flex flex-wrap gap-2">
                {blog.tags.map((t, i) => (
                  <span key={i} className="px-3.5 py-1 rounded-full text-xs bg-[#FFFFFF]/85 text-[#17191D] font-medium shadow-editorial-sm">
                    #{t}
                  </span>
                ))}
              </div>
            )}
          </div>
        </ScrollReveal>

        {related.length > 0 && (
          <section className="mt-10">
            <h2 className="text-2xl font-semibold text-[#17191D] mb-4">Related Articles</h2>
            <StaggerGrid className="grid sm:grid-cols-3 gap-4">
              {related.map((r) => (
                <StaggerItem key={r._id}>
                  <Link to={`/blogs/${r.slug}`} className="block h-full">
                    <Tilt3DCard
                      maxTilt={5}
                      className="glass-surface hover:glass-surface-strong rounded-3xl p-5 shadow-editorial-sm h-full"
                    >
                      <span className="text-[10.5px] font-medium uppercase tracking-wider text-[#256FA3]">{r.category}</span>
                      <h3 className="text-base font-semibold text-[#17191D] mt-1.5 leading-snug">{r.title}</h3>
                    </Tilt3DCard>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </section>
        )}
      </article>
    </>
  );
};

export default BlogDetailPage;
