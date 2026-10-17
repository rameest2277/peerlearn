import { useState, useCallback } from 'react';
import { BookOpen, RotateCw } from 'lucide-react';
import { BOOK_COVER_PLACEHOLDER } from '@/lib/storage';

interface BookImageProps {
  src: string | null | undefined;
  alt: string;
  className?: string;
  imgClassName?: string;
  /** Override the placeholder (defaults to BOOK_COVER_PLACEHOLDER) */
  placeholder?: string;
  /** Show a retry button when the image fails to load (default true) */
  retryable?: boolean;
}

/**
 * Reusable book cover image component.
 * - Uses object-contain to show the complete cover without cropping.
 * - Shows a loading skeleton with matching dimensions to prevent layout shifts.
 * - Falls back to a branded "Book cover unavailable" placeholder on error.
 * - Provides a retry button to re-attempt loading the original image.
 */
export default function BookImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  placeholder = BOOK_COVER_PLACEHOLDER,
  retryable = true,
}: BookImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const [retryFailed, setRetryFailed] = useState(false);

  const effectiveSrc = errored || !src ? placeholder : src;

  const handleRetry = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setErrored(false);
    setRetryFailed(false);
    setLoaded(false);
    setRetryKey((k) => k + 1);
  }, []);

  const handleError = () => {
    if (errored) {
      setRetryFailed(true);
    } else {
      setErrored(true);
      setLoaded(true);
    }
  };

  return (
    <div className={`relative bg-gray-50 flex items-center justify-center overflow-hidden ${className}`}>
      {!loaded && (
        <div className="absolute inset-0 animate-pulse bg-gray-100" />
      )}

      {/* Branded placeholder overlay shown when no src or on error */}
      {errored && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-center p-2 z-10">
          <BookOpen size={32} className="text-gray-300" />
          <p className="text-xs font-medium text-gray-400">Image unavailable</p>
          {retryable && src && !retryFailed && (
            <button
              onClick={handleRetry}
              className="mt-1 flex items-center gap-1 rounded-lg bg-gray-200 px-2.5 py-1 text-xs font-medium text-gray-600 hover:bg-gray-300 transition-colors"
            >
              <RotateCw size={12} /> Retry
            </button>
          )}
          {retryable && src && retryFailed && (
            <p className="text-[10px] text-gray-400">Could not load image</p>
          )}
        </div>
      )}

      <img
        key={retryKey}
        src={effectiveSrc}
        alt={alt}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        onError={handleError}
        className={`object-contain object-center max-w-full max-h-full w-auto h-auto ${imgClassName} ${!loaded ? 'opacity-0' : 'opacity-100'} transition-opacity duration-200 ${errored ? 'hidden' : ''}`}
      />
    </div>
  );
}
