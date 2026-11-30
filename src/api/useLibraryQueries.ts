import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import type { BookFormValues, NewCardFormValues, VisitorFormValues } from "../schemas/librarySchemas"
import { libraryApi } from "./libraryApi"

export const QUERY_KEYS = {
  books: ["books"] as const,
  visitors: ["visitors"] as const,
  cards: ["cards"] as const,
}

export function useBooksQuery() {
  return useQuery({
    queryKey: QUERY_KEYS.books,
    queryFn: libraryApi.getBooks,
    staleTime: 1000 * 60 * 5,
  })
}

export function useVisitorsQuery() {
  return useQuery({
    queryKey: QUERY_KEYS.visitors,
    queryFn: libraryApi.getVisitors,
    staleTime: 1000 * 60 * 5,
  })
}

export function useCardsQuery() {
  return useQuery({
    queryKey: QUERY_KEYS.cards,
    queryFn: libraryApi.getCards,
    staleTime: 1000 * 60 * 5,
  })
}

export function useCreateBookMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: BookFormValues) => libraryApi.createBook(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.books })
    },
  })
}

export function useUpdateBookMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: BookFormValues }) =>
      libraryApi.updateBook(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.books })
    },
  })
}

export function useDeleteBookMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => libraryApi.deleteBook(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.books })
    },
  })
}

export function useCreateVisitorMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: VisitorFormValues) => libraryApi.createVisitor(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.visitors })
    },
  })
}

export function useUpdateVisitorMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: VisitorFormValues }) =>
      libraryApi.updateVisitor(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.visitors })
    },
  })
}

export function useBorrowBookMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: NewCardFormValues) => libraryApi.borrowBook(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.books })
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.cards })
    },
  })
}

export function useReturnBookMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (cardId: string) => libraryApi.returnBook(cardId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.books })
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.cards })
    },
  })
}
