import _ from 'lodash'
import { DEPARTMENTS } from '../data/generate'

export default function StatsPanel({ rows }) {
  const salaries = rows.map((r) => r.salary).sort((a, b) => a - b)
  const avg = salaries.length ? _.mean(salaries) : 0
  const median = salaries.length ? salaries[Math.floor(salaries.length / 2)] : 0
  const rating = rows.length ? _.meanBy(rows, 'rating') : 0
  const byDept = DEPARTMENTS.map((d) => {
    const list = rows.filter((r) => r.department === d)
    return { name: d, count: list.length, avg: list.length ? _.meanBy(list, 'salary') : 0 }
  })
  const top = _.maxBy(byDept, 'avg')
  const fmt = (n) => new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'KZT', maximumFractionDigits: 0 }).format(n)

  return (
    <div className="stats">
      <div className="card"><span>Employees</span><b>{rows.length}</b></div>
      <div className="card"><span>Average salary</span><b>{fmt(avg)}</b></div>
      <div className="card"><span>Median salary</span><b>{fmt(median)}</b></div>
      <div className="card"><span>Average rating</span><b>{rating.toFixed(2)}</b></div>
      <div className="card"><span>Top paid dept</span><b>{top && top.count ? top.name : '-'}</b></div>
    </div>
  )
}
