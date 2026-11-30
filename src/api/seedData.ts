import type { Book, LoanCard, Visitor } from "../types/library.types"

export const INITIAL_BOOKS: Book[] = [
  {
    id: "1",
    title: "Clean Code",
    author: "Robert C. Martin",
    year: 2008,
    publisher: "Prentice Hall",
    pages: 464,
    copies: 4,
  },
  {
    id: "2",
    title: "The Pragmatic Programmer",
    author: "Andrew Hunt, David Thomas",
    year: 2019,
    publisher: "Addison-Wesley",
    pages: 352,
    copies: 3,
  },
  {
    id: "3",
    title: "You Don't Know JS Yet",
    author: "Kyle Simpson",
    year: 2020,
    publisher: "Independently Published",
    pages: 143,
    copies: 5,
  },
  {
    id: "4",
    title: "Design Patterns",
    author: "Erich Gamma",
    year: 1994,
    publisher: "Addison-Wesley",
    pages: 395,
    copies: 2,
  },
  {
    id: "5",
    title: "Refactoring",
    author: "Martin Fowler",
    year: 2018,
    publisher: "Addison-Wesley",
    pages: 448,
    copies: 1,
  },
  {
    id: "6",
    title: "Designing Data-Intensive Applications",
    author: "Martin Kleppmann",
    year: 2017,
    publisher: "O'Reilly Media",
    pages: 616,
    copies: 0,
  },
]

export const INITIAL_VISITORS: Visitor[] = [
  { id: "1", fullName: "Colette Kelley", phone: "012 435 45 67" },
  { id: "2", fullName: "Ruby-Rose Lennon", phone: "012 647 34 24" },
  { id: "3", fullName: "Leanne Gibbons", phone: "012 879 78 45" },
  { id: "4", fullName: "Rumaisa Peel", phone: "012 456 64 67" },
  { id: "5", fullName: "Gene Medrano", phone: "012 245 47 89" },
  { id: "6", fullName: "Sheridan Tucker", phone: "012 345 85 90" },
]

export const INITIAL_CARDS: LoanCard[] = [
  {
    id: "1",
    visitorId: "1",
    bookId: "1",
    borrowDate: "10.11.2026",
    returnDate: "18.11.2026",
  },
  {
    id: "2",
    visitorId: "2",
    bookId: "2",
    borrowDate: "12.11.2026",
    returnDate: null,
  },
  {
    id: "3",
    visitorId: "3",
    bookId: "6",
    borrowDate: "14.11.2026",
    returnDate: null,
  },
  {
    id: "4",
    visitorId: "1",
    bookId: "3",
    borrowDate: "15.11.2026",
    returnDate: "22.11.2026",
  },
  {
    id: "5",
    visitorId: "4",
    bookId: "1",
    borrowDate: "19.11.2026",
    returnDate: null,
  },
  {
    id: "6",
    visitorId: "5",
    bookId: "4",
    borrowDate: "21.11.2026",
    returnDate: "25.11.2026",
  },
]
