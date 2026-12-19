import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Check, Copy, Download, ExternalLink, FileText, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useReadingList } from '../../context/ReadingListContext';
import { useToast } from '../../context/ToastContext';
import {
  downloadTextFile,
  generateApaCitation,
  generateBibTex,
  generateRis,
} from '../../utils/citations';
import { formatDate } from '../../utils/format';

const ReadingLibraryDrawer = () => {
  const { savedPapers, removeSaved, clearSaved, drawerOpen, setDrawerOpen } = useReadingList();
  const { toast } = useToast();
  const [copiedApa, setCopiedApa] = useState(false);

  const handleBulkBib = () => {
    if (!savedPapers.length) return;
    const content = savedPapers.map((p) => generateBibTex(p)).join('\n\n');
    downloadTextFile(content, 'meridian-reading-library.bib');
    toast.success(`Exported ${savedPapers.length} paper(s) as BibTeX (.bib).`, 'Export Complete');
  };

  const handleBulkRis = () => {
    if (!savedPapers.length) return;
    const content = savedPapers.map((p) => generateRis(p)).join('\n\n');
    downloadTextFile(content, 'meridian-reading-library.ris');
    toast.success(`Exported ${savedPapers.length} paper(s) as RIS (.ris).`, 'Export Complete');
  };

  const handleCopyAllApa = () => {
    if (!savedPapers.length) return;
    const content = savedPapers.map((p) => generateApaCitation(p)).join('\n\n');
    navigator.clipboard.writeText(content);
    setCopiedApa(true);
    toast.success('Copied all APA citations to clipboard.', 'Copied');
    setTimeout(() => setCopiedApa(false), 1800);
  };

  return (
    <AnimatePresence>
      {drawerOpen && (
        <div className="fixed inset-0 z-[70] flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-[#17191D]/30 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="relative z-10 w-full max-w-md bg-[#F7F6F3] h-full flex flex-col shadow-editorial-hover"
            aria-label="Scholarly Reading Library"
          >
            <div className="px-6 py-5 bg-[#FFFFFF] flex items-center justify-between border-b border-[#DCDDDF]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#EEEDE9] flex items-center justify-center text-[#256FA3]">
                  <Bookmark className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-serif text-lg font-semibold text-[#17191D]">
                    Reading Library ({savedPapers.length})
                  </h2>
                  <p className="text-[11px] text-[#777777]">
                    Saved papers &amp; batch bibliography export
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-2 rounded-full btn-surface"
                aria-label="Close Reading Library"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {savedPapers.length === 0 ? (
                <div className="bg-[#FFFFFF] rounded-2xl p-8 text-center shadow-editorial-sm">
                  <FileText className="w-8 h-8 text-[#256FA3] mx-auto mb-3 opacity-80" />
                  <h3 className="font-serif text-base font-semibold text-[#17191D]">
                    Your Reading Library is Empty
                  </h3>
                  <p className="text-xs text-[#777777] mt-1.5 leading-relaxed">
                    Bookmark research papers across the archive to save them here and export combined BibTeX, RIS, or APA bibliographies.
                  </p>
                  <Link
                    to="/research"
                    onClick={() => setDrawerOpen(false)}
                    className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-full btn-accent text-xs font-medium no-underline"
                  >
                    Explore Research Papers
                  </Link>
                </div>
              ) : (
                savedPapers.map((p) => (
                  <div key={p._id} className="bg-[#FFFFFF] rounded-2xl p-4 shadow-editorial-sm space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[10.5px] font-medium uppercase tracking-wider text-[#256FA3]">
                        {p.categoryName || 'Research Paper'}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeSaved(p._id)}
                        className="p-1 rounded-lg text-[#777777] hover:text-rose-700 hover:bg-rose-50 transition-colors"
                        title="Remove from Reading Library"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <Link
                      to={`/research/${p.slug}`}
                      onClick={() => setDrawerOpen(false)}
                      className="block font-serif text-sm font-semibold text-[#17191D] hover:text-[#256FA3] leading-snug no-underline"
                    >
                      {p.title}
                    </Link>
                    <div className="text-[11px] text-[#777777]">
                      {p.authorName} &bull; {formatDate(p.publicationDate)}
                    </div>
                    <div className="pt-1 flex items-center justify-between">
                      <Link
                        to={`/research/${p.slug}`}
                        onClick={() => setDrawerOpen(false)}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#256FA3] hover:text-[#17191D] no-underline"
                      >
                        Read &amp; Cite <ExternalLink className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>

            {savedPapers.length > 0 && (
              <div className="p-5 bg-[#FFFFFF] border-t border-[#DCDDDF] space-y-2.5">
                <div className="text-[11px] font-medium uppercase tracking-wider text-[#777777]">
                  Batch Reference Export ({savedPapers.length} papers)
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleBulkBib}
                    className="btn-accent inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-medium"
                  >
                    <Download className="w-3.5 h-3.5" /> Export .BibTeX
                  </button>
                  <button
                    type="button"
                    onClick={handleBulkRis}
                    className="btn-surface inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-medium"
                  >
                    <Download className="w-3.5 h-3.5" /> Export .RIS
                  </button>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleCopyAllApa}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#256FA3] hover:text-[#17191D]"
                  >
                    {copiedApa ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedApa ? 'Copied APA List!' : 'Copy All APA Citations'}
                  </button>
                  <button
                    type="button"
                    onClick={clearSaved}
                    className="text-xs font-medium text-[#777777] hover:text-rose-700"
                  >
                    Clear All
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ReadingLibraryDrawer;
