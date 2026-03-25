import { computeShelfStats } from '../utils/bookHelpers';

export default function ShelfStats({ books }) {
  const stats = computeShelfStats(books);

  return (
    <section
      aria-label="Reading progress summary"
      className="mb-6 grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-4"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Total Books</p>
        <p className="mt-1 text-2xl font-bold text-slate-900">{stats.total}</p>
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">To Read</p>
        <p className="mt-1 text-2xl font-bold text-amber-600">{stats.toRead}</p>
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Reading</p>
        <p className="mt-1 text-2xl font-bold text-sky-600">{stats.reading}</p>
      </div>
      <div>
        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-500">
          <span>Completed</span>
          <span>{stats.completionPct}%</span>
        </div>
        <p className="mt-1 text-2xl font-bold text-emerald-600">{stats.completed}</p>
        <progress
          className="mt-1 h-2 w-full"
          max="100"
          value={stats.completionPct}
          aria-label={`Reading completion ${stats.completionPct} percent`}
        />
      </div>
    </section>
  );
}
