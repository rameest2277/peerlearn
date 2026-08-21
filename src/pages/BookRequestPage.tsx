import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookPlus, Trash2, CheckCircle2, Bell, XCircle, Clock, Sparkles, Search, BellRing } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { DEFAULT_BOOK_IMAGE } from '@/lib/storage';
import {
  fetchBookRequests,
  insertBookRequest,
  deleteBookRequest,
  updateBookRequestStatus,
  fetchNotifications,
} from '@/lib/db';
import type { BookRequestRow, NotificationWithBook } from '@/lib/types';
import Spinner from '@/components/Spinner';

const conditionLabels: Record<number, string> = {
  5: 'Like New', 4: 'Very Good', 3: 'Good', 2: 'Fair', 1: 'Poor',
};

export default function BookRequestPage() {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();
  const [requests, setRequests] = useState<BookRequestRow[]>([]);
  const [notifications, setNotifications] = useState<NotificationWithBook[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [form, setForm] = useState({
    title: '',
    courseCode: '',
    author: '',
    preferredCondition: 'Any',
    maxPrice: '',
    whatsappNumber: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadData = async (userId: string) => {
    try {
      const [reqs, notifs] = await Promise.all([
        fetchBookRequests(userId),
        fetchNotifications(userId),
      ]);
      setRequests(reqs);
      setNotifications(notifs);
    } catch {
      setRequests([]);
      setNotifications([]);
    } finally {
      setDataLoading(false);
    }
  };

  useEffect(() => {
    if (!user) return;
    let mounted = true;
    (async () => {
      await loadData(user.id);
      if (!mounted) return;
    })();
    return () => { mounted = false; };
  }, [user]);

  const validateWhatsApp = (num: string): boolean => {
    return /^\+\d{10,15}$/.test(num.trim());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!form.title.trim()) {
      setError('Book title is required');
      return;
    }
    if (!form.courseCode.trim()) {
      setError('Course code is required');
      return;
    }
    if (!form.whatsappNumber.trim()) {
      setError('WhatsApp number is required');
      return;
    }
    if (!validateWhatsApp(form.whatsappNumber)) {
      setError('WhatsApp number must include country code (e.g. +91XXXXXXXXXX)');
      return;
    }

    setSubmitting(true);
    try {
      await insertBookRequest({
        title: form.title.trim(),
        author: form.author.trim() || undefined,
        course_code: form.courseCode.trim(),
        preferred_condition: form.preferredCondition,
        max_price: form.maxPrice.trim() ? Number(form.maxPrice) : null,
        whatsapp_number: form.whatsappNumber.trim(),
      });
      setForm({ title: '', courseCode: '', author: '', preferredCondition: 'Any', maxPrice: '', whatsappNumber: '' });
      setSuccessMsg('Your request has been saved! We\'ll notify you on WhatsApp the moment this book becomes available.');
      if (user) await loadData(user.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add request');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteBookRequest(id);
      setRequests((r) => r.filter((x) => x.id !== id));
    } catch {
      // ignore
    }
  };

  const handleFulfill = async (id: string) => {
    try {
      await updateBookRequestStatus(id, 'fulfilled');
      setRequests((r) => r.map((x) => (x.id === id ? { ...x, status: 'fulfilled' } : x)));
    } catch {
      // ignore
    }
  };

  if (loading) return <Spinner label="Loading…" />;

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Please sign in</h1>
        <p className="mt-2 text-gray-500">You need an account to request books and receive match notifications.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/login" className="rounded-xl bg-emerald-600 px-5 py-2.5 font-semibold text-white hover:bg-emerald-700">Sign in</Link>
          <Link to="/signup" className="rounded-xl bg-gray-100 px-5 py-2.5 font-semibold text-gray-700 hover:bg-gray-200">Sign up</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Wanted Books</h1>
        <p className="mt-1 text-gray-500">
          Tell us which books you need. We'll notify you on WhatsApp the moment a matching book is listed.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Request form */}
        <div className="rounded-2xl bg-white border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <BookPlus size={20} className="text-emerald-600" />
            <h2 className="font-bold text-gray-900">Request a book</h2>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Book title *</label>
              <input
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="e.g. Engineering Mathematics"
                className="mt-1.5 w-full rounded-xl border border-gray-200 px-4 py-2.5 focus:outline-none focus:border-emerald-400"
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Course code *</label>
              <input
                value={form.courseCode}
                onChange={(e) => setForm((f) => ({ ...f, courseCode: e.target.value }))}
                placeholder="e.g. MA101"
                className="mt-1.5 w-full rounded-xl border border-gray-200 px-4 py-2.5 focus:outline-none focus:border-emerald-400"
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Author (optional)</label>
              <input
                value={form.author}
                onChange={(e) => setForm((f) => ({ ...f, author: e.target.value }))}
                placeholder="e.g. B.S. Grewal"
                className="mt-1.5 w-full rounded-xl border border-gray-200 px-4 py-2.5 focus:outline-none focus:border-emerald-400"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium text-gray-700">Preferred condition</label>
                <select
                  value={form.preferredCondition}
                  onChange={(e) => setForm((f) => ({ ...f, preferredCondition: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-gray-200 px-4 py-2.5 focus:outline-none focus:border-emerald-400"
                >
                  <option value="Any">Any</option>
                  <option value="Like New">Like New</option>
                  <option value="Good">Good</option>
                  <option value="Fair">Fair</option>
                  <option value="Poor">Poor</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Max price (₹, optional)</label>
                <input
                  type="number"
                  min={0}
                  value={form.maxPrice}
                  onChange={(e) => setForm((f) => ({ ...f, maxPrice: e.target.value }))}
                  placeholder="e.g. 500"
                  className="mt-1.5 w-full rounded-xl border border-gray-200 px-4 py-2.5 focus:outline-none focus:border-emerald-400"
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">WhatsApp number *</label>
              <input
                value={form.whatsappNumber}
                onChange={(e) => {
                  const val = e.target.value.replace(/[^\d+]/g, '');
                  setForm((f) => ({ ...f, whatsappNumber: val }));
                }}
                placeholder="+91XXXXXXXXXX"
                className="mt-1.5 w-full rounded-xl border border-gray-200 px-4 py-2.5 focus:outline-none focus:border-emerald-400"
                required
              />
              <p className="mt-1 text-xs text-gray-400">Include your country code, e.g. +91 for India</p>
            </div>

            {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
            {successMsg && (
              <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{successMsg}</p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-emerald-600 px-4 py-3 font-semibold text-white hover:bg-emerald-700 transition-colors disabled:opacity-60"
            >
              {submitting ? 'Submitting…' : 'Submit Request'}
            </button>
          </form>
        </div>

        {/* Your requests */}
        <div className="rounded-2xl bg-white border border-gray-200 p-6 shadow-sm">
          <h2 className="font-bold text-gray-900 mb-4">Your book requests</h2>
          {dataLoading ? (
            <Spinner label="Loading requests…" />
          ) : requests.length === 0 ? (
            <p className="text-gray-500 text-sm">No requests yet. Add a book you need and we'll notify you when it's listed.</p>
          ) : (
            <div className="space-y-3">
              {requests.map((r) => {
                const isNotified = r.status === 'notified';
                const isFulfilled = r.status === 'fulfilled';
                return (
                  <div key={r.id} className={`rounded-xl border p-4 ${isNotified ? 'border-emerald-200 bg-emerald-50/40' : 'border-gray-100'}`}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 truncate">{r.title}</p>
                        <p className="text-xs text-gray-500">
                          {r.course_code}
                          {r.author && <span> · by {r.author}</span>}
                        </p>
                        <div className="mt-1 flex flex-wrap gap-2 text-xs text-gray-400">
                          {r.preferred_condition && r.preferred_condition !== 'Any' && (
                            <span>Condition: {r.preferred_condition}</span>
                          )}
                          {r.max_price != null && (
                            <span>Max: ₹{Number(r.max_price).toLocaleString('en-IN')}</span>
                          )}
                          {r.whatsapp_number && (
                            <span>WhatsApp: {r.whatsapp_number}</span>
                          )}
                        </div>
                      </div>
                      <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                        isNotified ? 'bg-emerald-100 text-emerald-700'
                        : isFulfilled ? 'bg-gray-100 text-gray-500'
                        : r.status === 'cancelled' ? 'bg-red-50 text-red-500'
                        : 'bg-amber-100 text-amber-700'
                      }`}>
                        {isNotified ? 'Found - Notified' : isFulfilled ? 'Fulfilled' : r.status === 'cancelled' ? 'Cancelled' : 'Still Looking'}
                      </span>
                    </div>
                    {isNotified && r.notified_at && (
                      <p className="mt-2 flex items-center gap-1 text-xs font-medium text-emerald-600">
                        <BellRing size={13} /> Notified via WhatsApp on {new Date(r.notified_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </p>
                    )}
                    <div className="mt-2 flex items-center gap-2">
                      {r.status === 'active' && (
                        <button
                          onClick={() => handleFulfill(r.id)}
                          className="flex items-center gap-1 rounded-lg bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600 hover:bg-gray-200"
                        >
                          <CheckCircle2 size={13} /> Mark fulfilled
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(r.id)}
                        className="flex items-center gap-1 rounded-lg bg-red-50 px-2.5 py-1 text-xs font-medium text-red-500 hover:bg-red-100"
                      >
                        <Trash2 size={13} /> Remove Request
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* AI Match Notifications */}
      <div className="mt-8">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles size={20} className="text-emerald-600" />
          <h2 className="text-lg font-bold text-gray-900">AI match notifications</h2>
          <span className="ml-auto text-sm text-gray-400">{notifications.length} {notifications.length === 1 ? 'notification' : 'notifications'}</span>
        </div>

        {dataLoading ? (
          <Spinner label="Loading notifications…" />
        ) : notifications.length === 0 ? (
          <div className="rounded-2xl bg-white border border-gray-200 p-8 text-center">
            <Bell size={32} className="mx-auto text-gray-300" />
            <p className="mt-3 text-gray-500">
              No notifications yet. When a book matching your requests is listed, you'll see it here and receive a WhatsApp message.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {notifications.map((n) => (
              <div key={n.id} className="rounded-2xl bg-white border border-gray-200 p-5 shadow-sm">
                <div className="flex items-start gap-4">
                  <img src={n.book?.images?.[0] || DEFAULT_BOOK_IMAGE} alt={n.book?.title ?? 'Book'} className="h-16 w-16 rounded-lg object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                        {Math.round(Number(n.match_score))}% match
                      </span>
                      <span className="text-xs text-gray-400">{n.match_reason}</span>
                    </div>
                    <Link to={`/book/${n.book_id}`} className="mt-1 block font-semibold text-gray-900 hover:text-emerald-600">
                      {n.book?.title ?? 'Book'}
                    </Link>
                    {n.book && (
                      <p className="text-xs text-gray-500">
                        {n.book.course_code} · {conditionLabels[n.book.condition] ?? 'Good'} ·
                        {n.book.is_free ? ' Free' : ` ₹${Number(n.book.price).toLocaleString('en-IN')}`}
                      </p>
                    )}
                    <div className="mt-2 flex items-center gap-2">
                      <span className={`flex items-center gap-1 text-xs font-medium ${
                        n.whatsapp_status === 'sent' ? 'text-emerald-600'
                        : n.whatsapp_status === 'failed' ? 'text-red-500'
                        : n.whatsapp_status === 'pending' ? 'text-amber-600'
                        : 'text-gray-400'
                      }`}>
                        {n.whatsapp_status === 'sent' && <><CheckCircle2 size={13} /> WhatsApp sent</>}
                        {n.whatsapp_status === 'failed' && <><XCircle size={13} /> WhatsApp failed</>}
                        {n.whatsapp_status === 'pending' && <><Clock size={13} /> Pending</>}
                        {n.whatsapp_status === 'skipped' && <><Clock size={13} /> No consent / number</>}
                      </span>
                      <span className="text-xs text-gray-400">
                        {new Date(n.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                  <Link
                    to={`/book/${n.book_id}`}
                    className="shrink-0 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                  >
                    View book
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
