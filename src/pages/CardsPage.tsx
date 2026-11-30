import { Plus, Undo2 } from "lucide-react"
import { useMemo, useState } from "react"
import { useSearchParams } from "react-router"
import {
  useBooksQuery,
  useBorrowBookMutation,
  useCardsQuery,
  useReturnBookMutation,
  useVisitorsQuery,
} from "../api/useLibraryQueries"
import { NewCardDialog } from "../components/NewCardDialog"
import { TableToolbar, type SortOption } from "../components/TableToolbar"
import type { NewCardFormValues } from "../schemas/librarySchemas"

const SORT_OPTIONS: SortOption[] = [
  { value: "returnDate", label: "Return date" },
  { value: "borrowDate", label: "Borrow date" },
  { value: "visitor", label: "Visitor" },
  { value: "book", label: "Book" },
]

export function CardsPage() {
  const { data: books = [], isLoading: booksLoading } = useBooksQuery()
  const { data: visitors = [], isLoading: visitorsLoading } = useVisitorsQuery()
  const { data: cards = [], isLoading: cardsLoading, isError } = useCardsQuery()

  const borrowBookMutation = useBorrowBookMutation()
  const returnBookMutation = useReturnBookMutation()

  const [searchParams, setSearchParams] = useSearchParams()
  const [dialogOpen, setDialogOpen] = useState(false)

  const sort = searchParams.get("sort") ?? "returnDate"
  const query = searchParams.get("q") ?? ""

  const updateParam = (key: "sort" | "q", value: string) => {
    const next = new URLSearchParams(searchParams)
    if (value) {
      next.set(key, value)
    } else {
      next.delete(key)
    }
    setSearchParams(next, { replace: true })
  }

  const booksMap = useMemo(() => new Map(books.map((b) => [b.id, b])), [books])
  const visitorsMap = useMemo(() => new Map(visitors.map((v) => [v.id, v])), [visitors])

  const enrichedCards = useMemo(() => {
    const normalized = query.trim().toLowerCase()

    const mapped = cards.map((card) => ({
      ...card,
      visitorName: visitorsMap.get(card.visitorId)?.fullName ?? `Unknown (#${card.visitorId})`,
      bookTitle: booksMap.get(card.bookId)?.title ?? `Unknown (#${card.bookId})`,
    }))

    const filtered = normalized
      ? mapped.filter(
          (item) =>
            item.visitorName.toLowerCase().includes(normalized) ||
            item.bookTitle.toLowerCase().includes(normalized) ||
            item.borrowDate.includes(normalized) ||
            (item.returnDate ?? "").includes(normalized),
        )
      : mapped

    return [...filtered].sort((a, b) => {
      if (sort === "visitor") return a.visitorName.localeCompare(b.visitorName)
      if (sort === "book") return a.bookTitle.localeCompare(b.bookTitle)
      if (sort === "borrowDate") return b.borrowDate.localeCompare(a.borrowDate)
      if (a.returnDate === null && b.returnDate !== null) return -1
      if (a.returnDate !== null && b.returnDate === null) return 1
      return (b.returnDate ?? "").localeCompare(a.returnDate ?? "")
    })
  }, [cards, booksMap, visitorsMap, query, sort])

  const handleCreateCard = async (values: NewCardFormValues) => {
    await borrowBookMutation.mutateAsync(values)
  }

  if (booksLoading || visitorsLoading || cardsLoading) {
    return <p className="py-10 text-center text-sm text-zinc-400">Loading cards...</p>
  }

  if (isError) {
    return (
      <div className="rounded-lg border border-red-900/70 bg-red-950/50 px-4 py-3 text-sm text-red-300">
        Failed to load loan cards data.
      </div>
    )
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-wide text-zinc-100 uppercase">
          All Cards ({enrichedCards.length})
        </h2>
        <button
          type="button"
          onClick={() => setDialogOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-white"
        >
          <Plus className="h-4 w-4" />
          New card
        </button>
      </div>

      <TableToolbar
        sortValue={sort}
        sortOptions={SORT_OPTIONS}
        onSortChange={(val) => updateParam("sort", val)}
        searchValue={query}
        searchPlaceholder="Search by visitor, book or date..."
        onSearchChange={(val) => updateParam("q", val)}
      />

      <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-900/40">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/80 text-xs tracking-wider text-zinc-400 uppercase">
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Visitor</th>
              <th className="px-4 py-3">Book</th>
              <th className="px-4 py-3">Borrow Date</th>
              <th className="px-4 py-3">Return Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/80">
            {enrichedCards.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-zinc-500">
                  No loan cards found matching your filter.
                </td>
              </tr>
            ) : (
              enrichedCards.map((card) => (
                <tr key={card.id} className="transition hover:bg-zinc-900/60">
                  <td className="px-4 py-3 font-mono text-zinc-400">{card.id}</td>
                  <td className="px-4 py-3 font-medium text-zinc-100">{card.visitorName}</td>
                  <td className="px-4 py-3 text-zinc-200">{card.bookTitle}</td>
                  <td className="px-4 py-3 font-mono text-zinc-400">{card.borrowDate}</td>
                  <td className="px-4 py-3 font-mono">
                    {card.returnDate ? (
                      <span className="text-zinc-300">{card.returnDate}</span>
                    ) : (
                      <button
                        type="button"
                        disabled={returnBookMutation.isPending}
                        onClick={() => returnBookMutation.mutate(card.id)}
                        title="Return book"
                        aria-label={`Return ${card.bookTitle}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800/80 px-2.5 py-1 text-xs font-medium text-zinc-100 transition hover:border-zinc-500 hover:bg-zinc-700 disabled:opacity-50"
                      >
                        <Undo2 className="h-3.5 w-3.5" />
                        Return
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <NewCardDialog
        open={dialogOpen}
        visitors={visitors}
        books={books}
        isPending={borrowBookMutation.isPending}
        onClose={() => setDialogOpen(false)}
        onCreateCard={handleCreateCard}
      />
    </section>
  )
}
