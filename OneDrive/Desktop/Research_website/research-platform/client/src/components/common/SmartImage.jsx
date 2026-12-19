import React, { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { buildCloudinarySrcSet, optimizeCloudinaryUrl } from '../../utils/format';

const SmartImage = ({
  src,
  alt = 'Academic illustration',
  width = 900,
  sizes = '(max-width: 768px) 100vw, 50vw',
  className = '',
  fallback = null,
  eager = false,
}) => {
  const [errored, setErrored] = useState(false);

  if (!src || errored) {
    if (fallback) return fallback;
    return (
      <div
        className={`flex items-center justify-center bg-[#EEEDE9] text-[#777777] ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageOff className="w-6 h-6 opacity-60" />
      </div>
    );
  }

  const optimizedSrc = optimizeCloudinaryUrl(src, { width });
  const srcSet = buildCloudinarySrcSet(src);

  return (
    <img
      src={optimizedSrc}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setErrored(true)}
      className={className}
    />
  );
};

export default SmartImage;
