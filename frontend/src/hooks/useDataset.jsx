import { createContext, useCallback, useContext, useState } from 'react'
import { useGet } from './useApi.js'

const DatasetContext = createContext(null)

export function DatasetProvider({ children }) {
  const [version, setVersion] = useState({ v: '' })
  const request = useGet('/dataset/status', version)
  const markImported = useCallback(() => setVersion({ v: String(Date.now()) }), [])
  return (
    <DatasetContext.Provider value={{ status: request.data, error: request.error, version, markImported }}>
      {children}
    </DatasetContext.Provider>
  )
}

export const useDataset = () => useContext(DatasetContext)
