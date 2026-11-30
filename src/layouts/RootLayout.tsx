import { BookOpen } from "lucide-react"
import { NavLink, Outlet } from "react-router"

const NAV_ITEMS = [
  { to: "/books", label: "Books" },
  { to: "/visitors", label: "Visitors" },
  { to: "/cards", label: "Cards" },
  { to: "/statistics", label: "Statistics" },
] as const

export function RootLayout() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800 bg-zinc-900/90 backdrop-blur-xs">
        <div className="mx-auto max-w-6xl px-4 pt-5">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-700 bg-zinc-950">
              <BookOpen className="h-5 w-5 text-zinc-100" />
            </div>
            <h1 className="text-xl font-bold tracking-wider text-zinc-100 uppercase">
              Library Manager
            </h1>
          </div>

          <nav className="flex gap-1 overflow-x-auto">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `border-b-2 px-4 py-2.5 text-sm font-medium whitespace-nowrap transition ${
                    isActive
                      ? "border-zinc-100 bg-zinc-800/70 text-white"
                      : "border-transparent text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-200"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
