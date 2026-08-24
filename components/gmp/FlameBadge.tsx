import React from 'react';
import { Flame } from 'lucide-react';

interface FlameBadgeProps {
  fireRating: 1 | 2 | 3 | 4 | 5;
  gmpValue: number;
  gmpPercentage: number;
  showDetails?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const FlameBadge: React.FC<FlameBadgeProps> = ({
  fireRating,
  gmpValue,
  gmpPercentage,
  showDetails = true,
  size = 'md',
}) => {
  const getFlameStyle = () => {
    switch (fireRating) {
      case 5:
        return {
          bg: 'bg-red-50 border-red-200 text-red-700 shadow-xs',
          text: 'text-red-700 font-bold',
          icon: 'text-red-600 animate-pulse',
          flameCount: 3,
          label: 'WILDFIRE',
          labelBg: 'bg-red-100 text-red-800 border-red-200',
        };
      case 4:
        return {
          bg: 'bg-orange-50 border-orange-200 text-orange-700 shadow-xs',
          text: 'text-orange-700 font-bold',
          icon: 'text-orange-600',
          flameCount: 2,
          label: 'HOT',
          labelBg: 'bg-orange-100 text-orange-800 border-orange-200',
        };
      case 3:
        return {
          bg: 'bg-amber-50 border-amber-200 text-amber-800',
          text: 'text-amber-800 font-semibold',
          icon: 'text-amber-600',
          flameCount: 2,
          label: 'WARM',
          labelBg: 'bg-amber-100 text-amber-800 border-amber-200',
        };
      case 2:
        return {
          bg: 'bg-emerald-50 border-emerald-200 text-emerald-800',
          text: 'text-emerald-800 font-semibold',
          icon: 'text-emerald-600',
          flameCount: 1,
          label: 'MILD',
          labelBg: 'bg-emerald-100 text-emerald-800 border-emerald-200',
        };
      case 1:
      default:
        return {
          bg: 'bg-slate-100 border-slate-200 text-slate-700',
          text: 'text-slate-700 font-medium',
          icon: 'text-slate-500',
          flameCount: 1,
          label: 'EMBER',
          labelBg: 'bg-slate-200 text-slate-700 border-slate-300',
        };
    }
  };

  const style = getFlameStyle();

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs gap-1',
    md: 'px-2.5 py-1 text-xs sm:text-sm gap-1.5',
    lg: 'px-3.5 py-1.5 text-sm sm:text-base gap-2',
  };

  const iconSizes = {
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
    lg: 'w-4.5 h-4.5',
  };

  return (
    <div
      className={`inline-flex items-center rounded-full border font-mono transition-all duration-200 ${style.bg} ${sizeClasses[size]}`}
    >
      <div className="flex items-center">
        {Array.from({ length: style.flameCount }).map((_, i) => (
          <Flame
            key={i}
            className={`${iconSizes[size]} ${style.icon} ${i > 0 ? '-ml-1.5' : ''}`}
          />
        ))}
      </div>

      <span className={style.text}>
        {gmpValue >= 0 ? `+₹${gmpValue}` : `-₹${Math.abs(gmpValue)}`}
      </span>

      <span className={`font-semibold ${gmpPercentage >= 0 ? style.text : 'text-rose-600'}`}>
        ({gmpPercentage >= 0 ? '+' : ''}
        {gmpPercentage.toFixed(1)}%)
      </span>

      {showDetails && size !== 'sm' && (
        <span
          className={`ml-1 rounded px-1.5 py-0.2 text-[9px] uppercase font-bold tracking-wider border ${style.labelBg}`}
        >
          {style.label}
        </span>
      )}
    </div>
  );
};
