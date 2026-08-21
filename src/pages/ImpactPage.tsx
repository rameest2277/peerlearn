import { useEffect, useState } from 'react';
import { Leaf, BookOpen, TrendingUp, Recycle, Calendar } from 'lucide-react';
import { fetchImpactStats, fetchWeeklyActivity } from '@/lib/db';
import Spinner from '@/components/Spinner';

interface ImpactData {
  booksListed: number;
  co2Saved: number;
  moneySaved: number;
  circulationRate: string;
  completedTransfers: number;
}

export default function ImpactPage() {
  const [stats, setStats] = useState<ImpactData | null>(null);
  const [weekly, setWeekly] = useState<{ week: string; booksListed: number; co2Saved: number; moneySaved: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [s, w] = await Promise.all([fetchImpactStats(), fetchWeeklyActivity()]);
        if (!mounted) return;
        setStats(s);
        setWeekly(w);
      } catch {
        if (mounted) {
          setStats(null);
          setWeekly([]);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  if (loading) return <Spinner label="Loading impact data…" />;

  const maxBooks = Math.max(...weekly.map((w) => w.booksListed), 1);

  const statCards = [
    { icon: BookOpen, label: 'Books listed', value: `${stats?.booksListed ?? 0}`, sub: 'on the marketplace', color: 'from-emerald-500 to-emerald-600', iconBg: 'bg-emerald-100 text-emerald-600' },
    { icon: Leaf, label: 'CO₂ saved', value: `${stats?.co2Saved ?? 0} kg`, sub: '~2 kg per reused book', color: 'from-sky-500 to-sky-600', iconBg: 'bg-sky-100 text-sky-600' },
    { icon: TrendingUp, label: 'Money saved', value: `₹${(stats?.moneySaved ?? 0).toLocaleString('en-IN')}`, sub: 'from completed transfers', color: 'from-amber-500 to-amber-600', iconBg: 'bg-amber-100 text-amber-600' },
    { icon: Recycle, label: 'Circulation rate', value: stats?.circulationRate ?? '0x', sub: 'transfers per book', color: 'from-teal-500 to-teal-600', iconBg: 'bg-teal-100 text-teal-600' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="text-center max-w-2xl mx-auto">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-sm font-medium text-emerald-700">
          <Leaf size={14} /> Live impact data
        </span>
        <h1 className="mt-4 text-3xl sm:text-4xl font-bold text-gray-900">
          Every reused book is a win for your wallet and the planet
        </h1>
        <p className="mt-3 text-gray-500">
          These numbers are computed from real book transfers on PeerLearn — no fake statistics.
        </p>
      </div>

      {/* Stat cards */}
      <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((s) => (
          <div key={s.label} className="relative overflow-hidden rounded-2xl bg-white border border-gray-200 p-6 shadow-sm">
            <div className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${s.iconBg}`}>
              <s.icon size={24} />
            </div>
            <p className="mt-4 text-3xl font-bold text-gray-900">{s.value}</p>
            <p className="text-sm font-medium text-gray-700">{s.label}</p>
            <p className="mt-1 text-xs text-gray-400">{s.sub}</p>
            <div className={`absolute -bottom-1 left-0 h-1 w-full bg-gradient-to-r ${s.color} opacity-70`} />
          </div>
        ))}
      </div>

      {/* Weekly chart */}
      <div className="mt-8 rounded-2xl bg-white border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-6">
          <Calendar size={20} className="text-emerald-600" />
          <h2 className="text-lg font-bold text-gray-900">Weekly activity</h2>
          <span className="ml-auto text-sm text-gray-400">last 8 weeks</span>
        </div>

        <div className="flex items-end justify-between gap-2 sm:gap-4 h-56">
          {weekly.map((w) => {
            const h = (w.booksListed / maxBooks) * 100;
            return (
              <div key={w.week} className="flex-1 flex flex-col items-center gap-2 group">
                <div className="relative w-full flex justify-center" style={{ height: '100%' }}>
                  <div className="absolute bottom-0 w-full max-w-[3rem] flex flex-col justify-end">
                    <div
                      className="w-full rounded-t-lg bg-gradient-to-t from-emerald-500 to-sky-400 group-hover:from-emerald-600 group-hover:to-sky-500 transition-all duration-300"
                      style={{ height: `${Math.max(h, 2)}%` }}
                    >
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-7 left-1/2 -translate-x-1/2 rounded bg-gray-900 px-2 py-1 text-xs text-white whitespace-nowrap">
                        {w.booksListed} books
                      </div>
                    </div>
                  </div>
                </div>
                <span className="text-[10px] sm:text-xs text-gray-400">{w.week}</span>
              </div>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap gap-4 text-xs text-gray-500">
          <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded bg-emerald-500" /> Books listed</span>
          <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded bg-sky-400" /> CO₂ saved (kg)</span>
        </div>
      </div>

      {/* Breakdown table */}
      <div className="mt-8 grid lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white border border-gray-200 p-6 shadow-sm">
          <h3 className="font-bold text-gray-900 mb-4">CO₂ saved per week (kg)</h3>
          <div className="space-y-3">
            {weekly.map((w) => {
              const max = Math.max(...weekly.map((x) => x.co2Saved), 1);
              return (
                <div key={w.week} className="flex items-center gap-3">
                  <span className="w-14 text-xs text-gray-500">{w.week}</span>
                  <div className="flex-1 h-2.5 rounded-full bg-gray-100 overflow-hidden">
                    <div className="h-full rounded-full bg-sky-400" style={{ width: `${(w.co2Saved / max) * 100}%` }} />
                  </div>
                  <span className="w-10 text-right text-xs font-medium text-gray-700">{w.co2Saved}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-gray-200 p-6 shadow-sm">
          <h3 className="font-bold text-gray-900 mb-4">Money saved per week (₹)</h3>
          <div className="space-y-3">
            {weekly.map((w) => {
              const max = Math.max(...weekly.map((x) => x.moneySaved), 1);
              return (
                <div key={w.week} className="flex items-center gap-3">
                  <span className="w-14 text-xs text-gray-500">{w.week}</span>
                  <div className="flex-1 h-2.5 rounded-full bg-gray-100 overflow-hidden">
                    <div className="h-full rounded-full bg-amber-400" style={{ width: `${(w.moneySaved / max) * 100}%` }} />
                  </div>
                  <span className="w-16 text-right text-xs font-medium text-gray-700">
                    ₹{w.moneySaved.toLocaleString('en-IN')}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Callout */}
      <div className="mt-8 rounded-2xl bg-gradient-to-br from-emerald-600 to-sky-600 p-8 text-center text-white">
        <Recycle size={32} className="mx-auto" />
        <h3 className="mt-3 text-xl font-bold">Join the circular campus economy</h3>
        <p className="mt-1 text-emerald-50">
          Listing your old textbooks keeps them in use and out of landfills. Every listing counts.
        </p>
      </div>
    </div>
  );
}
