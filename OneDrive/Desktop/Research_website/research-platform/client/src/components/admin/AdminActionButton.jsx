import React from 'react';
import { Loader2 } from 'lucide-react';

const AdminActionButton = ({
  type = 'button',
  loading = false,
  disabled = false,
  loadingText = 'Saving',
  icon: Icon = null,
  variant = 'primary',
  className = '',
  children,
  ...rest
}) => {
  const isDisabled = Boolean(loading || disabled);
  const baseStyle =
    variant === 'secondary'
      ? 'bg-[#FFFFFF] text-[#17191D] shadow-editorial-sm border border-[#DCDDDF] hover:bg-[#17191D] hover:text-[#FFFFFF] hover:border-[#17191D]'
      : 'bg-[#256FA3] text-[#FFFFFF] shadow-editorial-sm hover:bg-[#17191D] hover:text-[#FFFFFF]';

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-[13px] font-medium transition-all duration-200 cursor-pointer disabled:opacity-65 disabled:cursor-not-allowed [&_svg]:transition-colors ${baseStyle} ${className}`}
      {...rest}
    >
      {loading ? (
        <>
          <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
          <span>{loadingText}</span>
          <span className="loading-dots inline-flex items-center gap-0.5 ml-0.5" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </>
      ) : (
        <>
          {Icon && <Icon className="w-3.5 h-3.5 shrink-0" />}
          <span>{children}</span>
        </>
      )}
    </button>
  );
};

export default AdminActionButton;
