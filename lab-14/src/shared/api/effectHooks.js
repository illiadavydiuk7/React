import { useCallback, useEffect, useState } from 'react'
import { useClient } from './client.js'

// Хуки даних вкладок fetch і Axios: запит в ефекті, стан — у компоненті. Що
// повертає кожен хук, описано в useApi.js.
function useRequest(path) {
  const client = useClient()
  const [response, setResponse] = useState(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    client
      .get(path, { signal })
      .then((data) => {
        if (!signal.aborted) setResponse({ path, data, error: null })
      })
      .catch((error) => {
        if (!signal.aborted) setResponse({ path, data: undefined, error })
      })

    return () => controller.abort()
  }, [client, path, attempt])

  const refetch = useCallback(() => setAttempt((count) => count + 1), [])
  const currentResponse = response?.path === path ? response : null
  const failed = currentResponse?.error != null
  return {
    data: currentResponse?.data,
    isPending: currentResponse === null,
    isError: failed,
    error: currentResponse?.error ?? null,
    refetch,
  }
}

export function useMovies() {
  return useRequest('/movies')
}

export function useMovie(movieId) {
  return useRequest(`/movies/${movieId}`)
}

export function useMovieSessions(movieId) {
  return useRequest(`/sessions?movieId=${movieId}`)
}

export function useDaySessions(day) {
  return useRequest(`/sessions?day=${day}`)
}

export function useTickets() {
  return useRequest('/tickets')
}

export function useBooking(sessionId) {
  const session = useRequest(`/sessions/${sessionId}`)
  const client = useClient()
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState(null)

  function mutate(seats, { onSuccess, onError } = {}) {
    if (isPending) return

    setIsPending(true)
    setError(null)
    client.post('/bookings', { sessionId, seats }).then(
      () => {
        setIsPending(false)
        onSuccess?.()
      },
      (requestError) => {
        setIsPending(false)
        setError(requestError)
        if (requestError.status === 409) session.refetch()
        onError?.(requestError)
      },
    )
  }

  return {
    session,
    book: { mutate, isPending, isError: error !== null, error },
  }
}
