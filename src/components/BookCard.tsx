import { Link } from 'react-router-dom';
import { useState } from 'react';
import { MapPin, Eye } from 'lucide-react';
import type { Book } from '@/data/types';
import { getSellerById } from '@/data/sellers';
import { DEFAULT_BOOK_IMAGE } from '@/lib/storage';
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
  const [imgSrc, setImgSrc] = useState(book.images[0] || DEFAULT_BOOK_IMAGE);
  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl bg-white border border-gray-200 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200">
      <Link to={`/book/${book.id}`} className="relative aspect-[4/3] overflow-hidden bg-gray-100">
        <img
          src={imgSrc}
          alt={book.title}
          loading="lazy"
          onError={() => setImgSrc(DEFAULT_BOOK_IMAGE)}
          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <span className="absolute top-3 left-3 rounded-full bg-emerald-600/90 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
          {book.courseCode}
        </span>
        <span className="absolute top-3 right-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-gray-700 backdrop-blur-sm">
          {conditionLabels[book.condition]}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <Link to={`/book/${book.id}`}>
          <h3 className="font-semibold text-gray-900 line-clamp-1 group-hover:text-emerald-700 transition-colors">
            {book.title}
          </h3>
        </Link>
        <p className="mt-0.5 text-sm text-gray-500 line-clamp-1">{book.author}</p>

        <div className="mt-2 flex items-center gap-2">
          <StarRating value={book.condition} size={14} />
          <span className="text-xs text-gray-400">Condition</span>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <span className="text-2xl font-bold text-gray-900">
            ₹{book.price.toLocaleString('en-IN')}
          </span>
          <span className="flex items-center gap-1 text-xs text-gray-500">
            <MapPin size={14} className="text-emerald-500" />
            {book.distanceKm} km
          </span>
        </div>

        <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
          {seller && (
            <Link to={`/profile/${seller.id}`} className="flex items-center gap-2 min-w-0">
              <AvatarImage src={seller.avatar} fallbackSeed={seller.id} alt={seller.name} className="h-7 w-7 rounded-full" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-gray-700 truncate">{seller.name}</p>
                <StarRating value={seller.rating} size={11} showValue />
              </div>
            </Link>
          )}
          <Link
            to={`/book/${book.id}`}
            className="flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-700 hover:bg-emerald-100 transition-colors"
          >
            <Eye size={15} />
            Details
          </Link>
        </div>
      </div>
    </div>
  );
}
