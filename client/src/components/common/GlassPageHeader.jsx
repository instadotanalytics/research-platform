import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const DEFAULT_HEADER_BG =
  'https://res.cloudinary.com/fhbxjf3n/image/upload/f_auto,q_auto,c_limit,w_1600/v1797629175/research-platform/homepage/1797629169245-531fac82d9-hero_architecture.jpg';

const GlassPageHeader = ({
  badge,
  eyebrow,
  title,
  subtitle,
  children,
  backgroundImage = DEFAULT_HEADER_BG,
  className = '',
}) => {
  const prefersReduced = useReducedMotion();
  const labelText = badge || eyebrow || 'Meridian Press';
  const bgSrc =
    typeof backgroundImage === 'string' && backgroundImage.trim().length > 4
      ? backgroundImage
      : DEFAULT_HEADER_BG;

  return (
    <section className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-6 ${className}`}>
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative rounded-[2rem] bg-[#FFFFFF] px-7 py-10 sm:px-12 sm:py-14 overflow-hidden shadow-editorial"
      >
        {/* Subtle Architectural Background Image + Readability Veil */}
        <img
          src={bgSrc}
          alt=""
          aria-hidden="true"
          decoding="async"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center opacity-[0.14] grayscale contrast-105"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#FFFFFF]/95 via-[#F7F6F3]/85 to-[#EEEDE9]/70"
          aria-hidden="true"
        />

        <div className="relative max-w-3xl">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#EEEDE9] text-[#17191D] text-[11px] font-medium uppercase tracking-[0.18em] mb-4">
            <span className="w-2 h-2 rounded-full bg-[#256FA3]" />
            {labelText}
          </span>
          <h1 className="font-serif text-[32px] sm:text-[42px] lg:text-[48px] font-semibold leading-[1.15] tracking-[-0.02em] text-[#17191D]">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-4 text-[15.5px] sm:text-[17px] font-normal text-[#777777] max-w-2xl leading-[1.75]">
              {subtitle}
            </p>
          )}
          {children && <div className="mt-6">{children}</div>}
        </div>
      </motion.div>
    </section>
  );
};

export default GlassPageHeader;
