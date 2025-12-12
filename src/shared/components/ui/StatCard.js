'use client';

export default function StatCard({
  icon: Icon,
  title,
  value,
  subtitle,
  gradient = false,
  gradientClass = 'gradient-primary',
  solidColor = null,
  variant = 'default',
  trend,
  trendDirection = 'up',
  loading = false,
}) {
  const baseClasses = 'rounded-lg p-6 transition-all duration-300 hover:shadow-lg';

  const variantClasses = {
    default: 'bg-white border border-slate-200 hover:border-slate-300',
    primary: 'bg-primary-50 border border-primary-200 hover:border-primary-300',
    success: 'bg-success-50 border border-success-200 hover:border-success-300',
    danger: 'bg-danger-50 border border-danger-200 hover:border-danger-300',
    warning: 'bg-warning-50 border border-warning-200 hover:border-warning-300',
    info: 'bg-info-50 border border-info-200 hover:border-info-300',
  };

  const solidColors = {
    primary: 'bg-primary text-white',
    secondary: 'bg-secondary text-white',
    success: 'bg-emerald-500 text-white',
    danger: 'bg-red-500 text-white',
    warning: 'bg-amber-500 text-white',
    info: 'bg-primary text-white',
  };

  const backgroundClass = solidColor
    ? solidColors[solidColor]
    : gradient
    ? `${gradientClass} text-white`
    : variantClasses[variant];

  const isSolidOrGradient = solidColor || gradient;
  const textColorClass = isSolidOrGradient ? 'text-white' : 'text-slate-900';
  const subtitleColorClass = isSolidOrGradient ? 'text-white/80' : 'text-slate-600';

  const trendColor = trendDirection === 'up' ? 'text-success-600' : 'text-danger-600';
  const trendSymbol = trendDirection === 'up' ? '↑' : '↓';

  if (loading) {
    return (
      <div className={`${baseClasses} ${backgroundClass}`}>
        <div className="animate-pulse">
          <div className="flex items-start justify-between mb-4">
            <div className={`w-12 h-12 rounded-lg ${isSolidOrGradient ? 'bg-white/20' : 'bg-slate-200'}`}></div>
          </div>
          <div className={`h-4 ${isSolidOrGradient ? 'bg-white/20' : 'bg-slate-200'} rounded w-24 mb-2`}></div>
          <div className={`h-8 ${isSolidOrGradient ? 'bg-white/20' : 'bg-slate-200'} rounded w-16 mb-2`}></div>
          <div className={`h-3 ${isSolidOrGradient ? 'bg-white/20' : 'bg-slate-200'} rounded w-32`}></div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`${baseClasses} ${backgroundClass} hover:shadow-xl hover:scale-105`}
    >
      {/* Icon and Title Row */}
      <div className="flex items-start justify-between mb-4">
        {Icon && (
          <div
            className={`p-3 rounded-lg ${
              isSolidOrGradient
                ? 'bg-white/20 text-white'
                : `${
                    variant === 'default'
                      ? 'bg-primary/10 text-primary'
                      : `bg-${variant}-100 text-${variant}-600`
                  }`
            }`}
          >
            <Icon size={24} />
          </div>
        )}
        {trend && (
          <div className={`text-sm font-semibold ${isSolidOrGradient ? 'text-white/90' : trendColor}`}>
            {trendSymbol} {trend}%
          </div>
        )}
      </div>

      {/* Title */}
      <h3 className={`text-sm font-medium mb-2 ${subtitleColorClass}`}>
        {title}
      </h3>

      {/* Value */}
      <p className={`text-3xl font-bold mb-2 ${textColorClass}`}>{value}</p>

      {/* Subtitle */}
      {subtitle && (
        <p className={`text-xs ${subtitleColorClass}`}>{subtitle}</p>
      )}
    </div>
  );
}
