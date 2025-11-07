'use client';

import { Loader2 } from 'lucide-react';

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon: Icon,
  iconPosition = 'left',
  className = '',
  ...props
}) {
  // Variant styles
  const variantClasses = {
    primary:
      'bg-primary-600 text-white hover:bg-primary-700 active:bg-primary-800 focus:ring-primary-500',
    secondary:
      'bg-slate-200 text-slate-900 hover:bg-slate-300 active:bg-slate-400 focus:ring-slate-400',
    success:
      'bg-success-500 text-white hover:bg-success-600 active:bg-success-700 focus:ring-success-500',
    danger:
      'bg-danger-500 text-white hover:bg-danger-600 active:bg-danger-700 focus:ring-danger-500',
    warning:
      'bg-warning-500 text-white hover:bg-warning-600 active:bg-warning-700 focus:ring-warning-500',
    info: 'bg-info-600 text-white hover:bg-info-700 active:bg-info-800 focus:ring-info-500',
    outline:
      'border-2 border-primary-600 text-primary-600 hover:bg-primary-50 active:bg-primary-100 focus:ring-primary-500',
    ghost:
      'text-primary-600 hover:bg-primary-50 active:bg-primary-100 focus:ring-primary-500',
  };

  // Size styles
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  };

  const baseClasses = `
    inline-flex items-center justify-center gap-2
    rounded-lg font-medium
    transition-all duration-200 ease-in-out
    focus:outline-none focus:ring-2 focus:ring-offset-2
    disabled:opacity-50 disabled:cursor-not-allowed
    whitespace-nowrap
  `;

  const disabledClass = disabled || loading ? 'opacity-50 cursor-not-allowed' : '';

  const allClasses = `
    ${baseClasses}
    ${variantClasses[variant]}
    ${sizeClasses[size]}
    ${disabledClass}
    ${className}
  `;

  return (
    <button
      className={allClasses}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <>
          <Loader2 size={size === 'sm' ? 16 : size === 'md' ? 18 : 20} className="animate-spin" />
          {children}
        </>
      ) : (
        <>
          {Icon && iconPosition === 'left' && (
            <Icon size={size === 'sm' ? 16 : size === 'md' ? 18 : 20} />
          )}
          {children}
          {Icon && iconPosition === 'right' && (
            <Icon size={size === 'sm' ? 16 : size === 'md' ? 18 : 20} />
          )}
        </>
      )}
    </button>
  );
}
