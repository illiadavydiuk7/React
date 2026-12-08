import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { expectNoAxeViolations } from '../tests/axe'
import { server } from '../tests/server'
import { App } from './App'

describe('App', () => {
  it('shows the loading message and then all twelve books', async () => {
    render(<App />)

    expect(screen.getByText('Завантажуємо книжки…')).toBeInTheDocument()
    expect(await screen.findAllByRole('article')).toHaveLength(12)
  })

  it('filters the catalog by search text', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findAllByRole('article')

    await user.type(screen.getByRole('searchbox'), 'Космос')

    expect(
      await screen.findByRole('article', { name: 'Космос' }),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(1)
  })

  it('filters the catalog by the selected genre', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findAllByRole('article')

    await user.selectOptions(screen.getByLabelText('Жанр'), 'science')

    expect(await screen.findAllByRole('article')).toHaveLength(3)
    expect(
      screen.getByRole('article', { name: 'Коротка історія часу' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('article', { name: 'Егоїстичний ген' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('article', { name: 'Космос' })).toBeInTheDocument()
  })

  it('updates the favorite count when a book is added to favorites', async () => {
    const user = userEvent.setup()
    render(<App />)
    const card = await screen.findByRole('article', { name: 'Космос' })

    await user.click(
      within(card).getByRole('button', {
        name: 'В обране',
        pressed: false,
      }),
    )

    expect(screen.getByText('Обране: 1')).toBeInTheDocument()
  })

  it('shows a loading error and retries the request', async () => {
    const user = userEvent.setup()
    server.use(
      http.get('/api/books', () => new HttpResponse(null, { status: 500 }), {
        once: true,
      }),
    )
    render(<App />)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Не вдалося завантажити книжки.',
    )
    await user.click(screen.getByRole('button', { name: 'Спробувати ще' }))

    expect(await screen.findAllByRole('article')).toHaveLength(12)
  })

  it('has no accessibility violations after books load', async () => {
    const { container } = render(<App />)
    await screen.findAllByRole('article')

    await expectNoAxeViolations(container)
  })
})
