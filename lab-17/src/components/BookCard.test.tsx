import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { BookCard } from './BookCard'
import type { Book } from '../types'

const book: Book = {
  id: 'test-book',
  title: 'Приклад книжки',
  author: 'Автор Приклад',
  year: 2024,
  genre: 'novel',
}

describe('BookCard', () => {
  it('shows the title as a heading, along with author and year', () => {
    render(
      <BookCard book={book} isFavorite={false} onToggleFavorite={() => {}} />,
    )

    expect(
      screen.getByRole('heading', { name: 'Приклад книжки' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Автор Приклад, 2024')).toBeInTheDocument()
  })

  it('exposes the favorite button state and toggles the book by id', () => {
    const onToggleFavorite = vi.fn()
    const { rerender } = render(
      <BookCard
        book={book}
        isFavorite={false}
        onToggleFavorite={onToggleFavorite}
      />,
    )

    expect(
      screen.getByRole('button', { name: 'В обране', pressed: false }),
    ).toBeInTheDocument()

    rerender(
      <BookCard book={book} isFavorite onToggleFavorite={onToggleFavorite} />,
    )

    fireEvent.click(
      screen.getByRole('button', { name: 'В обране', pressed: true }),
    )

    expect(onToggleFavorite).toHaveBeenCalledWith('test-book')
  })
})
