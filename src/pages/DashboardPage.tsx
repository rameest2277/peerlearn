import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, ArrowDownLeft, ArrowUpRight, Leaf, TrendingUp, Recycle, Clock, CheckCircle2, XCircle, Plus, Bell, Sparkles, Settings, Save, X, MapPin } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { DEFAULT_BOOK_IMAGE } from '@/lib/storage';
import { fetchBooksByOriginalOwner, fetchBooksBySeller, fetchTransactionsForUser, fetchNotifications, fetchBookRequests, updateProfile } from '@/lib/db';
import { INDIAN_STATES } from '@/lib/states';
import type { BookWithSeller, TransactionWithDetails, NotificationWithBook, BookRequestRow } from '@/lib/types';
import StarRating from '@/components/StarRating';
import Spinner from '@/components/Spinner';
import AvatarPicker from '@/components/AvatarPicker';

const conditionLabels: Record<number, string> = {
  5: 'Like New', 4: 'Very Good', 3: 'Good', 2: 'Fair', 1: 'Poor',
};

export default function DashboardPage() {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();
  const [listedBooks, setListedBooks] = useState<BookWithSeller[]>([]);
  const [activeBooks, setActiveBooks] = useState<BookWithSeller[]>([]);
  const [transactions, setTransactions] = useState<TransactionWithDetails[]>([]);
  const [notifications, setNotifications] = useState<NotificationWithBook[]>([]);
  const [bookRequests, setBookRequests] = useState<BookRequestRow[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '', bio: '', avatar: '',
    college: '', course_branch: '', year_semester: '',
    state: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    if (!user) return;
    let mounted = true;
    (async () => {
      try {
        const [original, active, txns, notifs, reqs] = await Promise.all([
          fetchBooksByOriginalOwner(user.id),
          fetchBooksBySeller(user.id),
          fetchTransactionsForUser(user.id),
          fetchNotifications(user.id),
          fetchBookRequests(user.id),
        ]);
        if (!mounted) return;
        setListedBooks(original);
        setActiveBooks(active);
        setTransactions(txns);
        setNotifications(notifs);
        setBookRequests(reqs);
      } catch {
        if (mounted) {
          setListedBooks([]); setActiveBooks([]); setTransactions([]); setNotifications([]); setBookRequests([]);
        }
      } finally {
        if (mounted) setDataLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [user]);

  const refreshProfile = useAuth().refreshProfile;

  const openEditProfile = () => {
    setEditForm({
      name: profile?.name ?? '',
      bio: profile?.bio ?? '',
      avatar: profile?.avatar ?? '',
      college: profile?.college ?? '',
      course_branch: profile?.course_branch ?? '',
      year_semester: profile?.year_semester ?? '',
      state: profile?.state ?? '',
    });
    setShowEditProfile(true);
    setProfileSaved(false);
  };

  const handleSaveProfile = async () => {
    if (!user || !profile) return;
    setSavingProfile(true);
    setProfileSaved(false);
    try {
      await updateProfile(user.id, {
        name: editForm.name.trim() || profile.name,
        bio: editForm.bio.trim(),
        avatar: editForm.avatar || null,
        college: editForm.college.trim(),
        course_branch: editForm.course_branch.trim(),
        year_semester: editForm.year_semester.trim(),
        state: editForm.state || null,
      });
      await refreshProfile();
      setProfileSaved(true);
      setTimeout(() => {
        setShowEditProfile(false);
        setProfileSaved(false);
      }, 1500);
    } catch {
      setProfileSaved(false);
    } finally {
      setSavingProfile(false);
    }
  };

  if (loading) return <Spinner label="Loading your dashboard…" />;
  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Please sign in</h1>
        <p className="mt-2 text-gray-500">You need an account to view your dashboard.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/login" className="rounded-xl bg-emerald-600 px-5 py-2.5 font-semibold text-white hover:bg-emerald-700">Sign in</Link>
          <Link to="/signup" className="rounded-xl bg-gray-100 px-5 py-2.5 font-semibold text-gray-700 hover:bg-gray-200">Sign up</Link>
        </div>
      </div>
    );
  }

  const soldTxns = transactions.filter((t) => t.previous_owner_id === user.id && t.status === 'completed');
  const receivedTxns = transactions.filter((t) => t.new_owner_id === user.id && t.status === 'completed');
  const pendingTxns = transactions.filter((t) => t.status === 'pending');

  const co2Saved = soldTxns.length * 2;
  const moneyEarned = soldTxns.reduce((s, t) => s + Number(t.price ?? 0), 0);
  const moneySaved = receivedTxns.reduce((s, t) => s + Number(t.price ?? 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Dashboard</h1>
          <p className="text-gray-500">Welcome back, {profile?.name ?? 'Student'}.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={openEditProfile}
            className="flex items-center justify-center gap-2 rounded-xl bg-white border border-gray-200 px-4 py-2.5 font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <Settings size={18} /> Edit Profile
          </button>
          <button
            onClick={() => navigate('/list')}
            className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 font-semibold text-white hover:bg-emerald-700"
          >
            <Plus size={18} /> List a book
          </button>
        </div>
      </div>

      {/* Impact cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { icon: BookOpen, label: 'Books listed', value: listedBooks.length, color: 'bg-emerald-100 text-emerald-600' },
          { icon: ArrowUpRight, label: 'Books sold/donated', value: soldTxns.length, color: 'bg-sky-100 text-sky-600' },
          { icon: ArrowDownLeft, label: 'Books received', value: receivedTxns.length, color: 'bg-amber-100 text-amber-600' },
          { icon: Leaf, label: 'CO₂ saved', value: `${co2Saved} kg`, color: 'bg-teal-100 text-teal-600' },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl bg-white border border-gray-200 p-5 shadow-sm">
            <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${s.color}`}>
              <s.icon size={20} />
            </div>
            <p className="mt-3 text-2xl font-bold text-gray-900">{s.value}</p>
            <p className="text-sm text-gray-500">{s.label}</p>
          </div>
        ))}
      </div>

      {/* AI Book Matching banner */}
      {(notifications.length > 0 || bookRequests.length > 0) && (
        <Link
          to="/requests"
          className="mb-6 flex items-center gap-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-sky-600 p-5 text-white hover:opacity-95 transition-opacity"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20">
            <Sparkles size={24} />
          </div>
          <div className="flex-1">
            <p className="font-bold">AI Book Matching Agent</p>
            <p className="text-sm text-emerald-50">
              {notifications.length > 0
                ? `${notifications.length} match ${notifications.length === 1 ? 'notification' : 'notifications'} found`
                : `${bookRequests.length} active book ${bookRequests.length === 1 ? 'request' : 'requests'}`}
              {' — '}We'll notify you on WhatsApp when a matching book is listed.
            </p>
          </div>
          <Bell size={20} className="shrink-0" />
        </Link>
      )}

      {dataLoading ? (
        <Spinner label="Loading your books…" />
      ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Active listings */}
          <div className="rounded-2xl bg-white border border-gray-200 p-6 shadow-sm">
            <h2 className="font-bold text-gray-900 mb-4">Your active listings</h2>
            {activeBooks.length === 0 ? (
              <p className="text-gray-500 text-sm">You have no active listings. List a book to get started.</p>
            ) : (
              <div className="space-y-3">
                {activeBooks.map((b) => (
                  <Link
                    key={b.id}
                    to={`/book/${b.id}`}
                    className="flex items-center gap-3 rounded-xl border border-gray-100 p-3 hover:border-emerald-200 hover:bg-emerald-50/30 transition-colors"
                  >
                    <img
                      src={b.book_images?.[0]?.image_url || b.images?.[0] || DEFAULT_BOOK_IMAGE}
                      alt={b.title}
                      onError={(e) => { (e.target as HTMLImageElement).src = DEFAULT_BOOK_IMAGE; }}
                      className="h-14 w-14 rounded-lg object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">{b.title}</p>
                      <p className="text-xs text-gray-500">{b.course_code} · {conditionLabels[b.condition]}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">₹{Number(b.price).toLocaleString('en-IN')}</p>
                      <span className={`text-xs ${b.status === 'available' ? 'text-emerald-600' : 'text-gray-400'}`}>
                        {b.status === 'available' ? 'Available' : 'Transferred'}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Pending requests */}
          <div className="rounded-2xl bg-white border border-gray-200 p-6 shadow-sm">
            <h2 className="font-bold text-gray-900 mb-4">Pending requests</h2>
            {pendingTxns.length === 0 ? (
              <p className="text-gray-500 text-sm">No pending requests right now.</p>
            ) : (
              <div className="space-y-3">
                {pendingTxns.map((t) => {
                  const isSeller = t.previous_owner_id === user.id;
                  return (
                    <div key={t.id} className="rounded-xl border border-gray-100 p-3">
                      <div className="flex items-center justify-between">
                        <div className="min-w-0">
                          <p className="font-medium text-gray-900 truncate">{t.book?.title ?? 'Book'}</p>
                          <p className="text-xs text-gray-500">
                            {isSeller
                              ? `Request from ${t.new_owner?.name ?? 'a buyer'}`
                              : `Your request to ${t.previous_owner?.name ?? 'seller'}`}
                          </p>
                        </div>
                        <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-700">
                          {t.transaction_type}
                        </span>
                      </div>
                      <p className="mt-1 flex items-center gap-1 text-xs text-gray-400">
                        <Clock size={12} /> {new Date(t.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Transaction history */}
          <div className="lg:col-span-2 rounded-2xl bg-white border border-gray-200 p-6 shadow-sm">
            <h2 className="font-bold text-gray-900 mb-4">Book activity</h2>
            {transactions.length === 0 ? (
              <p className="text-gray-500 text-sm">No transactions yet. When you sell, donate, or receive a book, it shows up here.</p>
            ) : (
              <div className="space-y-3">
                {transactions.map((t) => {
                  const isSeller = t.previous_owner_id === user.id;
                  const other = isSeller ? t.new_owner : t.previous_owner;
                  return (
                    <div key={t.id} className="flex items-center gap-3 rounded-xl border border-gray-100 p-3">
                      <div className={`flex h-9 w-9 items-center justify-center rounded-full ${isSeller ? 'bg-sky-100 text-sky-600' : 'bg-amber-100 text-amber-600'}`}>
                        {isSeller ? <ArrowUpRight size={18} /> : <ArrowDownLeft size={18} />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 truncate">{t.book?.title ?? 'Book'}</p>
                        <p className="text-xs text-gray-500">
                          {isSeller ? 'Sold/donated to' : 'Received from'} {other?.name ?? 'student'} · {t.transaction_type}
                        </p>
                      </div>
                      <div className="text-right">
                        {t.price != null && Number(t.price) > 0 && (
                          <p className="font-semibold text-gray-900">₹{Number(t.price).toLocaleString('en-IN')}</p>
                        )}
                        {t.status === 'completed' ? (
                          <span className="flex items-center gap-1 text-xs text-emerald-600"><CheckCircle2 size={13} /> Completed</span>
                        ) : t.status === 'cancelled' ? (
                          <span className="flex items-center gap-1 text-xs text-gray-400"><XCircle size={13} /> Cancelled</span>
                        ) : (
                          <span className="text-xs text-amber-600">Pending</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sustainability summary */}
          <div className="lg:col-span-2 rounded-2xl bg-gradient-to-br from-emerald-600 to-sky-600 p-6 text-white">
            <div className="flex items-center gap-2 mb-3">
              <Recycle size={22} />
              <h2 className="text-lg font-bold">Your sustainability impact</h2>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-2xl font-bold">{co2Saved} kg</p>
                <p className="text-sm text-emerald-50">CO₂ saved</p>
              </div>
              <div>
                <p className="text-2xl font-bold">₹{moneyEarned.toLocaleString('en-IN')}</p>
                <p className="text-sm text-emerald-50">Money earned</p>
              </div>
              <div>
                <p className="text-2xl font-bold">₹{moneySaved.toLocaleString('en-IN')}</p>
                <p className="text-sm text-emerald-50">Money saved</p>
              </div>
            </div>
            <p className="mt-4 text-sm text-emerald-50 flex items-center gap-1.5">
              <TrendingUp size={15} /> Every book you pass on keeps ~2 kg of CO₂ out of the atmosphere.
            </p>
          </div>
        </div>
      )}
      {/* Edit Profile Modal */}
      {showEditProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <h2 className="text-lg font-bold text-gray-900">Edit your profile</h2>
              <button
                onClick={() => setShowEditProfile(false)}
                className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-5 space-y-5">
              {/* Avatar picker */}
              <AvatarPicker
                currentAvatar={editForm.avatar || null}
                userId={user.id}
                seed={user.id}
                onAvatarChange={(url) => setEditForm((f) => ({ ...f, avatar: url }))}
              />

              {/* Name */}
              <div>
                <label className="text-sm font-medium text-gray-700">Full name</label>
                <input
                  value={editForm.name}
                  onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Your name"
                  className="mt-1.5 w-full rounded-xl border border-gray-200 px-4 py-2.5 focus:outline-none focus:border-emerald-400"
                />
              </div>

              {/* Bio */}
              <div>
                <label className="text-sm font-medium text-gray-700">Bio</label>
                <textarea
                  value={editForm.bio}
                  onChange={(e) => setEditForm((f) => ({ ...f, bio: e.target.value }))}
                  rows={3}
                  placeholder="Tell other students a bit about yourself"
                  className="mt-1.5 w-full rounded-xl border border-gray-200 px-4 py-2.5 focus:outline-none focus:border-emerald-400 resize-none"
                />
              </div>

              {/* College / course / year (all editable) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">College</label>
                  <input
                    value={editForm.college}
                    onChange={(e) => setEditForm((f) => ({ ...f, college: e.target.value }))}
                    placeholder="e.g. IIT Bombay"
                    className="mt-1.5 w-full rounded-xl border border-gray-200 px-4 py-2.5 focus:outline-none focus:border-emerald-400"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Course / Branch</label>
                  <input
                    value={editForm.course_branch}
                    onChange={(e) => setEditForm((f) => ({ ...f, course_branch: e.target.value }))}
                    placeholder="e.g. Computer Science"
                    className="mt-1.5 w-full rounded-xl border border-gray-200 px-4 py-2.5 focus:outline-none focus:border-emerald-400"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-sm font-medium text-gray-700">Year / Semester</label>
                  <input
                    value={editForm.year_semester}
                    onChange={(e) => setEditForm((f) => ({ ...f, year_semester: e.target.value }))}
                    placeholder="e.g. 3rd Year, Semester 6"
                    className="mt-1.5 w-full rounded-xl border border-gray-200 px-4 py-2.5 focus:outline-none focus:border-emerald-400"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-sm font-medium text-gray-700">State / Region</label>
                  <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-gray-200 px-3 focus-within:border-emerald-400">
                    <MapPin size={18} className="text-gray-400" />
                    <select
                      value={editForm.state}
                      onChange={(e) => setEditForm((f) => ({ ...f, state: e.target.value }))}
                      className="flex-1 bg-transparent py-2.5 focus:outline-none text-gray-900"
                    >
                      <option value="">Select your state</option>
                      {INDIAN_STATES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {profileSaved && (
                <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2.5 text-sm text-emerald-700">
                  <CheckCircle2 size={18} /> Profile saved successfully!
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowEditProfile(false)}
                  className="flex-1 rounded-xl bg-gray-100 px-4 py-2.5 font-semibold text-gray-700 hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveProfile}
                  disabled={savingProfile}
                  className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  {savingProfile ? 'Saving…' : <><Save size={16} /> Save changes</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
