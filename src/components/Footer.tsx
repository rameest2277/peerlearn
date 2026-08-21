import { Leaf } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-gray-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-sky-500">
              <Leaf className="text-white" size={18} />
            </div>
            <span className="text-lg font-bold text-gray-900">
              Peer<span className="text-emerald-600">Learn</span>
            </span>
          </div>
          <p className="text-sm text-gray-500 text-center md:text-right">
            Reusing textbooks, reducing waste. A student-first marketplace.
          </p>
          <nav className="flex gap-4 text-sm text-gray-500">
            <Link to="/search" className="hover:text-emerald-600">Search</Link>
            <Link to="/list" className="hover:text-emerald-600">List a Book</Link>
            <Link to="/impact" className="hover:text-emerald-600">Impact</Link>
          </nav>
        </div>
        <p className="mt-6 text-center text-xs text-gray-400">
          © 2026 PeerLearn. Built by students, for students.
        </p>
      </div>
    </footer>
  );
}
