import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { visitorSchema, type VisitorFormValues } from "../schemas/librarySchemas"
import type { Visitor } from "../types/library.types"
import { Modal } from "./Modal"

interface VisitorFormDialogProps {
  open: boolean
  editingVisitor: Visitor | null
  isPending: boolean
  onClose: () => void
  onSubmitVisitor: (values: VisitorFormValues) => Promise<void>
}

export function VisitorFormDialog({
  open,
  editingVisitor,
  isPending,
  onClose,
  onSubmitVisitor,
}: VisitorFormDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<VisitorFormValues>({
    resolver: zodResolver(visitorSchema),
    defaultValues: {
      fullName: "",
      phone: "",
    },
  })

  useEffect(() => {
    if (!open) return
    if (editingVisitor) {
      reset({
        fullName: editingVisitor.fullName,
        phone: editingVisitor.phone,
      })
    } else {
      reset({
        fullName: "",
        phone: "",
      })
    }
  }, [open, editingVisitor, reset])

  const onValid = async (values: VisitorFormValues) => {
    await onSubmitVisitor(values)
    onClose()
  }

  return (
    <Modal
      open={open}
      title={editingVisitor ? "Edit Visitor" : "New Visitor"}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit(onValid)} className="space-y-4" noValidate>
        <div>
          <label className="mb-1 block text-sm font-medium text-zinc-300">Full name</label>
          <input
            type="text"
            placeholder="Colette Kelley"
            {...register("fullName")}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-zinc-400"
          />
          {errors.fullName && (
            <p className="mt-1 text-xs text-red-400">{errors.fullName.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-zinc-300">Phone number</label>
          <input
            type="text"
            placeholder="012 435 45 67"
            {...register("phone")}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-zinc-400"
          />
          {errors.phone && (
            <p className="mt-1 text-xs text-red-400">{errors.phone.message}</p>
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
