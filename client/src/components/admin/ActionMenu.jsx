import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MoreVertical } from 'lucide-react';

/**
 * Reusable accessible three-dot action menu for admin tables and cards.
 * Each item: { label, icon, onClick, to, href, target, danger, confirmMessage }
 */
const ActionMenu = ({ items = [], align = 'right' }) => {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0, openUp: false });
  const containerRef = useRef(null);
  const triggerRef = useRef(null);

  const visibleItems = items.filter(Boolean);

  const updatePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < 210 && rect.top > 180;
    const menuWidth = 188;
    const left =
      align === 'right'
        ? Math.max(8, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 8))
        : Math.max(8, Math.min(rect.left, window.innerWidth - menuWidth - 8));

    setCoords({
      top: openUp ? rect.top - 6 : rect.bottom + 6,
      left,
      openUp,
    });
  };

  useEffect(() => {
    if (!open) return undefined;
    updatePosition();

    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [open]);

  if (visibleItems.length === 0) return null;

  const handleActionClick = async (item) => {
    setOpen(false);
    if (item.confirmMessage && !window.confirm(item.confirmMessage)) {
      return;
    }
    if (item.onClick) {
      await item.onClick();
    }
  };

  return (
    <div ref={containerRef} className="relative inline-block text-left">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Open row actions"
        className={`p-2 rounded-full transition-colors ${
          open
            ? 'bg-[#17191D] text-[#FFFFFF]'
            : 'bg-[#EEEDE9] text-[#17191D] hover:bg-[#17191D] hover:text-[#FFFFFF]'
        }`}
      >
        <MoreVertical className="w-4 h-4" />
      </button>

      {open && (
        <div
          role="menu"
          style={{
            position: 'fixed',
            top: coords.top,
            left: coords.left,
            width: '188px',
            transform: coords.openUp ? 'translateY(-100%)' : 'none',
          }}
          className="z-[80] rounded-2xl bg-[#FFFFFF] border border-[#DCDDDF] p-1.5 shadow-editorial-hover"
        >
          {visibleItems.map((item, idx) => {
            const Icon = item.icon;
            const itemCls = `w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-left transition-colors ${
              item.danger
                ? 'text-rose-700 hover:bg-rose-50'
                : 'text-[#17191D] hover:bg-[#256FA3] hover:text-[#FFFFFF]'
            }`;

            if (item.to) {
              return (
                <Link
                  key={idx}
                  to={item.to}
                  target={item.target}
                  onClick={() => setOpen(false)}
                  role="menuitem"
                  className={itemCls}
                >
                  {Icon && <Icon className="w-3.5 h-3.5 shrink-0" />}
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            }

            if (item.href) {
              return (
                <a
                  key={idx}
                  href={item.href}
                  target={item.target || '_blank'}
                  rel="noreferrer"
                  onClick={() => setOpen(false)}
                  role="menuitem"
                  className={itemCls}
                >
                  {Icon && <Icon className="w-3.5 h-3.5 shrink-0" />}
                  <span className="truncate">{item.label}</span>
                </a>
              );
            }

            return (
              <button
                key={idx}
                type="button"
                role="menuitem"
                onClick={() => handleActionClick(item)}
                className={itemCls}
              >
                {Icon && <Icon className="w-3.5 h-3.5 shrink-0" />}
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ActionMenu;
