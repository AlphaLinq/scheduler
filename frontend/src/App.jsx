import { lazy, Suspense } from 'react'
import { Routes, Route, useSearchParams } from 'react-router-dom'
import Navbar from './components/Navbar'
import HomePage from './pages/HomePage'
import './App.css'

const TimetablePage = lazy(() => import('./pages/TimetablePage'))

const CloudBalancePage = lazy(() => import('./pages/CloudBalancePage'))

const VehicleRoutingPage = lazy(() => import('./pages/VehicleRoutingPage'))

function App() {
  const [params] = useSearchParams()
  const blueprint = params.get('view') === 'blueprint'
  return (
    <div className={blueprint ? 'blueprint' : 'app-container'}>
      {!blueprint && <Navbar />}
      <Suspense fallback={<p role="status">Loading page…</p>}>
        <Routes>
          <Route path="/" element={blueprint ? <TimetablePage /> : <HomePage />} />
          <Route path="/timetable" element={<TimetablePage />} />
          <Route path="/cloudbalance" element={<CloudBalancePage />} />
          <Route path="/vehiclerouting" element={<VehicleRoutingPage />} />
        </Routes>
      </Suspense>
    </div>
  )
}

export default App
