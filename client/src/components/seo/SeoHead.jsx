import { useEffect } from 'react';

const upsertMeta = (attrName, attrValue, content) => {
  if (!content) return;
  let el = document.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

const upsertCanonical = (href) => {
  if (!href) return;
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
};

const SeoHead = ({
  title,
  description,
  keywords,
  canonicalPath,
  ogType = 'website',
  ogImage,
  structuredData,
  scholarMeta = null,
  noindex = false,
}) => {
  useEffect(() => {
    const siteName = 'Meridian Press & Research Institute';
    const fullTitle = title ? `${title} | ${siteName}` : siteName;
    document.title = fullTitle;

    const desc =
      description ||
      'Meridian Press & Research Institute publishes scholarly research papers, academic journals, and interdisciplinary articles.';

    upsertMeta('name', 'description', desc);
    if (keywords) upsertMeta('name', 'keywords', Array.isArray(keywords) ? keywords.join(', ') : keywords);
    upsertMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');

    const origin = window.location.origin;
    const canonicalUrl = canonicalPath ? `${origin}${canonicalPath}` : window.location.href;
    upsertCanonical(canonicalUrl);

    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:description', desc);
    upsertMeta('property', 'og:type', ogType);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:site_name', siteName);
    if (ogImage) {
      upsertMeta('property', 'og:image', ogImage.startsWith('http') ? ogImage : `${origin}${ogImage}`);
    }

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', fullTitle);
    upsertMeta('name', 'twitter:description', desc);

    // Google Scholar / Highwire Press Scholarly Indexing Tags
    document.querySelectorAll('meta[data-mpri-scholar="true"]').forEach((el) => el.remove());
    if (scholarMeta && typeof scholarMeta === 'object') {
      Object.entries(scholarMeta).forEach(([metaName, value]) => {
        if (!value) return;
        const values = Array.isArray(value) ? value : [value];
        values.forEach((v) => {
          if (!v) return;
          const m = document.createElement('meta');
          m.setAttribute('name', metaName);
          m.setAttribute('content', String(v));
          m.setAttribute('data-mpri-scholar', 'true');
          document.head.appendChild(m);
        });
      });
    }

    // JSON-LD Structured Data
    const existingScript = document.getElementById('mpri-json-ld');
    if (existingScript) existingScript.remove();

    if (structuredData) {
      const script = document.createElement('script');
      script.id = 'mpri-json-ld';
      script.type = 'application/ld+json';
      script.text = JSON.stringify(structuredData);
      document.head.appendChild(script);
    }

    return () => {
      const s = document.getElementById('mpri-json-ld');
      if (s) s.remove();
      document.querySelectorAll('meta[data-mpri-scholar="true"]').forEach((el) => el.remove());
    };
  }, [title, description, keywords, canonicalPath, ogType, ogImage, structuredData, scholarMeta, noindex]);

  return null;
};

export default SeoHead;
