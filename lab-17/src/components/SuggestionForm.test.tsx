import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../../tests/axe'
import { SuggestionForm } from './SuggestionForm'

describe('SuggestionForm', () => {
  it('marks each empty field invalid and describes its error accessibly', async () => {
    const user = userEvent.setup()
    const { container } = render(<SuggestionForm onSubmit={vi.fn()} />)
    const title = screen.getByLabelText('Назва')
    const author = screen.getByLabelText('Автор')
    const email = screen.getByLabelText('Ваш email')

    await user.click(screen.getByRole('button', { name: 'Запропонувати' }))

    expect(title).toBeInvalid()
    expect(title).toHaveAccessibleDescription('Вкажіть назву книжки')
    expect(author).toBeInvalid()
    expect(author).toHaveAccessibleDescription('Вкажіть автора')
    expect(email).toBeInvalid()
    expect(email).toHaveAccessibleDescription('Вкажіть email')
    await expectNoAxeViolations(container)
  })

  it('does not submit a suggestion without an author', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    render(<SuggestionForm onSubmit={onSubmit} />)

    await user.type(screen.getByLabelText('Назва'), 'Нова книжка')
    await user.type(screen.getByLabelText('Ваш email'), 'reader@example.com')
    await user.click(screen.getByRole('button', { name: 'Запропонувати' }))

    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByLabelText('Автор')).toBeInvalid()
  })

  it('submits the field values and shows thanks after completion', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    render(<SuggestionForm onSubmit={onSubmit} />)

    await user.type(screen.getByLabelText('Назва'), 'Нова книжка')
    await user.type(screen.getByLabelText('Автор'), 'Олена Автор')
    await user.type(screen.getByLabelText('Ваш email'), 'reader@example.com')
    await user.click(screen.getByRole('button', { name: 'Запропонувати' }))

    expect(onSubmit).toHaveBeenCalledWith({
      title: 'Нова книжка',
      author: 'Олена Автор',
      email: 'reader@example.com',
    })
    expect(await screen.findByRole('status')).toHaveTextContent(
      'Дякуємо! Ми розглянемо вашу пропозицію.',
    )
  })
})
