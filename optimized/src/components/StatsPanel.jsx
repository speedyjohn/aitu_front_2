import { memo, useMemo } from 'react'
import { formatMoney } from '../format'

function computeStats(rows) {
  if (!rows.length) return { count: 0, avg: 0, median: 0, rating: 0, top: '-' }
  const salaries = new Float64Array(rows.length)
  const depts = new Map()
  let salarySum = 0
  let ratingSum = 0
  rows.forEach((r, i) => {
    salaries[i] = r.salary
    salarySum += r.salary
    ratingSum += r.rating
    const d = depts.get(r.department) || { sum: 0, count: 0 }
    d.sum += r.salary
    d.count += 1
    depts.set(r.department, d)
  })
  salaries.sort()
  let top = '-'
  let best = -1
  depts.forEach((d, name) => {
    if (d.sum / d.count > best) {
      best = d.sum / d.count
      top = name
    }
  })
  return {
    count: rows.length,
    avg: salarySum / rows.length,
    median: salaries[Math.floor(rows.length / 2)],
    rating: ratingSum / rows.length,
    top,
  }
}

function StatsPanel({ rows }) {
  const s = useMemo(() => computeStats(rows), [rows])

  return (
    <div className="stats">
      <div className="card"><span>Employees</span><b>{s.count}</b></div>
      <div className="card"><span>Average salary</span><b>{formatMoney(s.avg)}</b></div>
      <div className="card"><span>Median salary</span><b>{formatMoney(s.median)}</b></div>
      <div className="card"><span>Average rating</span><b>{s.rating.toFixed(2)}</b></div>
      <div className="card"><span>Top paid dept</span><b>{s.top}</b></div>
    </div>
  )
}

export default memo(StatsPanel)
