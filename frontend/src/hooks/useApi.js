import { useCallback, useEffect, useState } from 'react'
import { getJson, postJson } from '../services/api.js'

function useRequest(run, key, delay) {
  const [state, setState] = useState({ data: null, error: null, loading: true })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (key === null) {
      setState({ data: null, error: null, loading: false })
      return undefined
    }
    const controller = new AbortController()
    setState((previous) => ({ ...previous, loading: true }))
    const timer = setTimeout(() => {
      run(controller.signal)
        .then((data) => {
          if (!controller.signal.aborted) setState({ data, error: null, loading: false })
        })
        .catch((error) => {
          if (!controller.signal.aborted) setState({ data: null, error, loading: false })
        })
    }, delay)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [key, attempt])

  const retry = useCallback(() => setAttempt((value) => value + 1), [])
  return { ...state, retry }
}

export function useGet(path, params, delay = 0) {
  const key = path === null ? null : JSON.stringify([path, params])
  return useRequest((signal) => getJson(path, params, signal), key, delay)
}

export function usePost(path, body, delay = 0) {
  const key = body === null ? null : JSON.stringify([path, body])
  return useRequest((signal) => postJson(path, body, signal), key, delay)
}
