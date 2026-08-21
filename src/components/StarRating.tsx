import { Star } from 'lucide-react';

interface StarRatingProps {
  value: number;
  max?: number;
  size?: number;
  className?: string;
  showValue?: boolean;
}

export default function StarRating({ value, max = 5, size = 16, className = '', showValue = false }: StarRatingProps) {
  const full = Math.floor(value);
  const hasHalf = value - full >= 0.5;
  return (
    <div className={`flex items-center gap-0.5 ${className}`}>
      {Array.from({ length: max }).map((_, i) => {
        const filled = i < full;
        const half = i === full && hasHalf;
        return (
          <Star
            key={i}
            size={size}
            className={
              filled
                ? 'text-amber-400 fill-amber-400'
                : half
                ? 'text-amber-400'
                : 'text-gray-300 fill-gray-300'
            }
          />
        );
      })}
      {showValue && (
        <span className="ml-1 text-sm font-medium text-gray-600">{value.toFixed(1)}</span>
      )}
    </div>
  );
}
