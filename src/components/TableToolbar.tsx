import { Search } from "lucide-react"

export interface SortOption {
  value: string
  label: string
}

interface TableToolbarProps {
  sortValue: string
  sortOptions: SortOption[]
  onSortChange: (value: string) => void
  searchValue: string
  searchPlaceholder: string
  onSearchChange: (value: string) => void
}

export function TableToolbar({
  sortValue,
  sortOptions,
  onSortChange,
  searchValue,
  searchPlaceholder,
  onSearchChange,
}: TableToolbarProps) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-2.5">
        <label htmlFor="sort-select" className="text-sm font-medium text-zinc-400">
          Sort by:
        </label>
        <select
          id="sort-select"
          value={sortValue}
          onChange={(e) => onSortChange(e.target.value)}
          className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none transition focus:border-zinc-400"
        >
          {sortOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="relative w-full sm:w-80">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-500" />
        <input
          type="text"
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          className="w-full rounded-lg border border-zinc-700 bg-zinc-950 py-2 pr-3 pl-9 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition focus:border-zinc-400"
        />
      </div>
    </div>
  )
}
