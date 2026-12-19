import React from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, BookmarkCheck, Calendar, Download, Eye, FileText, User, ArrowUpRight } from 'lucide-react';
import Tilt3DCard from '../ui/Tilt3DCard';
import SmartImage from '../common/SmartImage';
import { useReadingList } from '../../context/ReadingListContext';
import { useToast } from '../../context/ToastContext';
import { formatDate, truncateText } from '../../utils/format';

const PaperCard = ({ paper, compact = false }) => {
  const { isSaved, toggleSave } = useReadingList();
  const { toast } = useToast();
  const saved = isSaved(paper._id);

  const handleToggleBookmark = () => {
    toggleSave(paper);
    if (saved) {
      toast.info('Removed from Reading Library.');
    } else {
      toast.success('Saved to your Reading Library.', 'Bookmarked');
    }
  };

  const handleDownload = () => {
    const apiBase = import.meta.env.VITE_API_BASE_URL || '/api';
    window.open(`${apiBase}/public/papers/${paper._id}/pdf?download=1`, '_blank', 'noopener,noreferrer');
  };

  return (
    <Tilt3DCard
      as="article"
      className="bg-[#FFFFFF] rounded-2xl p-6 sm:p-7 shadow-editorial hover:shadow-editorial-hover flex flex-col justify-between h-full"
    >
      <div>
        {paper.coverImageUrl && !compact && (
          <Link to={`/research/${paper.slug}`} className="block mb-5 rounded-xl overflow-hidden bg-[#EEEDE9] group">
            <SmartImage
              src={paper.coverImageUrl}
              alt={`${paper.title} cover visual`}
              width={760}
              className="w-full h-44 object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </Link>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEEDE9] text-[#17191D] font-medium text-[11px] tracking-wide">
            <span className="w-1.5 h-1.5 rounded-full bg-[#256FA3]" />
            {paper.category?.name || paper.categoryName}
          </span>
          <span className="text-[#777777] inline-flex items-center gap-1.5 font-normal">
            <Calendar className="w-3.5 h-3.5 text-[#256FA3]" />
            {formatDate(paper.publicationDate)}
          </span>
        </div>

        <h3 className="font-serif font-semibold text-[19px] sm:text-[21px] text-[#17191D] leading-[1.3]">
          <Link
            to={`/research/${paper.slug}`}
            className="hover:text-[#256FA3] transition-colors"
          >
            {paper.title}
          </Link>
        </h3>

        <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-normal text-[#777777]">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#17191D]">
            <User className="w-3.5 h-3.5 text-[#256FA3]" />
            {paper.authorName}
          </span>
          {paper.coAuthors?.length > 0 && (
            <span>+ {paper.coAuthors.length} co-author(s)</span>
          )}
          {paper.journalName && (
            <span className="italic">&bull; {paper.journalName}</span>
          )}
        </div>

        {!compact && (
          <p className="mt-3.5 text-[14.5px] font-normal text-[#777777] leading-[1.72]">
            {truncateText(paper.abstract, 180)}
          </p>
        )}

        {paper.doi && (
          <div className="mt-3.5 text-[11px] font-mono text-[#17191D] bg-[#EEEDE9] rounded-full px-3 py-1 inline-block">
            DOI: {paper.doi}
          </div>
        )}
      </div>

      <div className="mt-6 pt-4 border-t border-[#DCDDDF]/60 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4 text-xs font-normal text-[#777777]">
          <span className="inline-flex items-center gap-1.5" title="Views">
            <Eye className="w-3.5 h-3.5 text-[#256FA3]" />
            {paper.viewsCount || 0}
          </span>
          <span className="inline-flex items-center gap-1.5" title="Downloads">
            <Download className="w-3.5 h-3.5 text-[#256FA3]" />
            {paper.downloadsCount || 0}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleBookmark}
            title={saved ? 'Remove from Reading Library' : 'Save to Reading Library'}
            aria-label={saved ? 'Remove from Reading Library' : 'Save to Reading Library'}
            className={`p-2 rounded-full transition-colors ${
              saved
                ? 'bg-[#256FA3]/15 text-[#256FA3]'
                : 'bg-[#EEEDE9] text-[#777777] hover:text-[#17191D]'
            }`}
          >
            {saved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
          </button>
          <Link
            to={`/research/${paper.slug}`}
            className="btn-surface inline-flex items-center gap-1.5 text-xs font-medium px-4 py-2 rounded-full no-underline"
          >
            <FileText className="w-3.5 h-3.5 text-[#256FA3]" />
            <span>View Paper</span>
          </Link>
          <button
            type="button"
            onClick={handleDownload}
            className="btn-accent inline-flex items-center gap-1 text-xs font-medium px-4 py-2 rounded-full"
          >
            <Download className="w-3.5 h-3.5" />
            <span>PDF</span>
            <ArrowUpRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </Tilt3DCard>
  );
};

export default PaperCard;
