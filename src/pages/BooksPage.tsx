import { Pencil, Plus, Trash2 } from "lucide-react"
import { useMemo, useState } from "react"
import { useSearchParams } from "react-router"
import {
  useBooksQuery,
  useCreateBookMutation,
  useDeleteBookMutation,
  useUpdateBookMutation,
} from "../api/useLibraryQueries"
import { BookFormDialog } from "../components/BookFormDialog"
import { TableToolbar, type SortOption } from "../components/TableToolbar"
import type { BookFormValues } from "../schemas/librarySchemas"
import type { Book } from "../types/library.types"

const SORT_OPTIONS: SortOption[] = [
  { value: "title", label: "Title" },
  { value: "author", label: "Author" },
  { value: "copies", label: "Copies" },
]

export function BooksPage() {
  const { data: books = [], isLoading, isError } = useBooksQuery()
  const createBookMutation = useCreateBookMutation()
  const updateBookMutation = useUpdateBookMutation()
  const deleteBookMutation = useDeleteBookMutation()

  const [searchParams, setSearchParams] = useSearchParams()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingBook, setEditingBook] = useState<Book | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const sort = searchParams.get("sort") ?? "title"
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

  const filteredBooks = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    const filtered = normalized
      ? books.filter(
          (b) =>
            b.title.toLowerCase().includes(normalized) ||
            b.author.toLowerCase().includes(normalized) ||
            b.publisher.toLowerCase().includes(normalized),
        )
      : books

    return [...filtered].sort((a, b) => {
      if (sort === "author") return a.author.localeCompare(b.author)
      if (sort === "copies") return b.copies - a.copies
      return a.title.localeCompare(b.title)
    })
  }, [books, query, sort])

  const handleOpenCreate = () => {
    setActionError(null)
    setEditingBook(null)
    setDialogOpen(true)
  }

  const handleOpenEdit = (book: Book) => {
    setActionError(null)
    setEditingBook(book)
    setDialogOpen(true)
  }

  const handleSave = async (values: BookFormValues) => {
    if (editingBook) {
      await updateBookMutation.mutateAsync({ id: editingBook.id, data: values })
    } else {
      await createBookMutation.mutateAsync(values)
    }
  }

  const handleDelete = async (book: Book) => {
    setActionError(null)
    if (!window.confirm(`Delete "${book.title}"?`)) return
    try {
      await deleteBookMutation.mutateAsync(book.id)
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to delete book")
    }
  }

  if (isLoading) {
    return <p className="py-10 text-center text-sm text-zinc-400">Loading books...</p>
  }

  if (isError) {
    return (
      <div className="rounded-lg border border-red-900/70 bg-red-950/50 px-4 py-3 text-sm text-red-300">
        Failed to load books data.
      </div>
    )
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-wide text-zinc-100 uppercase">
          All Books ({filteredBooks.length})
        </h2>
        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-white"
        >
          <Plus className="h-4 w-4" />
          New book
        </button>
      </div>

      {actionError && (
        <div className="rounded-lg border border-red-900/70 bg-red-950/50 px-4 py-3 text-sm text-red-300">
          {actionError}
        </div>
      )}

      <TableToolbar
        sortValue={sort}
        sortOptions={SORT_OPTIONS}
        onSortChange={(val) => updateParam("sort", val)}
        searchValue={query}
        searchPlaceholder="Search by title, author, publisher..."
        onSearchChange={(val) => updateParam("q", val)}
      />

      <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-900/40">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/80 text-xs tracking-wider text-zinc-400 uppercase">
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Author</th>
              <th className="px-4 py-3">Year</th>
              <th className="px-4 py-3">Publisher</th>
              <th className="px-4 py-3">Pages</th>
              <th className="px-4 py-3">Copies</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/80">
            {filteredBooks.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-zinc-500">
                  No books found matching your filter.
                </td>
              </tr>
            ) : (
              filteredBooks.map((book) => (
                <tr key={book.id} className="transition hover:bg-zinc-900/60">
                  <td className="px-4 py-3 font-mono text-zinc-400">{book.id}</td>
                  <td className="px-4 py-3 font-medium text-zinc-100">{book.title}</td>
                  <td className="px-4 py-3 text-zinc-300">{book.author}</td>
                  <td className="px-4 py-3 text-zinc-400">{book.year}</td>
                  <td className="px-4 py-3 text-zinc-400">{book.publisher}</td>
                  <td className="px-4 py-3 text-zinc-400">{book.pages}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-md border px-2 py-0.5 text-xs font-medium ${
                        book.copies > 0
                          ? "border-emerald-800/60 bg-emerald-950/70 text-emerald-300"
                          : "border-red-800/60 bg-red-950/70 text-red-300"
                      }`}
                    >
                      {book.copies}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(book)}
                        aria-label={`Edit ${book.title}`}
                        className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(book)}
                        aria-label={`Delete ${book.title}`}
                        className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-red-950/60 hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <BookFormDialog
        open={dialogOpen}
        editingBook={editingBook}
        isPending={createBookMutation.isPending || updateBookMutation.isPending}
        onClose={() => setDialogOpen(false)}
        onSubmitBook={handleSave}
      />
    </section>
  )
}
