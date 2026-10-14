import { useParams, Link, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { ArrowLeft, MapPin, MessageCircle, Clock, BookOpen, CheckCircle2, ChevronLeft, ChevronRight, History, ArrowRight, Gift, RefreshCw } from 'lucide-react';
import { fetchBookById, fetchBooksBySeller, fetchTransactionsByBook, requestBook } from '@/lib/db';
import { profileToSeller, bookRowToBook } from '@/lib/types';
import type { BookWithSeller, TransactionWithDetails } from '@/lib/types';
import type { Book } from '@/data/types';
import { useAuth } from '@/lib/auth';
import { DEFAULT_BOOK_IMAGE } from '@/lib/storage';
import StarRating from '@/components/StarRating';
import BookCard from '@/components/BookCard';
import Spinner from '@/components/Spinner';
import AvatarImage from '@/components/AvatarImage';

const conditionLabels: Record<number, string> = {
  5: 'Like New', 4: 'Very Good', 3: 'Good', 2: 'Fair', 1: 'Poor',
};

const txnTypeIcon: Record<string, typeof ArrowRight> = {
  sale: ArrowRight,
  donation: Gift,
  exchange: RefreshCw,
};

export default function BookDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [bookRow, setBookRow] = useState<BookWithSeller | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [mainImgSrc, setMainImgSrc] = useState<string | null>(null);
  const [requested, setRequested] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [journey, setJourney] = useState<TransactionWithDetails[]>([]);
  const [sellerBooks, setSellerBooks] = useState<Book[]>([]);

  useEffect(() => {
    if (!id) return;
    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        const book = await fetchBookById(id);
        if (!mounted) return;
        setBookRow(book);
        if (book) {
          const [txns, sellerOtherBooks] = await Promise.all([
            fetchTransactionsByBook(id),
            fetchBooksBySeller(book.current_owner_id),
          ]);
          if (!mounted) return;
          setJourney(txns);
          setSellerBooks(
            sellerOtherBooks
              .filter((b) => b.id !== id)
              .map((b) => bookRowToBook({ ...b, seller: book.seller }))
          );
        }
      } catch {
        if (mounted) setBookRow(null);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [id]);

  const handleRequest = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (!bookRow) return;
    setRequestError(null);
    try {
      await requestBook({
        book_id: bookRow.id,
        previous_owner_id: bookRow.current_owner_id,
        transaction_type: bookRow.is_free ? 'donation' : 'sale',
        price: bookRow.is_free ? 0 : Number(bookRow.price),
      });
      setRequested(true);
    } catch (err) {
      setRequestError(err instanceof Error ? err.message : 'Failed to send request.');
    }
  };

  if (loading) return <Spinner label="Loading book…" />;

  if (!bookRow) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Book not found</h1>
        <Link to="/search" className="mt-4 inline-block text-emerald-600 hover:underline">
          Back to search
        </Link>
      </div>
    );
  }

  const seller = bookRow.seller ? profileToSeller(bookRow.seller) : null;
  const isOwner = user?.id === bookRow.current_owner_id;
  const mapPin = { x: 50 + (Number(bookRow.distance_km) % 20) - 10, y: 50 - (Number(bookRow.distance_km) % 15) + 5 };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800 mb-4"
      >
        <ArrowLeft size={16} /> Back
      </button>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Image gallery */}
        <div>
          <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-gray-100 border border-gray-200">
            <img
              src={mainImgSrc ?? bookRow.images[activeImg] ?? bookRow.images[0] ?? DEFAULT_BOOK_IMAGE}
              alt={bookRow.title}
              onError={() => setMainImgSrc(DEFAULT_BOOK_IMAGE)}
              className="h-full w-full object-cover"
            />
            {bookRow.images.length > 1 && (
              <>
                <button
                  onClick={() => setActiveImg((i) => (i - 1 + bookRow.images.length) % bookRow.images.length)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 hover:bg-white shadow"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  onClick={() => setActiveImg((i) => (i + 1) % bookRow.images.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 hover:bg-white shadow"
                >
                  <ChevronRight size={18} />
                </button>
              </>
            )}
          </div>
          {bookRow.images.length > 1 && (
            <div className="mt-3 flex gap-3">
              {bookRow.images.map((src, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(i)}
                  className={`h-20 w-24 overflow-hidden rounded-lg border-2 ${
                    i === activeImg ? 'border-emerald-500' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={src || DEFAULT_BOOK_IMAGE} alt={`thumb ${i}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-700">
              {bookRow.course_code}
            </span>
            <span className="rounded-full bg-sky-100 px-3 py-1 text-sm font-semibold text-sky-700">
              {bookRow.subject ?? 'General'}
            </span>
            {bookRow.status === 'transferred' && (
              <span className="rounded-full bg-gray-100 px-3 py-1 text-sm font-semibold text-gray-500">
                Transferred
              </span>
            )}
          </div>
          <h1 className="mt-3 text-3xl font-bold text-gray-900">{bookRow.title}</h1>
          <p className="mt-1 text-gray-500">by {bookRow.author}</p>
          {bookRow.edition && <p className="mt-1 text-sm text-gray-400">{bookRow.edition}</p>}
          {bookRow.isbn && <p className="text-sm text-gray-400">ISBN: {bookRow.isbn}</p>}

          <div className="mt-5 flex items-baseline gap-3">
            {bookRow.is_free ? (
              <span className="text-3xl font-bold text-emerald-600">Free / Donation</span>
            ) : (
              <span className="text-4xl font-bold text-gray-900">₹{Number(bookRow.price).toLocaleString('en-IN')}</span>
            )}
            {!bookRow.is_free && <span className="text-sm text-gray-400">~70% off MRP</span>}
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-xs text-gray-500">Condition</p>
              <div className="mt-1 flex items-center gap-2">
                <StarRating value={bookRow.condition} size={16} />
                <span className="text-sm font-medium text-gray-700">{conditionLabels[bookRow.condition]}</span>
              </div>
            </div>
            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-xs text-gray-500">Distance</p>
              <p className="mt-1 flex items-center gap-1 text-sm font-medium text-gray-700">
                <MapPin size={16} className="text-emerald-500" /> {Number(bookRow.distance_km)} km away
              </p>
            </div>
          </div>

          <div className="mt-5">
            <h3 className="font-semibold text-gray-900">Description</h3>
            <p className="mt-1 text-gray-600 leading-relaxed">{bookRow.description ?? 'No description provided.'}</p>
          </div>

          {seller && (
            <div className="mt-6 rounded-2xl border border-gray-200 p-4">
              <Link to={`/profile/${seller.id}`} className="flex items-center gap-3">
                <AvatarImage src={seller.avatar} fallbackSeed={seller.id} alt={seller.name} className="h-12 w-12 rounded-full" />
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">{seller.name}</p>
                  <p className="text-sm text-gray-500">{seller.college}</p>
                  <StarRating value={seller.rating} size={13} showValue />
                </div>
                <div className="text-right text-sm">
                  <p className="font-semibold text-gray-900">{seller.booksSold}</p>
                  <p className="text-xs text-gray-500">books sold</p>
                </div>
              </Link>
              <p className="mt-2 flex items-center gap-1 text-xs text-gray-500">
                <Clock size={13} /> {seller.responseTime}
              </p>
              {isOwner ? (
                <p className="mt-3 w-full text-center rounded-xl bg-gray-100 px-4 py-3 text-sm font-medium text-gray-500">
                  This is your listing
                </p>
              ) : bookRow.status === 'transferred' ? (
                <p className="mt-3 w-full text-center rounded-xl bg-gray-100 px-4 py-3 text-sm font-medium text-gray-500">
                  This book has been transferred
                </p>
              ) : (
                <>
                  <button
                    onClick={handleRequest}
                    disabled={requested}
                    className="mt-3 w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 font-semibold text-white hover:bg-emerald-700 transition-colors disabled:opacity-60"
                  >
                    {requested ? <><CheckCircle2 size={18} /> Request sent</> : <><MessageCircle size={18} /> Contact Seller</>}
                  </button>
                  {requestError && (
                    <p className="mt-2 text-center text-sm text-red-500">{requestError}</p>
                  )}
                  {requested && (
                    <p className="mt-2 text-center text-sm text-emerald-600">
                      {seller.name} will reply soon. Check your dashboard for updates.
                    </p>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Book Journey */}
      {journey.length > 0 && (
        <div className="mt-10">
          <div className="flex items-center gap-2 mb-4">
            <History size={20} className="text-emerald-600" />
            <h2 className="text-lg font-bold text-gray-900">Book journey</h2>
          </div>
          <div className="rounded-2xl bg-white border border-gray-200 p-6 shadow-sm">
            <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
              <span className="rounded-full bg-emerald-50 px-3 py-1 font-medium text-emerald-700">
                Original owner: {bookRow.seller ? bookRow.seller.name : 'Unknown'}
              </span>
            </div>
            <div className="space-y-4">
              {journey.map((t, i) => {
                const TxnIcon = txnTypeIcon[t.transaction_type] ?? ArrowRight;
                return (
                  <div key={t.id} className="flex items-center gap-4">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-100 text-sky-600">
                      <TxnIcon size={18} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">
                        {t.previous_owner?.name ?? 'Unknown'} → {t.new_owner?.name ?? 'Unknown'}
                      </p>
                      <p className="text-xs text-gray-500">
                        {t.transaction_type}
                        {t.price != null && Number(t.price) > 0 && ` · ₹${Number(t.price).toLocaleString('en-IN')}`}
                        {' · '}{new Date(t.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </p>
                    </div>
                    <span className={`text-xs font-medium ${t.status === 'completed' ? 'text-emerald-600' : t.status === 'cancelled' ? 'text-gray-400' : 'text-amber-600'}`}>
                      {t.status}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Map */}
      <div className="mt-10">
        <h2 className="text-lg font-bold text-gray-900 mb-3">Pickup location</h2>
        <div className="relative h-64 rounded-2xl overflow-hidden border border-gray-200 bg-gradient-to-br from-emerald-50 to-sky-50">
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'linear-gradient(#94a3b8 1px, transparent 1px), linear-gradient(90deg, #94a3b8 1px, transparent 1px)',
              backgroundSize: '32px 32px',
            }}
          />
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
            style={{ left: `${mapPin.x}%`, top: `${mapPin.y}%` }}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg animate-bounce">
              <MapPin size={20} />
            </div>
            <span className="mt-1 rounded-full bg-white px-2 py-0.5 text-xs font-medium text-gray-700 shadow">
              {Number(bookRow.distance_km)} km
            </span>
          </div>
          <div className="absolute bottom-3 left-3 rounded-lg bg-white/90 px-3 py-2 text-sm text-gray-600 shadow backdrop-blur">
            Approximate area shown for privacy. Exact spot shared after contact.
          </div>
        </div>
      </div>

      {/* More from seller */}
      {sellerBooks.length > 0 && (
        <div className="mt-12">
          <div className="flex items-center gap-2 mb-4">
            <BookOpen size={18} className="text-emerald-600" />
            <h2 className="text-lg font-bold text-gray-900">More from {seller?.name}</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {sellerBooks.slice(0, 4).map((b) => (
              <BookCard key={b.id} book={b} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
