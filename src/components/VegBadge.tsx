import React from 'react';

interface VegBadgeProps {
  isVeg: boolean;
  showLabel?: boolean;
  size?: 'sm' | 'md';
}

export const VegBadge: React.FC<VegBadgeProps> = ({
  isVeg,
  showLabel = false,
  size = 'md',
}) => {
  const boxSize = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';
  const dotSize = size === 'sm' ? 'h-1.5 w-1.5' : 'h-2 w-2';
  const borderColor = isVeg ? 'border-[#1E7A3E]' : 'border-[#B42318]';
  const fillColor = isVeg ? 'bg-[#1E7A3E]' : 'bg-[#B42318]';
  const textColor = isVeg ? 'text-[#1E7A3E]' : 'text-[#B42318]';

  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        className={`inline-flex ${boxSize} items-center justify-center rounded-[3px] border-[1.5px] ${borderColor} bg-white/90`}
        title={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
        aria-label={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
      >
        <span className={`${dotSize} rounded-full ${fillColor}`} />
      </span>
      {showLabel && (
        <span className={`text-[11px] font-semibold uppercase tracking-wider ${textColor}`}>
          {isVeg ? 'Veg' : 'Non-Veg'}
        </span>
      )}
    </span>
  );
};
