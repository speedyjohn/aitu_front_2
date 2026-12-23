import _ from 'lodash'
import { useState } from 'react'
import { DEPARTMENTS } from '../data/generate'
import Toolbar from '../components/Toolbar'
import StatsPanel from '../components/StatsPanel'
import EmployeeTable from '../components/EmployeeTable'

export default function Dashboard({ employees }) {
  const [search, setSearch] = useState('')
  const [department, setDepartment] = useState('All')
  const [sort, setSort] = useState({ key: 'id', dir: 'asc' })
  const [selected, setSelected] = useState([])

  const filtered = employees.filter((e) => {
    const q = search.toLowerCase()
    const matches =
      e.name.toLowerCase().includes(q) ||
      e.email.toLowerCase().includes(q) ||
      e.position.toLowerCase().includes(q) ||
      e.city.toLowerCase().includes(q)
    return matches && (department === 'All' || e.department === department)
  })
  const rows = _.orderBy(filtered, [sort.key], [sort.dir])

  const toggle = (id) =>
    setSelected(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id])

  const changeSort = (key) =>
    setSort({ key, dir: sort.key === key && sort.dir === 'asc' ? 'desc' : 'asc' })

  return (
    <div className="dashboard">
      <Toolbar
        search={search}
        onSearch={(v) => setSearch(v)}
        department={department}
        onDepartment={(v) => setDepartment(v)}
        departments={DEPARTMENTS}
        selectedCount={selected.length}
        onClear={() => setSelected([])}
      />
      <StatsPanel rows={rows} />
      <EmployeeTable
        rows={rows}
        total={employees.length}
        selected={selected}
        onToggle={toggle}
        sort={sort}
        onSort={changeSort}
      />
    </div>
  )
}
