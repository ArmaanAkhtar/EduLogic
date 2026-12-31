import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import { Loading } from './components/ui.jsx'
import { DatasetProvider } from './hooks/useDataset.jsx'
import { StudentProvider } from './hooks/useStudent.jsx'
import Home from './pages/Home.jsx'

const Advisor = lazy(() => import('./pages/Advisor.jsx'))
const LogicEngine = lazy(() => import('./pages/LogicEngine.jsx'))
const Simulator = lazy(() => import('./pages/Simulator.jsx'))
const Lab = lazy(() => import('./pages/Lab.jsx'))
const Dataset = lazy(() => import('./pages/Dataset.jsx'))
const NotFound = lazy(() => import('./pages/NotFound.jsx'))

export default function App() {
  return (
    <DatasetProvider>
      <StudentProvider>
        <Layout>
          <Suspense fallback={<Loading />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/advisor" element={<Advisor />} />
              <Route path="/logic" element={<LogicEngine />} />
              <Route path="/simulator" element={<Simulator />} />
              <Route path="/lab" element={<Lab />} />
              <Route path="/lab/:module" element={<Lab />} />
              <Route path="/dataset" element={<Dataset />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </Layout>
      </StudentProvider>
    </DatasetProvider>
  )
}
