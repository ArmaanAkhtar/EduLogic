import { createContext, useCallback, useContext, useState } from 'react'
import { useGet } from './useApi.js'
import { useDataset } from './useDataset.jsx'

const StudentContext = createContext(null)
const STORAGE_KEY = 'edulogic.student'

function readStored() {
  try {
    return localStorage.getItem(STORAGE_KEY) || ''
  } catch {
    return ''
  }
}

function writeStored(id) {
  try {
    if (id) localStorage.setItem(STORAGE_KEY, id)
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    return
  }
}

export function StudentProvider({ children }) {
  const [studentId, setStudentId] = useState(readStored)
  const { version } = useDataset()
  const request = useGet(studentId ? `/students/${encodeURIComponent(studentId)}` : null, version)

  const selectStudent = useCallback((id) => {
    const cleaned = String(id).trim()
    setStudentId(cleaned)
    writeStored(cleaned)
  }, [])

  const matches = String(request.data?.profile.student_id) === String(Number(studentId))
  const value = {
    studentId,
    selectStudent,
    report: matches ? request.data : null,
    error: request.error,
    loading: request.loading,
    retry: request.retry,
  }
  return <StudentContext.Provider value={value}>{children}</StudentContext.Provider>
}

export const useStudent = () => useContext(StudentContext)
