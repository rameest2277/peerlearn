import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Leaf, BookOpen, TrendingUp, Users, ArrowRight, Sparkles } from 'lucide-react';
import { fetchBooks } from '@/lib/db';
import { bookRowToBook } from '@/lib/types';
import type { BookWithSeller } from '@/lib/types';
import type { Book } from '@/data/types';
import BookCard from '@/components/BookCard';
import Spinner from '@/components/Spinner';

export default function HomePage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [featured, setFeatured] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [booksCount, setBooksCount] = useState(0);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const rows = await fetchBooks();
        if (!mounted) return;
        setFeatured(rows.filter((row) => row.title !== 'Dp').slice(0, 6).map(bookRowToBook));
        setBooksCount(rows.length);
      } catch {
        if (mounted) setFeatured([]);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-50 via-white to-sky-50">
        <div className="absolute inset-0 opacity-30 pointer-events-none">
          <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-emerald-200 blur-3xl" />
          <div className="absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-sky-200 blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
          <div className="max-w-3xl mx-auto text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-sm font-medium text-emerald-700">
              <Sparkles size={14} /> {booksCount}+ books circulating on campus
            </span>
            <h1 className="mt-5 text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-gray-900">
              Buy & sell textbooks
              <span className="block bg-gradient-to-r from-emerald-600 to-sky-600 bg-clip-text text-transparent">
                the sustainable way
              </span>
            </h1>
            <p className="mt-5 text-lg text-gray-600">
              Find affordable used textbooks from students near you. Search by course code and save money while saving the planet.
            </p>

            <form onSubmit={handleSearch} className="mt-8 mx-auto max-w-xl">
              <div className="flex items-center gap-2 rounded-2xl bg-white p-2 shadow-lg shadow-emerald-100/50 border border-gray-200">
                <Search className="ml-2 text-gray-400" size={20} />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by course code, e.g. CS301"
                  className="flex-1 bg-transparent px-1 py-2 text-gray-900 placeholder-gray-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
                >
                  Search
                </button>
              </div>
            </form>

            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {['CS301', 'ME202', 'ECO101', 'MA201'].map((code) => (
                <button
                  key={code}
                  onClick={() => navigate(`/search?q=${code}`)}
                  className="rounded-full border border-gray-200 bg-white px-3 py-1 text-xs font-medium text-gray-600 hover:border-emerald-300 hover:text-emerald-700 transition-colors"
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Featured books */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Recently listed</h2>
            <p className="mt-1 text-gray-500">Fresh textbooks from students near you</p>
          </div>
          <button
            onClick={() => navigate('/search')}
            className="hidden sm:flex items-center gap-1 text-sm font-semibold text-emerald-600 hover:text-emerald-700"
          >
            View all <ArrowRight size={16} />
          </button>
        </div>
        {loading ? (
          <Spinner label="Loading books…" />
        ) : featured.length === 0 ? (
          <p className="text-gray-500">No books listed yet. Be the first to list one!</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {featured.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        )}
      </section>

      {/* How it works */}
      <section className="bg-gradient-to-br from-emerald-50 to-sky-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
          <h2 className="text-2xl font-bold text-gray-900 text-center">How PeerLearn works</h2>
          <div className="mt-8 grid md:grid-cols-3 gap-6">
            {[
              { step: '01', title: 'Search by course', desc: 'Enter your course code to find the exact textbook a senior is selling nearby.' },
              { step: '02', title: 'Connect & meet', desc: 'Message the seller, check the condition, and meet up on campus or ship pan-India.' },
              { step: '03', title: 'Save money & CO₂', desc: 'Pay a fraction of MRP. Every reused book saves ~2 kg of CO₂ from the planet.' },
            ].map((item) => (
              <div key={item.step} className="rounded-2xl bg-white p-6 border border-gray-200 shadow-sm">
                <span className="text-3xl font-bold text-emerald-200">{item.step}</span>
                <h3 className="mt-2 text-lg font-semibold text-gray-900">{item.title}</h3>
                <p className="mt-1 text-sm text-gray-500">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Impact strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: BookOpen, label: 'Books listed', value: `${booksCount}+`, color: 'text-emerald-600 bg-emerald-50' },
            { icon: Leaf, label: 'CO₂ saved', value: 'Real data', color: 'text-sky-600 bg-sky-50' },
            { icon: TrendingUp, label: 'Money saved', value: 'See Impact', color: 'text-amber-600 bg-amber-50' },
            { icon: Users, label: 'Circular economy', value: 'Join now', color: 'text-teal-600 bg-teal-50' },
          ].map((stat) => (
            <div key={stat.label} className="rounded-2xl bg-white border border-gray-200 p-5 shadow-sm">
              <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${stat.color}`}>
                <stat.icon size={20} />
              </div>
              <p className="mt-3 text-2xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-sm text-gray-500">{stat.label}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 text-center">
          <button
            onClick={() => navigate('/impact')}
            className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-600 hover:text-emerald-700"
          >
            See real impact data <ArrowRight size={16} />
          </button>
        </div>
      </section>
    </div>
  );
}
