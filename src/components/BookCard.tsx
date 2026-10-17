import { Link } from 'react-router-dom';
import { MapPin, Eye } from 'lucide-react';
import type { Book } from '@/data/types';
import { getSellerById } from '@/data/sellers';
import BookImage from './BookImage';
import StarRating from './StarRating';
import AvatarImage from './AvatarImage';

const conditionLabels: Record<number, string> = {
  5: 'Like New',
  4: 'Very Good',
  3: 'Good',
  2: 'Fair',
  1: 'Poor',
};

export default function BookCard({ book }: { book: Book }) {
  const seller = getSellerById(book.sellerId);
  // Use front_cover labeled image as primary; fall back to first image
  const frontIdx = book.imageLabels?.findIndex((l) => l === 'front_cover') ?? -1;
  const coverSrc = frontIdx >= 0 ? book.images[frontIdx] : (book.images[0] || null);

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl bg-white border border-gray-200 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200">
      {/* 1. Book image area — fixed height, object-contain to show full cover */}
      <Link to={`/book/${book.id}`} className="relative block">
        <BookImage
          src={coverSrc}
          alt={book.title}
          className="h-52 w-full border-b border-gray-100"
          imgClassName="p-2"
        />
      </Link>

      {/* 2-7. Book details */}
      <div className="flex flex-1 flex-col p-4">
        {/* 2. Title */}
        <Link to={`/book/${book.id}`}>
          <h3 className="font-semibold text-gray-900 line-clamp-2 group-hover:text-emerald-700 transition-colors min-h-[2.5rem]">
            {book.title}
          </h3>
        </Link>

        {/* 3. Author */}
        <p className="mt-1 text-sm text-gray-500 line-clamp-1">{book.author}</p>

        {/* 4. Course code / subject badges (below image, not overlapping) */}
        <div className="mt-2 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
            {book.courseCode}
          </span>
          <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-medium text-sky-700">
            {book.category}
          </span>
        </div>

        {/* 5. Condition */}
        <div className="mt-2 flex items-center gap-2">
          <StarRating value={book.condition} size={14} />
          <span className="text-xs text-gray-500">{conditionLabels[book.condition]}</span>
        </div>

        {/* 6. Price */}
        <div className="mt-3">
          <span className="text-2xl font-bold text-gray-900">
            ₹{book.price.toLocaleString('en-IN')}
          </span>
        </div>

        {/* 7. Distance + Details button */}
        <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <MapPin size={14} className="text-emerald-500" />
            {book.distanceKm} km
          </div>
          <Link
            to={`/book/${book.id}`}
            className="flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-700 hover:bg-emerald-100 transition-colors"
          >
            <Eye size={15} />
            Details
          </Link>
        </div>

        {/* Seller row */}
        {seller && (
          <div className="mt-3 pt-3 border-t border-gray-100">
            <Link to={`/profile/${seller.id}`} className="flex items-center gap-2 min-w-0">
              <AvatarImage src={seller.avatar} fallbackSeed={seller.id} alt={seller.name} className="h-7 w-7 rounded-full" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-gray-700 truncate">{seller.name}</p>
                <StarRating value={seller.rating} size={11} showValue />
              </div>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
