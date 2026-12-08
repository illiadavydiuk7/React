import { z } from 'zod'
import type { BookSuggestion } from '../types'

export const GenreSchema = z.enum(['novel', 'fantasy', 'history', 'science'])

export const BookSchema = z.object({
  id: z.string(),
  title: z.string(),
  author: z.string(),
  year: z.number(),
  genre: GenreSchema,
})

// Каталог книжок. signal скасовує запит, коли компонент демонтується.
export async function fetchBooks(signal: AbortSignal) {
  const response = await fetch('/api/books', { signal })
  if (!response.ok) {
    throw new Error(`Сервер відповів ${response.status}`)
  }
  const data: unknown = await response.json()
  return z.array(BookSchema).parse(data)
}

// Пропозиція книжки: { title, author, email }.
export async function sendSuggestion(
  suggestion: BookSuggestion,
): Promise<void> {
  const response = await fetch('/api/suggestions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(suggestion),
  })
  if (!response.ok) {
    throw new Error(`Сервер відповів ${response.status}`)
  }
}
