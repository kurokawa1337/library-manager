import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect } from "react"
import { useForm } from "react-hook-form"
import {
  bookSchema,
  type BookFormInput,
  type BookFormValues,
} from "../schemas/librarySchemas"
import type { Book } from "../types/library.types"
import { Modal } from "./Modal"

interface BookFormDialogProps {
  open: boolean
  editingBook: Book | null
  isPending: boolean
  onClose: () => void
  onSubmitBook: (values: BookFormValues) => Promise<void>
}

export function BookFormDialog({
  open,
  editingBook,
  isPending,
  onClose,
  onSubmitBook,
}: BookFormDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BookFormInput, unknown, BookFormValues>({
    resolver: zodResolver(bookSchema),
    defaultValues: {
      title: "",
      author: "",
      year: new Date().getFullYear(),
      publisher: "",
      pages: 100,
      copies: 1,
    },
  })

  useEffect(() => {
    if (!open) return
    if (editingBook) {
      reset({
        title: editingBook.title,
        author: editingBook.author,
        year: editingBook.year,
        publisher: editingBook.publisher,
        pages: editingBook.pages,
        copies: editingBook.copies,
      })
    } else {
      reset({
        title: "",
        author: "",
        year: new Date().getFullYear(),
        publisher: "",
        pages: 100,
        copies: 1,
      })
    }
  }, [open, editingBook, reset])

  const onValid = async (values: BookFormValues) => {
    await onSubmitBook(values)
    onClose()
  }

  return (
    <Modal
      open={open}
      title={editingBook ? "Edit Book" : "New Book"}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit(onValid)} className="space-y-4" noValidate>
        <div>
          <label className="mb-1 block text-sm font-medium text-zinc-300">Title</label>
          <input
            type="text"
            {...register("title")}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-zinc-400"
          />
          {errors.title && (
            <p className="mt-1 text-xs text-red-400">{errors.title.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-zinc-300">Author</label>
          <input
            type="text"
            {...register("author")}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-zinc-400"
          />
          {errors.author && (
            <p className="mt-1 text-xs text-red-400">{errors.author.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-zinc-300">Publisher</label>
          <input
            type="text"
            {...register("publisher")}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-zinc-400"
          />
          {errors.publisher && (
            <p className="mt-1 text-xs text-red-400">{errors.publisher.message}</p>
          )}
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-300">Year</label>
            <input
              type="number"
              {...register("year")}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-zinc-400"
            />
            {errors.year && (
              <p className="mt-1 text-xs text-red-400">{errors.year.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-300">Pages</label>
            <input
              type="number"
              {...register("pages")}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-zinc-400"
            />
            {errors.pages && (
              <p className="mt-1 text-xs text-red-400">{errors.pages.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-300">Copies</label>
            <input
              type="number"
              {...register("copies")}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-zinc-400"
            />
            {errors.copies && (
              <p className="mt-1 text-xs text-red-400">{errors.copies.message}</p>
            )}
          </div>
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
            disabled={isSubmitting || isPending}
            className="rounded-lg bg-zinc-100 px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-white disabled:opacity-50"
          >
            {isSubmitting || isPending ? "Saving..." : "Save"}
          </button>
        </div>
      </form>
    </Modal>
  )
}
