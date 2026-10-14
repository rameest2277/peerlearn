import { useParams, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Clock, BookOpen, Star, GraduationCap, MessageCircle, Settings, MapPin } from 'lucide-react';
import { fetchProfile, fetchBooksBySeller, fetchReviewsBySeller } from '@/lib/db';
import { profileToSeller, bookRowToBook } from '@/lib/types';
import type { ProfileRow, BookWithSeller, ReviewWithBuyer } from '@/lib/types';
import type { Book } from '@/data/types';
import StarRating from '@/components/StarRating';
import BookCard from '@/components/BookCard';
import Spinner from '@/components/Spinner';
import AvatarImage from '@/components/AvatarImage';
import { useAuth } from '@/lib/auth';

export default function SellerProfilePage() {
  const { id } = useParams<{ id: string }>();
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [books, setBooks] = useState<BookWithSeller[]>([]);
  const { user } = useAuth();
  const [reviews, setReviews] = useState<ReviewWithBuyer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        const [p, sellerBooks, sellerReviews] = await Promise.all([
          fetchProfile(id),
          fetchBooksBySeller(id),
          fetchReviewsBySeller(id),
        ]);
        if (!mounted) return;
        setProfile(p);
        setBooks(sellerBooks);
        setReviews(sellerReviews);
      } catch {
        if (mounted) setProfile(null);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [id]);

  if (loading) return <Spinner label="Loading profile…" />;

  if (!profile) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Seller not found</h1>
        <Link to="/search" className="mt-4 inline-block text-emerald-600 hover:underline">
          Back to search
        </Link>
      </div>
    );
  }

  const seller = profileToSeller(profile, reviews);
  const sellerBooks: Book[] = books.map((b) => bookRowToBook({ ...b, seller: profile }));
  const avgReview =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : seller.rating;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="rounded-2xl bg-gradient-to-br from-emerald-50 to-sky-50 border border-gray-200 p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <AvatarImage src={seller.avatar} fallbackSeed={seller.id} alt={seller.name} className="h-24 w-24 rounded-2xl shadow-md" />
          <div className="flex-1 text-center sm:text-left">
            <h1 className="text-2xl font-bold text-gray-900">{seller.name}</h1>
            <p className="mt-1 flex items-center justify-center sm:justify-start gap-1.5 text-gray-600">
              <GraduationCap size={18} className="text-emerald-600" /> {seller.college}
            </p>
            {profile.state && (
              <p className="mt-0.5 flex items-center justify-center sm:justify-start gap-1.5 text-sm text-gray-500">
                <MapPin size={14} className="text-emerald-500" /> {profile.state}
              </p>
            )}
            {profile.course_branch && (
              <p className="text-sm text-gray-500">{profile.course_branch}{profile.year_semester ? ` · ${profile.year_semester}` : ''}</p>
            )}
            <div className="mt-2 flex items-center justify-center sm:justify-start gap-2">
              <StarRating value={seller.rating} size={18} showValue />
              <span className="text-sm text-gray-400">·</span>
              <span className="text-sm text-gray-500">{reviews.length} reviews</span>
            </div>
            <p className="mt-3 max-w-xl text-sm text-gray-600">{seller.bio}</p>
          </div>
          <div className="flex flex-col gap-2">
            {user && user.id === id ? (
              <Link
                to="/dashboard"
                className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 font-semibold text-white hover:bg-emerald-700 transition-colors"
              >
                <Settings size={18} /> Edit Profile
              </Link>
            ) : (
              <button className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 font-semibold text-white hover:bg-emerald-700 transition-colors">
                <MessageCircle size={18} /> Message
              </button>
            )}
            <span className="text-xs text-gray-500 text-center">Member since {seller.joinedYear}</span>
          </div>
        </div>

        {/* Quick stats */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { icon: BookOpen, label: 'Books sold', value: seller.booksSold },
            { icon: Star, label: 'Rating', value: seller.rating.toFixed(1) },
            { icon: Clock, label: 'Response', value: seller.responseTime.replace('Usually replies within ', '') },
            { icon: BookOpen, label: 'Active listings', value: sellerBooks.length },
          ].map((s) => (
            <div key={s.label} className="rounded-xl bg-white/70 p-4 text-center backdrop-blur-sm">
              <s.icon size={18} className="mx-auto text-emerald-600" />
              <p className="mt-1.5 text-lg font-bold text-gray-900">{s.value}</p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Books */}
      <div className="mt-10">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Books by {seller.name}</h2>
        {sellerBooks.length === 0 ? (
          <p className="text-gray-500">No active listings.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {sellerBooks.map((b) => (
              <BookCard key={b.id} book={b} />
            ))}
          </div>
        )}
      </div>

      {/* Reviews */}
      <div className="mt-12">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900">Reviews from buyers</h2>
          <span className="text-sm text-gray-500">Avg {avgReview.toFixed(1)} / 5</span>
        </div>
        {reviews.length === 0 ? (
          <p className="text-gray-500">No reviews yet.</p>
        ) : (
          <div className="space-y-4">
            {reviews.map((r) => {
              const review = {
                id: r.id,
                buyerName: r.buyer?.name ?? 'Anonymous',
                buyerAvatar: r.buyer?.avatar ?? `https://api.dicebear.com/7.x/fun-emoji/svg?seed=${r.buyer_id}`,
                rating: r.rating,
                comment: r.comment ?? '',
                date: r.created_at,
              };
              return (
                <div key={r.id} className="rounded-2xl bg-white border border-gray-200 p-5 shadow-sm">
                  <div className="flex items-center gap-3">
                    <img src={review.buyerAvatar} alt={review.buyerName} className="h-10 w-10 rounded-full object-cover" />
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">{review.buyerName}</p>
                      <StarRating value={review.rating} size={13} />
                    </div>
                    <span className="text-xs text-gray-400">
                      {new Date(review.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                  <p className="mt-3 text-gray-600">{review.comment}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
