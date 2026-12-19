import React from 'react';
import SmartImage from './SmartImage';

const SIZE_CLASSES = {
  header: 'h-12 sm:h-[54px] md:h-16 w-auto max-w-[200px] sm:max-w-[250px] lg:max-w-[260px] xl:max-w-[300px] object-contain',
  footer: 'h-14 sm:h-16 md:h-[72px] w-auto max-w-[240px] sm:max-w-[300px] object-contain',
  admin: 'h-10 sm:h-12 w-auto max-w-[180px] sm:max-w-[205px] object-contain',
  login: 'h-16 sm:h-20 w-auto max-w-[270px] sm:max-w-[340px] object-contain',
  preview: 'h-14 sm:h-16 w-auto max-w-[260px] sm:max-w-[300px] object-contain',
};

const BrandLogo = ({
  logoUrl = '',
  orgName = 'Meridian Press',
  subtitle = 'Research Institute',
  compact = false,
  size = '',
}) => {
  const resolvedSize = size || (compact ? 'admin' : 'header');

  if (logoUrl) {
    return (
      <div className="inline-flex items-center select-none shrink-0">
        <SmartImage
          src={logoUrl}
          alt={orgName}
          width={640}
          eager
          sizes="(max-width: 640px) 220px, 320px"
          className={SIZE_CLASSES[resolvedSize] || SIZE_CLASSES.header}
        />
      </div>
    );
  }

  const iconBoxSize =
    resolvedSize === 'admin'
      ? 'w-10 h-10'
      : resolvedSize === 'login'
      ? 'w-14 h-14'
      : resolvedSize === 'footer'
      ? 'w-12 h-12'
      : 'w-11 h-11 sm:w-12 sm:h-12';

  const svgSize =
    resolvedSize === 'admin'
      ? 'w-5 h-5'
      : resolvedSize === 'login'
      ? 'w-8 h-8'
      : 'w-6 h-6 sm:w-7 sm:h-7';

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`relative rounded-xl flex items-center justify-center shrink-0 overflow-hidden bg-[#EEEDE9] ${iconBoxSize}`}
      >
        <svg
          viewBox="0 0 40 40"
          className={svgSize}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <circle cx="20" cy="20" r="15" stroke="#DCDDDF" strokeWidth="1.5" />
          <path
            d="M11 28V12.5L20 21.5L29 12.5V28"
            stroke="#17191D"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="20" cy="11.5" r="2.4" fill="#256FA3" />
        </svg>
      </div>

      <div className="leading-tight">
        <div
          className={`font-serif font-semibold tracking-tight text-[#17191D] ${
            resolvedSize === 'admin'
              ? 'text-[15.5px]'
              : resolvedSize === 'login'
              ? 'text-[22px]'
              : 'text-[18px] sm:text-[19px]'
          }`}
        >
          {orgName}
        </div>
        {subtitle && (
          <div className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-[#777777] mt-0.5">
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );
};

export default BrandLogo;
