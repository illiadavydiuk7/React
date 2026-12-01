import { getTab } from './tabs.js'
import { fetchClient } from './fetchClient.js'
import { chosenDay } from '../../routes/schedule/days.js'

export async function settle(promise) {
  try {
    return { data: await promise }
  } catch (error) {
    return { error }
  }
}

export function inLoaderTab(loader) {
  return (args) => (getTab() === 'router' ? loader(args) : null)
}

export async function moviesLoader({ request }) {
  return {
    movies: await settle(
      fetchClient.get('/movies', { signal: request.signal }),
    ),
  }
}

export async function movieLoader({ params, request }) {
  const { movieId } = params
  const [movie, sessions] = await Promise.all([
    settle(fetchClient.get(`/movies/${movieId}`, { signal: request.signal })),
    settle(
      fetchClient.get(`/sessions?movieId=${movieId}`, {
        signal: request.signal,
      }),
    ),
  ])
  return { movie, sessions }
}

export async function scheduleLoader({ request }) {
  const searchParams = new URL(request.url).searchParams
  const day = chosenDay(searchParams)
  return {
    sessions: await settle(
      fetchClient.get(`/sessions?day=${day}`, { signal: request.signal }),
    ),
  }
}

export async function ticketsLoader({ request }) {
  return {
    tickets: await settle(
      fetchClient.get('/tickets', { signal: request.signal }),
    ),
  }
}

export async function bookingLoader({ params, request }) {
  return {
    session: await settle(
      fetchClient.get(`/sessions/${params.sessionId}`, {
        signal: request.signal,
      }),
    ),
  }
}

export async function bookingAction({ params, request }) {
  const { seats } = await request.json()
  return settle(
    fetchClient.post(
      '/bookings',
      { sessionId: params.sessionId, seats },
      { signal: request.signal },
    ),
  )
}
