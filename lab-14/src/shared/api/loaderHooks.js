import { useEffect, useRef } from 'react'
import { useFetcher, useLoaderData, useRevalidator } from 'react-router'

function useLoaderResult(field) {
  const result = useLoaderData()?.[field] ?? null
  const { revalidate } = useRevalidator()

  return {
    data: result?.data,
    isPending: result === null,
    isError: result?.error != null,
    error: result?.error ?? null,
    refetch: revalidate,
  }
}

export function useMovies() {
  return useLoaderResult('movies')
}

export function useMovie() {
  return useLoaderResult('movie')
}

export function useMovieSessions() {
  return useLoaderResult('sessions')
}

export function useDaySessions() {
  return useLoaderResult('sessions')
}

export function useTickets() {
  return useLoaderResult('tickets')
}

export function useBookingAction() {
  const fetcher = useFetcher()
  const callbacks = useRef(null)
  const handledData = useRef(fetcher.data)

  useEffect(() => {
    if (
      fetcher.state !== 'idle' ||
      callbacks.current === null ||
      fetcher.data === handledData.current
    ) {
      return
    }

    handledData.current = fetcher.data
    const handlers = callbacks.current
    callbacks.current = null

    if (fetcher.data?.error) {
      handlers.onError?.(fetcher.data.error)
    } else {
      handlers.onSuccess?.()
    }
  }, [fetcher.data, fetcher.state])

  function mutate(seats, options = {}) {
    if (fetcher.state !== 'idle') return
    callbacks.current = options
    fetcher.submit({ seats }, { method: 'post', encType: 'application/json' })
  }

  return {
    mutate,
    isPending: fetcher.state !== 'idle',
    isError: fetcher.data?.error != null,
    error: fetcher.data?.error ?? null,
  }
}

export function useBooking() {
  const session = useLoaderResult('session')
  const book = useBookingAction()
  return { session, book }
}
