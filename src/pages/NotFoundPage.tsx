import { Link } from "react-router"

export function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-900/40 px-6 py-16 text-center">
      <p className="font-mono text-5xl font-bold text-zinc-200">404</p>
      <h2 className="mt-3 text-xl font-semibold text-zinc-100">Page not found</h2>
      <p className="mt-1 text-sm text-zinc-400">
        The requested route does not exist in Library Manager.
      </p>
      <Link
        to="/books"
        className="mt-6 rounded-lg bg-zinc-100 px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-white"
      >
        Back to Books
      </Link>
    </div>
  )
}
