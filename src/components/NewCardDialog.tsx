import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect, useMemo } from "react"
import { useForm } from "react-hook-form"
import { newCardSchema, type NewCardFormValues } from "../schemas/librarySchemas"
import type { Book, Visitor } from "../types/library.types"
import { Modal } from "./Modal"

interface NewCardDialogProps {
  open: boolean
  visitors: Visitor[]
  books: Book[]
  isPending: boolean
  onClose: () => void
  onCreateCard: (values: NewCardFormValues) => Promise<void>
}

export function NewCardDialog({
  open,
  visitors,
  books,
  isPending,
  onClose,
  onCreateCard,
}: NewCardDialogProps) {
  const availableBooks = useMemo(
    () => books.filter((book) => book.copies > 0),
    [books],
  )

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<NewCardFormValues>({
    resolver: zodResolver(newCardSchema),
    defaultValues: {
      visitorId: "",
      bookId: "",
    },
  })

  useEffect(() => {
    if (open) {
      reset({ visitorId: "", bookId: "" })
    }
  }, [open, reset])

  const onValid = async (values: NewCardFormValues) => {
    try {
      await onCreateCard(values)
      onClose()
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to issue book"
      setError("bookId", { message })
    }
  }

  return (
    <Modal open={open} title="New Card" onClose={onClose}>
      <form onSubmit={handleSubmit(onValid)} className="space-y-4" noValidate>
        <div>
          <label className="mb-1 block text-sm font-medium text-zinc-300">Visitor</label>
          <select
            {...register("visitorId")}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-zinc-400"
          >
            <option value="">-- Choose visitor --</option>
            {visitors.map((visitor) => (
              <option key={visitor.id} value={visitor.id}>
                {visitor.fullName} ({visitor.phone})
              </option>
            ))}
          </select>
          {errors.visitorId && (
            <p className="mt-1 text-xs text-red-400">{errors.visitorId.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-zinc-300">
            Book (available in stock)
          </label>
          <select
            {...register("bookId")}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-zinc-400"
          >
            <option value="">-- Choose book --</option>
            {availableBooks.map((book) => (
              <option key={book.id} value={book.id}>
                {book.title} — {book.author} ({book.copies} left)
              </option>
            ))}
          </select>
          {errors.bookId && (
            <p className="mt-1 text-xs text-red-400">{errors.bookId.message}</p>
          )}
          {availableBooks.length === 0 && (
            <p className="mt-1 text-xs text-amber-400">
              No books with available copies in stock.
            </p>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-zinc-700 px-4 py-2 text-sm font-medium text-zinc-300 transition hover:bg-zinc-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting || isPending || availableBooks.length === 0}
            className="rounded-lg bg-zinc-100 px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-white disabled:opacity-50"
          >
            {isSubmitting || isPending ? "Saving..." : "Save"}
          </button>
        </div>
      </form>
    </Modal>
  )
}
