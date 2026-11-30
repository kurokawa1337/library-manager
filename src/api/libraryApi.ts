import axios from "axios"
import type { BookFormValues, NewCardFormValues, VisitorFormValues } from "../schemas/librarySchemas"
import type { Book, LoanCard, Visitor } from "../types/library.types"
import { INITIAL_BOOKS, INITIAL_CARDS, INITIAL_VISITORS } from "./seedData"

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001"

const STORAGE_KEYS = {
  books: "library_books_v1",
  visitors: "library_visitors_v1",
  cards: "library_cards_v1",
} as const

export const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 1500,
})

function readLocal<T>(key: string, fallback: T[]): T[] {
  const raw = localStorage.getItem(key)
  if (!raw) {
    localStorage.setItem(key, JSON.stringify(fallback))
    return fallback
  }
  try {
    return JSON.parse(raw) as T[]
  } catch {
    localStorage.setItem(key, JSON.stringify(fallback))
    return fallback
  }
}

function writeLocal<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data))
}

function nextId(items: { id: string }[]): string {
  const max = items.reduce((acc, item) => {
    const num = Number(item.id)
    return Number.isFinite(num) && num > acc ? num : acc
  }, 0)
  return String(max + 1)
}

export function formatToday(): string {
  const now = new Date()
  const d = String(now.getDate()).padStart(2, "0")
  const m = String(now.getMonth() + 1).padStart(2, "0")
  const y = now.getFullYear()
  return `${d}.${m}.${y}`
}

async function withFallback<T>(request: () => Promise<T>, fallback: () => T): Promise<T> {
  try {
    return await request()
  } catch (err) {
    if (axios.isAxiosError(err) && !err.response) {
      return fallback()
    }
    throw err
  }
}

export const libraryApi = {
  getBooks: () =>
    withFallback(
      async () => {
        const { data } = await apiClient.get<Book[]>("/books")
        return data
      },
      () => readLocal<Book>(STORAGE_KEYS.books, INITIAL_BOOKS),
    ),

  createBook: (payload: BookFormValues) =>
    withFallback(
      async () => {
        const current = await libraryApi.getBooks()
        const newBook: Book = { id: nextId(current), ...payload }
        const { data } = await apiClient.post<Book>("/books", newBook)
        return data
      },
      () => {
        const books = readLocal<Book>(STORAGE_KEYS.books, INITIAL_BOOKS)
        const newBook: Book = { id: nextId(books), ...payload }
        writeLocal(STORAGE_KEYS.books, [...books, newBook])
        return newBook
      },
    ),

  updateBook: (id: string, payload: BookFormValues) =>
    withFallback(
      async () => {
        const { data } = await apiClient.patch<Book>(`/books/${id}`, payload)
        return data
      },
      () => {
        const books = readLocal<Book>(STORAGE_KEYS.books, INITIAL_BOOKS)
        const updated = books.map((b) => (b.id === id ? { ...b, ...payload } : b))
        writeLocal(STORAGE_KEYS.books, updated)
        return updated.find((b) => b.id === id)!
      },
    ),

  deleteBook: async (id: string): Promise<void> => {
    const cards = await libraryApi.getCards()
    const isBorrowed = cards.some((c) => c.bookId === id && c.returnDate === null)
    if (isBorrowed) {
      throw new Error("Cannot delete a book that is currently borrowed.")
    }

    await withFallback(
      async () => {
        await apiClient.delete(`/books/${id}`)
      },
      () => {
        const books = readLocal<Book>(STORAGE_KEYS.books, INITIAL_BOOKS)
        writeLocal(
          STORAGE_KEYS.books,
          books.filter((b) => b.id !== id),
        )
      },
    )
  },

  getVisitors: () =>
    withFallback(
      async () => {
        const { data } = await apiClient.get<Visitor[]>("/visitors")
        return data
      },
      () => readLocal<Visitor>(STORAGE_KEYS.visitors, INITIAL_VISITORS),
    ),

  createVisitor: (payload: VisitorFormValues) =>
    withFallback(
      async () => {
        const current = await libraryApi.getVisitors()
        const newVisitor: Visitor = { id: nextId(current), ...payload }
        const { data } = await apiClient.post<Visitor>("/visitors", newVisitor)
        return data
      },
      () => {
        const visitors = readLocal<Visitor>(STORAGE_KEYS.visitors, INITIAL_VISITORS)
        const newVisitor: Visitor = { id: nextId(visitors), ...payload }
        writeLocal(STORAGE_KEYS.visitors, [...visitors, newVisitor])
        return newVisitor
      },
    ),

  updateVisitor: (id: string, payload: VisitorFormValues) =>
    withFallback(
      async () => {
        const { data } = await apiClient.patch<Visitor>(`/visitors/${id}`, payload)
        return data
      },
      () => {
        const visitors = readLocal<Visitor>(STORAGE_KEYS.visitors, INITIAL_VISITORS)
        const updated = visitors.map((v) => (v.id === id ? { ...v, ...payload } : v))
        writeLocal(STORAGE_KEYS.visitors, updated)
        return updated.find((v) => v.id === id)!
      },
    ),

  getCards: () =>
    withFallback(
      async () => {
        const { data } = await apiClient.get<LoanCard[]>("/cards")
        return data
      },
      () => readLocal<LoanCard>(STORAGE_KEYS.cards, INITIAL_CARDS),
    ),

  borrowBook: async (payload: NewCardFormValues): Promise<LoanCard> => {
    const books = await libraryApi.getBooks()
    const targetBook = books.find((b) => b.id === payload.bookId)
    if (!targetBook || targetBook.copies <= 0) {
      throw new Error("Selected book has no available copies.")
    }

    return withFallback(
      async () => {
        const cards = await libraryApi.getCards()
        const newCard: LoanCard = {
          id: nextId(cards),
          visitorId: payload.visitorId,
          bookId: payload.bookId,
          borrowDate: formatToday(),
          returnDate: null,
        }
        await apiClient.patch(`/books/${targetBook.id}`, {
          copies: targetBook.copies - 1,
        })
        const { data } = await apiClient.post<LoanCard>("/cards", newCard)
        return data
      },
      () => {
        const cards = readLocal<LoanCard>(STORAGE_KEYS.cards, INITIAL_CARDS)
        const newCard: LoanCard = {
          id: nextId(cards),
          visitorId: payload.visitorId,
          bookId: payload.bookId,
          borrowDate: formatToday(),
          returnDate: null,
        }
        const updatedBooks = books.map((b) =>
          b.id === targetBook.id ? { ...b, copies: b.copies - 1 } : b,
        )
        writeLocal(STORAGE_KEYS.books, updatedBooks)
        writeLocal(STORAGE_KEYS.cards, [...cards, newCard])
        return newCard
      },
    )
  },

  returnBook: async (cardId: string): Promise<void> => {
    const cards = await libraryApi.getCards()
    const targetCard = cards.find((c) => c.id === cardId)
    if (!targetCard || targetCard.returnDate !== null) return

    const books = await libraryApi.getBooks()
    const targetBook = books.find((b) => b.id === targetCard.bookId)
    const today = formatToday()

    await withFallback(
      async () => {
        await apiClient.patch(`/cards/${cardId}`, { returnDate: today })
        if (targetBook) {
          await apiClient.patch(`/books/${targetBook.id}`, {
            copies: targetBook.copies + 1,
          })
        }
      },
      () => {
        const updatedCards = cards.map((c) =>
          c.id === cardId ? { ...c, returnDate: today } : c,
        )
        const updatedBooks = books.map((b) =>
          b.id === targetCard.bookId ? { ...b, copies: b.copies + 1 } : b,
        )
        writeLocal(STORAGE_KEYS.cards, updatedCards)
        writeLocal(STORAGE_KEYS.books, updatedBooks)
      },
    )
  },
}
