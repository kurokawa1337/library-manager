import * as z from "zod"

export const bookSchema = z.object({
  title: z.string().trim().min(2, "Title must be at least 2 characters"),
  author: z.string().trim().min(2, "Author must be at least 2 characters"),
  year: z.coerce
    .number()
    .int("Year must be an integer")
    .min(1, "Year must be at least 1")
    .max(new Date().getFullYear(), "Year cannot be in the future"),
  publisher: z.string().trim().min(2, "Publisher must be at least 2 characters"),
  pages: z.coerce
    .number()
    .int("Pages must be an integer")
    .min(1, "Pages must be at least 1"),
  copies: z.coerce
    .number()
    .int("Copies must be an integer")
    .min(0, "Copies cannot be negative"),
})

export type BookFormInput = z.input<typeof bookSchema>
export type BookFormValues = z.infer<typeof bookSchema>

export const visitorSchema = z.object({
  fullName: z.string().trim().min(3, "Full name must be at least 3 characters"),
  phone: z
    .string()
    .trim()
    .min(5, "Phone number is required")
    .regex(/^[0-9\s-]+$/, "Only digits, spaces, and hyphens are allowed"),
})

export type VisitorFormValues = z.infer<typeof visitorSchema>

export const newCardSchema = z.object({
  visitorId: z.string().min(1, "Select a visitor"),
  bookId: z.string().min(1, "Select a book"),
})

export type NewCardFormValues = z.infer<typeof newCardSchema>
