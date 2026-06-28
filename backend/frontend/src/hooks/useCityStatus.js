import { useCallback, useEffect, useState } from 'react'
import { api } from '../components/recommendations/live chart/reports/data/api'

export function useCityStatus(intervalMs = 30000) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [lastUpdated, setLastUpdated] = useState(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const status = await api.cityStatus()
      setData(status)
      setLastUpdated(new Date())
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
    const id = window.setInterval(refresh, intervalMs)
    return () => window.clearInterval(id)
  }, [intervalMs, refresh])

  return { data, loading, error, refresh, lastUpdated }
}
