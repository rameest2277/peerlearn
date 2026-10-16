import { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { BOOK_COVER_PLACEHOLDER } from '@/lib/storage';

interface BookImageProps {
  src: string | null | undefined;
  alt: string;
  className?: string;
  imgClassName?: string;
  /** Override the placeholder (defaults to BOOK_COVER_PLACEHOLDER) */
  placeholder?: string;
}

/**
 * Reusable book cover image component.
 * - Uses object-contain to show the complete cover without cropping.
 * - Shows a loading skeleton with matching dimensions to prevent layout shifts.
 * - Falls back to a neutral "Book cover unavailable" placeholder on error.
 */
export default function BookImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  placeholder = BOOK_COVER_PLACEHOLDER,
}: BookImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);
  const effectiveSrc = errored || !src ? placeholder : src;

  return (
    <div className={`relative bg-gray-50 flex items-center justify-center overflow-hidden ${className}`}>
      {!loaded && (
        <div className="absolute inset-0 animate-pulse bg-gray-100" />
      )}
      <img
        src={effectiveSrc}
        alt={alt}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        onError={() => { setErrored(true); setLoaded(true); }}
        className={`object-contain object-center max-w-full max-h-full w-auto h-auto ${imgClassName} ${!loaded ? 'opacity-0' : 'opacity-100'} transition-opacity duration-200`}
      />
    </div>
  );
}
