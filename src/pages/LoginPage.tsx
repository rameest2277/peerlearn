import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Leaf, Mail, Lock, ArrowRight } from 'lucide-react';
import { useAuth } from '@/lib/auth';

export default function LoginPage() {
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error } = await signIn(email.trim(), password);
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
          <h1 className="mt-3 text-2xl font-bold text-gray-900">Welcome back</h1>
          <p className="text-gray-500">Sign in to continue buying and selling textbooks.</p>
        </div>

        <form onSubmit={handleSubmit} className="rounded-2xl bg-white border border-gray-200 p-6 shadow-sm space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700">Email</label>
            <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-gray-200 px-3 focus-within:border-emerald-400">
              <Mail size={18} className="text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="flex-1 bg-transparent py-2.5 focus:outline-none"
                required
              />
            </div>
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 font-semibold text-white hover:bg-emerald-700 transition-colors disabled:opacity-60"
          >
            {loading ? 'Signing in…' : <>Sign in <ArrowRight size={18} /></>}
          </button>

          <p className="text-center text-sm text-gray-500">
            New to PeerLearn?{' '}
            <Link to="/signup" className="font-semibold text-emerald-600 hover:underline">
              Create an account
            </Link>
          </p>
          <div className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
            Demo login: <strong>diya@peerlearn.demo</strong> / <strong>demo1234</strong>
          </div>
        </form>
      </div>
    </div>
  );
}
