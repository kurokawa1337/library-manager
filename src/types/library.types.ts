export interface Book {
  id: string
  title: string
  author: string
  year: number
  publisher: string
  pages: number
  copies: number
}

export interface Visitor {
  id: string
  fullName: string
  phone: string
}

export interface LoanCard {
  id: string
  visitorId: string
  bookId: string
  borrowDate: string
  returnDate: string | null
}
