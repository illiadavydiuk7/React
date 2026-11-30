import { useQuery } from '@tanstack/react-query'
import { useUser } from '../auth/session.js'
import {
  daySessionsQuery,
  movieQuery,
  movieSessionsQuery,
  moviesQuery,
  sessionQuery,
  ticketsQuery,
} from './queries.js'

export function useMovies() {
  return useQuery(moviesQuery())
}

export function useMovie(movieId) {
  return useQuery(movieQuery(movieId))
}

export function useMovieSessions(movieId) {
  return useQuery(movieSessionsQuery(movieId))
}

export function useDaySessions(day) {
  return useQuery(daySessionsQuery(day))
}

export function useTickets() {
  const user = useUser()
  return useQuery(ticketsQuery(user?.email))
}

export function useBooking(sessionId) {
  const session = useQuery(sessionQuery(sessionId))
  return {
    session,
    book: { mutate: () => {}, isPending: false, isError: false, error: null },
  }
}
