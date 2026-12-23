import _ from 'lodash'
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

const COLORS = ['#2563eb', '#16a34a', '#f59e0b', '#dc2626']

export default function Analytics({ employees }) {
  const byDept = _.map(_.groupBy(employees, 'department'), (list, name) => ({ name, avg: Math.round(_.meanBy(list, 'salary')) }))
  const byStatus = _.map(_.countBy(employees, 'status'), (value, name) => ({ name, value }))
  const byYear = _.sortBy(_.map(_.countBy(employees, (e) => e.hireDate.slice(0, 4)), (count, year) => ({ year, count })), 'year')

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
