import React from 'react';

interface GlowButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  fullWidth?: boolean;
  children: React.ReactNode;
}

export const GlowButton: React.FC<GlowButtonProps> = ({
  variant = 'primary',
  fullWidth = false,
  className = '',
  children,
  disabled,
  ...rest
}) => {
  if (variant === 'primary') {
    return (
      <span
        className={`btn-glow-wrap ${fullWidth ? 'w-full' : ''} ${
          disabled ? 'opacity-50 pointer-events-none' : ''
        }`}
      >
        <button
          disabled={disabled}
          className={`btn-glow-inner ${
            fullWidth ? 'w-full justify-center' : ''
          } inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-[#881337] via-[#be123c] to-[#e11d48] hover:from-[#9f1239] hover:via-[#e11d48] hover:to-[#f43f5e] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 ${className}`}
          {...rest}
        >
          {children}
        </button>
      </span>
    );
  }

  if (variant === 'danger') {
    return (
      <button
        disabled={disabled}
        className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-rose-200 bg-rose-950/70 border border-rose-500/40 hover:bg-rose-900/70 hover:text-white transition-all whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
          fullWidth ? 'w-full' : ''
        } ${className}`}
        {...rest}
      >
        {children}
      </button>
    );
  }

  if (variant === 'ghost') {
    return (
      <button
        disabled={disabled}
        className={`inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-zinc-300 hover:text-white hover:bg-white/5 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
          fullWidth ? 'w-full' : ''
        } ${className}`}
        {...rest}
      >
        {children}
      </button>
    );
  }

  return (
    <button
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-zinc-100 bg-[#1a161b] border border-[#322830] hover:border-rose-500/50 hover:bg-[#221c24] transition-all whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};
