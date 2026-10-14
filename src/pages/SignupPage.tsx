import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Leaf, Mail, Lock, User, GraduationCap, BookOpen, Calendar, ArrowRight, Phone, MapPin } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { INDIAN_STATES } from '@/lib/states';

export default function SignupPage() {
  const navigate = useNavigate();
  const { signUp } = useAuth();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    college: '',
    course_branch: '',
    year_semester: '',
    state: '',
    whatsapp_number: '',
    whatsapp_consent: false,
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const update = (key: keyof typeof form, value: string | boolean) =>
    setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error } = await signUp({
      email: form.email.trim(),
      password: form.password,
      name: form.name.trim(),
      college: form.college.trim(),
      course_branch: form.course_branch.trim(),
      year_semester: form.year_semester.trim(),
      state: form.state,
      whatsapp_number: form.whatsapp_number.trim(),
      whatsapp_consent: form.whatsapp_consent,
    });
    setLoading(false);
    if (error) {
      setError(error);
      return;
    }
    navigate('/dashboard');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-10 bg-gradient-to-br from-emerald-50 via-white to-sky-50">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-sky-500 shadow-md">
            <Leaf className="text-white" size={26} />
          </div>
          <h1 className="mt-3 text-2xl font-bold text-gray-900">Join PeerLearn</h1>
          <p className="text-gray-500">Create your account to start trading textbooks.</p>
        </div>

        <form onSubmit={handleSubmit} className="rounded-2xl bg-white border border-gray-200 p-6 shadow-sm space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700">Full name</label>
            <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-gray-200 px-3 focus-within:border-emerald-400">
              <User size={18} className="text-gray-400" />
              <input
                value={form.name}
                onChange={(e) => update('name', e.target.value)}
                placeholder="Your name"
                className="flex-1 bg-transparent py-2.5 focus:outline-none"
                required
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Email</label>
            <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-gray-200 px-3 focus-within:border-emerald-400">
              <Mail size={18} className="text-gray-400" />
              <input
                type="email"
                value={form.email}
                onChange={(e) => update('email', e.target.value)}
                placeholder="you@college.edu"
                className="flex-1 bg-transparent py-2.5 focus:outline-none"
                required
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Password</label>
            <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-gray-200 px-3 focus-within:border-emerald-400">
              <Lock size={18} className="text-gray-400" />
              <input
                type="password"
                value={form.password}
                onChange={(e) => update('password', e.target.value)}
                placeholder="At least 6 characters"
                className="flex-1 bg-transparent py-2.5 focus:outline-none"
                minLength={6}
                required
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">College</label>
            <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-gray-200 px-3 focus-within:border-emerald-400">
              <GraduationCap size={18} className="text-gray-400" />
              <input
                value={form.college}
                onChange={(e) => update('college', e.target.value)}
                placeholder="e.g. IIT Bombay"
                className="flex-1 bg-transparent py-2.5 focus:outline-none"
                required
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">State / Region</label>
            <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-gray-200 px-3 focus-within:border-emerald-400">
              <MapPin size={18} className="text-gray-400" />
              <select
                value={form.state}
                onChange={(e) => update('state', e.target.value)}
                className="flex-1 bg-transparent py-2.5 focus:outline-none text-gray-900"
                required
              >
                <option value="" disabled>Select your state</option>
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-gray-700">Course / Branch</label>
              <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-gray-200 px-3 focus-within:border-emerald-400">
                <BookOpen size={18} className="text-gray-400" />
                <input
                  value={form.course_branch}
                  onChange={(e) => update('course_branch', e.target.value)}
                  placeholder="e.g. CS"
                  className="flex-1 bg-transparent py-2.5 focus:outline-none"
                  required
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Year / Semester</label>
              <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-gray-200 px-3 focus-within:border-emerald-400">
                <Calendar size={18} className="text-gray-400" />
                <input
                  value={form.year_semester}
                  onChange={(e) => update('year_semester', e.target.value)}
                  placeholder="e.g. 3rd Year"
                  className="flex-1 bg-transparent py-2.5 focus:outline-none"
                  required
                />
              </div>
            </div>
          </div>

          {/* WhatsApp notification opt-in */}
          <div className="rounded-xl bg-emerald-50/50 border border-emerald-100 p-4 space-y-3">
            <div>
              <label className="text-sm font-medium text-gray-700">WhatsApp number (optional)</label>
              <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-gray-200 px-3 focus-within:border-emerald-400 bg-white">
                <Phone size={18} className="text-gray-400" />
                <input
                  value={form.whatsapp_number}
                  onChange={(e) => update('whatsapp_number', e.target.value)}
                  placeholder="+91 98765 43210"
                  className="flex-1 bg-transparent py-2.5 focus:outline-none"
                />
              </div>
            </div>
            <label className="flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.whatsapp_consent}
                onChange={(e) => update('whatsapp_consent', e.target.checked)}
                className="mt-0.5 accent-emerald-600"
              />
              <span className="text-sm text-gray-600">
                I consent to receive PeerLearn book-match notifications on WhatsApp when a book I need becomes available.
              </span>
            </label>
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 font-semibold text-white hover:bg-emerald-700 transition-colors disabled:opacity-60"
          >
            {loading ? 'Creating account…' : <>Create account <ArrowRight size={18} /></>}
          </button>

          <p className="text-center text-sm text-gray-500">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-emerald-600 hover:underline">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
