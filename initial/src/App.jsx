import { Profiler, useEffect, useState } from 'react'
import { NavLink, Route, Routes } from 'react-router-dom'
import { generateEmployees } from './data/generate'
import { onRender } from './perf'
import Dashboard from './pages/Dashboard'
import Analytics from './pages/Analytics'
import About from './pages/About'
import PerfMonitor from './components/PerfMonitor'

export default function App() {
  const [employees] = useState(generateEmployees(5000))
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="app">
      <header className="header">
        <h1>HR Dashboard <span className="badge">initial</span></h1>
        <nav>
          <NavLink to="/" end>Employees</NavLink>
          <NavLink to="/analytics">Analytics</NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>
        <span className="clock">{now.toLocaleTimeString()}</span>
      </header>
      <PerfMonitor />
      <Profiler id="routes" onRender={onRender}>
        <Routes>
          <Route path="/" element={<Dashboard employees={employees} />} />
          <Route path="/analytics" element={<Analytics employees={employees} />} />
          <Route path="/about" element={<About />} />
        </Routes>
      </Profiler>
    </div>
  )
}
