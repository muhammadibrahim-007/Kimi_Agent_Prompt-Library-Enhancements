import * as React from 'react';
import { Star } from 'lucide-react';

interface RatingProps {
  /** value can be fractional (e.g. 3.2) when readOnly */
  value: number;
  /** callback when user selects a rating; if omitted component is read-only */
  onChange?: (stars: number) => void;
  /** maximum number of stars (default 5) */
  max?: number;
}

export function Rating({ value, onChange, max = 5 }: RatingProps) {
  const [hovered, setHovered] = React.useState<number | null>(null);

  // when a change handler is provided we treat component as interactive
  const interactive = typeof onChange === 'function';
  const displayValue = hovered !== null ? hovered : value;

  const handleMouseEnter = (index: number) => {
    if (!interactive) return;
    setHovered(index);
  };
  const handleMouseLeave = () => {
    if (!interactive) return;
    setHovered(null);
  };
  const handleClick = (index: number) => {
    if (!interactive) return;
    onChange?.(index);
  };

  return (
    <div className="flex items-center">
      {[...Array(max)].map((_, i) => {
        const starIndex = i + 1;
        const filled = displayValue >= starIndex;
        return (
          <Star
            key={i}
            className={`h-4 w-4 transition-all duration-150 cursor-${
              interactive ? 'pointer' : 'default'
            } ${
              filled ? 'text-amber-400 fill-amber-400' : 'text-slate-500'
            }`}
            onMouseEnter={() => handleMouseEnter(starIndex)}
            onMouseLeave={handleMouseLeave}
            onClick={() => handleClick(starIndex)}
          />
        );
      })}
    </div>
  );
}
