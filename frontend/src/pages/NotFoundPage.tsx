import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center px-6 text-center">
      <p className="text-xs uppercase tracking-[0.28em] text-[#c8a27a]">404</p>
      <h1 className="mt-3 text-2xl font-semibold text-[#efe7d8]">Path not found</h1>
      <p className="mt-2 text-sm text-stone-400">
        The requested route does not exist in this Phase 0 build.
      </p>
      <Link
        to="/foundation"
        className="mt-6 rounded border border-[#c8a27a]/50 px-5 py-2 text-sm text-[#efe7d8] transition hover:border-[#c8a27a]"
      >
        Return to Foundation Status
      </Link>
    </main>
  );
}
