import { useEffect, useState } from 'react'

export default function PerfMonitor() {
  const [stats, setStats] = useState({ commits: 0, total: 0, last: 0 })

  useEffect(() => {
    const timer = setInterval(() => setStats({ ...window.__perf }), 500)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="perf" data-testid="perf">
      <span>commits: <b>{stats.commits}</b></span>
      <span>last render: <b>{stats.last.toFixed(1)} ms</b></span>
      <span>total render: <b>{stats.total.toFixed(0)} ms</b></span>
      <span>DOM nodes: <b>{document.getElementsByTagName('*').length}</b></span>
    </div>
  )
}
