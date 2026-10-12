import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { fetchBooks } from '@/lib/db';
import { bookRowToBook } from '@/lib/types';
import type { BookWithSeller } from '@/lib/types';
import type { Book } from '@/data/types';
import BookCard from '@/components/BookCard';
import Spinner from '@/components/Spinner';

type SortKey = 'relevance' | 'price-asc' | 'price-desc' | 'rating' | 'distance';

const conditionLabels: Record<number, string> = {
  5: '5 - Like New',
  4: '4+ - Very Good',
  3: '3+ - Good',
  2: '2+ - Fair',
  1: '1+ - Poor',
};

export default function SearchPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';

  const [search, setSearch] = useState(q);
  const [maxPrice, setMaxPrice] = useState(700);
  const [minCondition, setMinCondition] = useState(1);
  const [sort, setSort] = useState<SortKey>('relevance');
  const [showFilters, setShowFilters] = useState(false);
  const [allBooks, setAllBooks] = useState<BookWithSeller[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const rows = await fetchBooks();
        if (mounted) setAllBooks(rows);
      } catch {
        if (mounted) setAllBooks([]);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const updateQuery = (value: string) => {
    setSearch(value);
    setParams(value ? { q: value } : {});
  };

  const sellerRating = (row: BookWithSeller) => row.seller ? Number(row.seller.rating) || 0 : 0;

  const results = useMemo(() => {
    let list = allBooks.filter((b) => {
      const matchesQuery =
        !q ||
        b.course_code.toLowerCase().includes(q.toLowerCase()) ||
        b.title.toLowerCase().includes(q.toLowerCase()) ||
        b.author.toLowerCase().includes(q.toLowerCase());
      const matchesPrice = Number(b.price) <= maxPrice;
      const matchesCondition = b.condition >= minCondition;
      return matchesQuery && matchesPrice && matchesCondition;
    });

    switch (sort) {
      case 'price-asc':
        list = [...list].sort((a, b) => Number(a.price) - Number(b.price));
        break;
      case 'price-desc':
        list = [...list].sort((a, b) => Number(b.price) - Number(a.price));
        break;
      case 'rating':
        list = [...list].sort((a, b) => sellerRating(b) - sellerRating(a));
        break;
      case 'distance':
        list = [...list].sort((a, b) => Number(a.distance_km) - Number(b.distance_km));
        break;
    }
    return list;
  }, [allBooks, q, maxPrice, minCondition, sort]);

  const clearFilters = () => {
    setMaxPrice(700);
    setMinCondition(1);
    setSort('relevance');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col gap-4 mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Find your textbook</h1>
        <div className="flex items-center gap-2 rounded-2xl bg-white p-2 shadow-sm border border-gray-200">
          <Search className="ml-2 text-gray-400" size={20} />
          <input
            value={search}
            onChange={(e) => updateQuery(e.target.value)}
            placeholder="Search by course code, title, or author"
            className="flex-1 bg-transparent px-1 py-2 text-gray-900 placeholder-gray-400 focus:outline-none"
          />
          <button
            onClick={() => setShowFilters((v) => !v)}
            className="flex items-center gap-1.5 rounded-xl bg-gray-100 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 transition-colors lg:hidden"
          >
            <SlidersHorizontal size={16} /> Filters
          </button>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Filters sidebar */}
        <aside className={`${showFilters ? 'block' : 'hidden'} lg:block w-full lg:w-64 shrink-0`}>
          <div className="sticky top-20 rounded-2xl bg-white border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900">Filters</h2>
              <button onClick={clearFilters} className="text-xs text-emerald-600 hover:underline">
                Reset
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <label className="text-sm font-medium text-gray-700">Max price</label>
                <p className="mt-1 text-lg font-bold text-emerald-600">₹{maxPrice}</p>
                <input
                  type="range"
                  min={100}
                  max={700}
                  step={10}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="mt-2 w-full accent-emerald-600"
                />
                <div className="flex justify-between text-xs text-gray-400">
                  <span>₹100</span>
                  <span>₹700</span>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">Min condition</label>
                <div className="mt-2 space-y-1.5">
                  {[5, 4, 3, 2, 1].map((c) => (
                    <label key={c} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="condition"
                        checked={minCondition === c}
                        onChange={() => setMinCondition(c)}
                        className="accent-emerald-600"
                      />
                      <span className="text-sm text-gray-600">{conditionLabels[c]}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">Sort by</label>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortKey)}
                  className="mt-2 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 focus:outline-none focus:border-emerald-400"
                >
                  <option value="relevance">Relevance</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Seller rating</option>
                  <option value="distance">Nearest first</option>
                </select>
              </div>
            </div>
          </div>
        </aside>

        {/* Results */}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-500">
              {loading ? 'Loading…' : `${results.length} ${results.length === 1 ? 'result' : 'results'}`}
              {q && <span> for <strong className="text-gray-700">"{q}"</strong></span>}
            </p>
            {(maxPrice < 700 || minCondition > 1 || sort !== 'relevance') && (
              <button onClick={clearFilters} className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700">
                <X size={14} /> Clear filters
              </button>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="rounded-2xl bg-white border border-gray-200 overflow-hidden animate-pulse">
                  <div className="aspect-[4/3] bg-gray-200" />
                  <div className="p-4 space-y-3">
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-3 bg-gray-200 rounded w-1/2" />
                    <div className="h-6 bg-gray-200 rounded w-1/3" />
                    <div className="flex items-center gap-2 pt-2">
                      <div className="h-7 w-7 rounded-full bg-gray-200" />
                      <div className="h-3 bg-gray-200 rounded w-20" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : results.length === 0 ? (
            <div className="rounded-2xl bg-white border border-gray-200 p-12 text-center">
              <p className="text-gray-500">No books match your filters. Try widening your search.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {results.map((row) => (
                <BookCard key={row.id} book={bookRowToBook(row)} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
