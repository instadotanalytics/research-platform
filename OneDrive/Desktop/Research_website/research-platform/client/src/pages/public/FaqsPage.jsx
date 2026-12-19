import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import SeoHead from '../../components/seo/SeoHead';
import GlassPageHeader from '../../components/common/GlassPageHeader';
import { ScrollReveal } from '../../components/ui/MotionPrimitives';
import { useSite } from '../../context/SiteContext';

const FaqsPage = () => {
  const { settings, loading } = useSite();
  const [openIdx, setOpenIdx] = useState(0);
  const faqs = settings?.pages?.faqs || [];

  return (
    <>
      <SeoHead
        title="Frequently Asked Questions"
        description="Answers to common questions about manuscript submissions, editorial review, submission tracking, and citation exports."
        canonicalPath="/faqs"
      />
      <GlassPageHeader
        badge="Author & Reader Help"
        title="Frequently Asked Questions"
        subtitle="Common questions on submissions, tracking, editorial decisions, and citation formats."
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-9">
        {loading ? (
          <div className="h-48 glass-surface rounded-3xl animate-pulse" />
        ) : faqs.length === 0 ? (
          <div className="glass-surface rounded-3xl p-8 text-center text-sm text-[#777777]">
            No FAQs published yet.
          </div>
        ) : (
          <ScrollReveal className="space-y-3.5">
            {faqs.map((faq, index) => {
              const isOpen = openIdx === index;
              return (
                <div
                  key={index}
                  className={`rounded-3xl overflow-hidden transition-shadow duration-300 ${
                    isOpen ? 'glass-surface-strong shadow-editorial' : 'glass-surface shadow-editorial-sm'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? -1 : index)}
                    className="w-full px-6 py-5 flex items-center justify-between text-left gap-4"
                  >
                    <div>
                      {faq.category && (
                        <span className="inline-block px-3 py-0.5 rounded-full bg-[#EBF3FA] text-[10.5px] font-medium uppercase tracking-wider text-[#17191D] mb-1.5">
                          {faq.category}
                        </span>
                      )}
                      <span className="text-base sm:text-lg font-semibold text-[#17191D] block">
                        {faq.question}
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-[#17191D] shrink-0 transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-6 pb-6 pt-1 text-sm font-normal text-[#777777] leading-relaxed bg-[#FFFFFF]/45">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </ScrollReveal>
        )}
      </div>
    </>
  );
};

export default FaqsPage;
