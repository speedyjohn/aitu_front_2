import { Profiler, Suspense, lazy, useState } from 'react'
import { NavLink, Route, Routes } from 'react-router-dom'
import { generateEmployees } from './data/generate'
import { onRender } from './perf'
import Dashboard from './pages/Dashboard'
import Clock from './components/Clock'
import PerfMonitor from './components/PerfMonitor'

const Analytics = lazy(() => import('./pages/Analytics'))
const About = lazy(() => import('./pages/About'))

export default function App() {
  const [employees] = useState(() => generateEmployees(5000))

  return (
    <div className="app">
      <header className="header">
        <h1>HR Dashboard <span className="badge ok">optimized</span></h1>
        <nav>
          <NavLink to="/" end>Employees</NavLink>
          <NavLink to="/analytics">Analytics</NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>
        <Clock />
      </header>
      <PerfMonitor />
      <Profiler id="routes" onRender={onRender}>
        <Suspense fallback={<div className="loading">Loading…</div>}>
          <Routes>
            <Route path="/" element={<Dashboard employees={employees} />} />
            <Route path="/analytics" element={<Analytics employees={employees} />} />
            <Route path="/about" element={<About />} />
          </Routes>
        </Suspense>
      </Profiler>
    </div>
  )
}
