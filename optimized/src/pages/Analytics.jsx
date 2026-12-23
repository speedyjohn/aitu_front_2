import { memo, useMemo } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

const COLORS = ['#2563eb', '#16a34a', '#f59e0b', '#dc2626']

function aggregate(employees) {
  const dept = new Map()
  const status = new Map()
  const year = new Map()
  for (const e of employees) {
    const d = dept.get(e.department) || { sum: 0, count: 0 }
    d.sum += e.salary
    d.count += 1
    dept.set(e.department, d)
    status.set(e.status, (status.get(e.status) || 0) + 1)
    const y = e.hireDate.slice(0, 4)
    year.set(y, (year.get(y) || 0) + 1)
  }
  return {
    byDept: [...dept].map(([name, d]) => ({ name, avg: Math.round(d.sum / d.count) })),
    byStatus: [...status].map(([name, value]) => ({ name, value })),
    byYear: [...year].map(([y, count]) => ({ year: y, count })).sort((a, b) => a.year.localeCompare(b.year)),
  }
}

function Analytics({ employees }) {
  const { byDept, byStatus, byYear } = useMemo(() => aggregate(employees), [employees])

  return (
    <div className="analytics">
      <section>
        <h2>Average salary by department</h2>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={byDept}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="avg" fill="#2563eb" />
          </BarChart>
        </ResponsiveContainer>
      </section>
      <section>
        <h2>Status distribution</h2>
        <ResponsiveContainer width="100%" height={260}>
          <PieChart>
            <Pie data={byStatus} dataKey="value" nameKey="name" outerRadius={100} label>
              {byStatus.map((s, i) => <Cell key={s.name} fill={COLORS[i % COLORS.length]} />)}
            </Pie>
            <Legend />
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </section>
      <section className="wide">
        <h2>Hires per year</h2>
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={byYear}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="year" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="count" stroke="#16a34a" />
          </LineChart>
        </ResponsiveContainer>
      </section>
    </div>
  )
}

export default memo(Analytics)
