import { Pencil, Plus } from "lucide-react"
import { useMemo, useState } from "react"
import { useSearchParams } from "react-router"
import {
  useCreateVisitorMutation,
  useUpdateVisitorMutation,
  useVisitorsQuery,
} from "../api/useLibraryQueries"
import { TableToolbar, type SortOption } from "../components/TableToolbar"
import { VisitorFormDialog } from "../components/VisitorFormDialog"
import type { VisitorFormValues } from "../schemas/librarySchemas"
import type { Visitor } from "../types/library.types"

const SORT_OPTIONS: SortOption[] = [
  { value: "id", label: "ID" },
  { value: "fullName", label: "Name" },
]

export function VisitorsPage() {
  const { data: visitors = [], isLoading, isError } = useVisitorsQuery()
  const createVisitorMutation = useCreateVisitorMutation()
  const updateVisitorMutation = useUpdateVisitorMutation()

  const [searchParams, setSearchParams] = useSearchParams()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingVisitor, setEditingVisitor] = useState<Visitor | null>(null)

  const sort = searchParams.get("sort") ?? "id"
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

  const filteredVisitors = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    const filtered = normalized
      ? visitors.filter(
          (v) =>
            v.fullName.toLowerCase().includes(normalized) ||
            v.phone.toLowerCase().includes(normalized),
        )
      : visitors

    return [...filtered].sort((a, b) => {
      if (sort === "fullName") return a.fullName.localeCompare(b.fullName)
      return Number(a.id) - Number(b.id)
    })
  }, [visitors, query, sort])

  const handleOpenCreate = () => {
    setEditingVisitor(null)
    setDialogOpen(true)
  }

  const handleOpenEdit = (visitor: Visitor) => {
    setEditingVisitor(visitor)
    setDialogOpen(true)
  }

  const handleSave = async (values: VisitorFormValues) => {
    if (editingVisitor) {
      await updateVisitorMutation.mutateAsync({ id: editingVisitor.id, data: values })
    } else {
      await createVisitorMutation.mutateAsync(values)
    }
  }

  if (isLoading) {
    return <p className="py-10 text-center text-sm text-zinc-400">Loading visitors...</p>
  }

  if (isError) {
    return (
      <div className="rounded-lg border border-red-900/70 bg-red-950/50 px-4 py-3 text-sm text-red-300">
        Failed to load visitors data.
      </div>
    )
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-wide text-zinc-100 uppercase">
          All Visitors ({filteredVisitors.length})
        </h2>
        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-white"
        >
          <Plus className="h-4 w-4" />
          New visitor
        </button>
      </div>

      <TableToolbar
        sortValue={sort}
        sortOptions={SORT_OPTIONS}
        onSortChange={(val) => updateParam("sort", val)}
        searchValue={query}
        searchPlaceholder="Search by name or phone..."
        onSearchChange={(val) => updateParam("q", val)}
      />

      <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-900/40">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/80 text-xs tracking-wider text-zinc-400 uppercase">
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3 text-right">Edit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/80">
            {filteredVisitors.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-zinc-500">
                  No visitors found matching your filter.
                </td>
              </tr>
            ) : (
              filteredVisitors.map((visitor) => (
                <tr key={visitor.id} className="transition hover:bg-zinc-900/60">
                  <td className="px-4 py-3 font-mono text-zinc-400">{visitor.id}</td>
                  <td className="px-4 py-3 font-medium text-zinc-100">{visitor.fullName}</td>
                  <td className="px-4 py-3 font-mono text-zinc-300">{visitor.phone}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(visitor)}
                      aria-label={`Edit ${visitor.fullName}`}
                      className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <VisitorFormDialog
        open={dialogOpen}
        editingVisitor={editingVisitor}
        isPending={createVisitorMutation.isPending || updateVisitorMutation.isPending}
        onClose={() => setDialogOpen(false)}
        onSubmitVisitor={handleSave}
      />
    </section>
  )
}
