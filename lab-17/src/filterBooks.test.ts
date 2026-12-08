import { describe, expect, it } from 'vitest'
import { filterBooks } from './filterBooks'
import type { Book } from './types'

const books: Book[] = [
  {
    id: 'shadows',
    title: 'Тіні забутих предків',
    author: 'Михайло Коцюбинський',
    year: 1911,
    genre: 'novel',
  },
  {
    id: 'cosmos',
    title: 'Космос',
    author: 'Карл Саган',
    year: 1980,
    genre: 'science',
  },
  {
    id: 'time',
    title: 'Історія часу',
    author: 'Стівен Гокінг',
    year: 1988,
    genre: 'science',
  },
]

describe('filterBooks', () => {
  it('finds a book by part of its title', () => {
    const result = filterBooks(books, 'Тін', 'all')

    expect(result.map((book) => book.title)).toEqual(['Тіні забутих предків'])
  })

  it('finds a book by part of its author name', () => {
    const result = filterBooks(books, 'Саган', 'all')

    expect(result.map((book) => book.title)).toEqual(['Космос'])
  })

  it('searches without case sensitivity', () => {
    const result = filterBooks(books, 'КОСМОС', 'all')

    expect(result.map((book) => book.title)).toEqual(['Космос'])
  })

  it('keeps only books in the selected genre', () => {
    const result = filterBooks(books, '', 'science')

    expect(result.map((book) => book.title)).toEqual(['Космос', 'Історія часу'])
  })

  it('matches both the search and selected genre', () => {
    const result = filterBooks(books, 'КОСМОС', 'science')

    expect(result.map((book) => book.title)).toEqual(['Космос'])
  })

  it('returns all books for an empty search and all genres', () => {
    const result = filterBooks(books, '', 'all')

    expect(result.map((book) => book.title)).toEqual(
      books.map((book) => book.title),
    )
  })
})
