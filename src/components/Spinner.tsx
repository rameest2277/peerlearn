import { Leaf } from 'lucide-react';

export default function Spinner({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-gray-500">
      <div className="relative h-10 w-10">
        <div className="absolute inset-0 rounded-full border-4 border-gray-200" />
        <div className="absolute inset-0 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin" />
      </div>
      <p className="mt-3 flex items-center gap-1.5 text-sm">
        <Leaf size={14} className="text-emerald-500" /> {label}
      </p>
    </div>
  );
}
