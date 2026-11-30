import { BookMarked, Users } from "lucide-react"
import { useMemo } from "react"
import { useBooksQuery, useCardsQuery, useVisitorsQuery } from "../api/useLibraryQueries"

export function StatisticsPage() {
  const { data: books = [], isLoading: booksLoading } = useBooksQuery()
  const { data: visitors = [], isLoading: visitorsLoading } = useVisitorsQuery()
  const { data: cards = [], isLoading: cardsLoading } = useCardsQuery()

  const topBooks = useMemo(() => {
    const counts = new Map<string, number>()
    for (const card of cards) {
      counts.set(card.bookId, (counts.get(card.bookId) ?? 0) + 1)
    }

    return Array.from(counts.entries())
      .map(([bookId, totalLoans]) => ({
        book: books.find((b) => b.id === bookId),
        bookId,
        totalLoans,
      }))
      .filter((item) => item.book !== undefined)
      .sort((a, b) => b.totalLoans - a.totalLoans)
      .slice(0, 5)
  }, [books, cards])

  const topVisitors = useMemo(() => {
    const counts = new Map<string, number>()
    for (const card of cards) {
      counts.set(card.visitorId, (counts.get(card.visitorId) ?? 0) + 1)
    }

    return Array.from(counts.entries())
      .map(([visitorId, totalLoans]) => ({
        visitor: visitors.find((v) => v.id === visitorId),
        visitorId,
        totalLoans,
      }))
      .filter((item) => item.visitor !== undefined)
      .sort((a, b) => b.totalLoans - a.totalLoans)
      .slice(0, 5)
  }, [visitors, cards])

  if (booksLoading || visitorsLoading || cardsLoading) {
    return <p className="py-10 text-center text-sm text-zinc-400">Calculating statistics...</p>
  }

  return (
    <section className="space-y-6">
      <h2 className="text-lg font-semibold tracking-wide text-zinc-100 uppercase">
        Library Statistics
      </h2>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
          <div className="mb-4 flex items-center gap-2.5 border-b border-zinc-800 pb-3">
            <BookMarked className="h-5 w-5 text-zinc-300" />
            <h3 className="text-base font-semibold text-zinc-100">
              Top 5 Most Popular Books
            </h3>
          </div>

          {topBooks.length === 0 ? (
            <p className="text-sm text-zinc-500">No loan history available yet.</p>
          ) : (
            <ol className="space-y-3">
              {topBooks.map((item, idx) => (
                <li
                  key={item.bookId}
                  className="flex items-center justify-between rounded-lg border border-zinc-800/80 bg-zinc-950/60 px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-800 font-mono text-xs font-bold text-zinc-200">
                      {idx + 1}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-zinc-100">{item.book?.title}</p>
                      <p className="text-xs text-zinc-400">{item.book?.author}</p>
                    </div>
                  </div>
                  <span className="rounded-md bg-zinc-800 px-2.5 py-1 font-mono text-xs font-semibold text-zinc-200">
                    {item.totalLoans} {item.totalLoans === 1 ? "loan" : "loans"}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
          <div className="mb-4 flex items-center gap-2.5 border-b border-zinc-800 pb-3">
            <Users className="h-5 w-5 text-zinc-300" />
            <h3 className="text-base font-semibold text-zinc-100">
              Top 5 Most Active Visitors
            </h3>
          </div>

          {topVisitors.length === 0 ? (
            <p className="text-sm text-zinc-500">No visitor activity available yet.</p>
          ) : (
            <ol className="space-y-3">
              {topVisitors.map((item, idx) => (
                <li
                  key={item.visitorId}
                  className="flex items-center justify-between rounded-lg border border-zinc-800/80 bg-zinc-950/60 px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-800 font-mono text-xs font-bold text-zinc-200">
                      {idx + 1}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-zinc-100">
                        {item.visitor?.fullName}
                      </p>
                      <p className="font-mono text-xs text-zinc-400">{item.visitor?.phone}</p>
                    </div>
                  </div>
                  <span className="rounded-md bg-zinc-800 px-2.5 py-1 font-mono text-xs font-semibold text-zinc-200">
                    {item.totalLoans} {item.totalLoans === 1 ? "book" : "books"}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </section>
  )
}
