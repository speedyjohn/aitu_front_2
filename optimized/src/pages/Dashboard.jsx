import { memo, useCallback, useDeferredValue, useMemo, useState } from 'react'
import { DEPARTMENTS } from '../data/generate'
import Toolbar from '../components/Toolbar'
import StatsPanel from '../components/StatsPanel'
import EmployeeTable from '../components/EmployeeTable'

function compare(key, dir) {
  const sign = dir === 'asc' ? 1 : -1
  return (a, b) => (a[key] > b[key] ? sign : a[key] < b[key] ? -sign : 0)
}

function Dashboard({ employees }) {
  const [search, setSearch] = useState('')
  const [department, setDepartment] = useState('All')
  const [sort, setSort] = useState({ key: 'id', dir: 'asc' })
  const [selected, setSelected] = useState(() => new Set())
  const query = useDeferredValue(search)

  const index = useMemo(
    () => employees.map((e) => `${e.name}|${e.email}|${e.position}|${e.city}`.toLowerCase()),
    [employees]
  )

  const filtered = useMemo(() => {
    const q = query.toLowerCase()
    return employees.filter(
      (e, i) => (department === 'All' || e.department === department) && (!q || index[i].includes(q))
    )
  }, [employees, index, query, department])

  const rows = useMemo(() => [...filtered].sort(compare(sort.key, sort.dir)), [filtered, sort])

  const toggle = useCallback((id) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  const changeSort = useCallback((key) => {
    setSort((prev) => ({ key, dir: prev.key === key && prev.dir === 'asc' ? 'desc' : 'asc' }))
  }, [])

  const clear = useCallback(() => setSelected(new Set()), [])

  return (
    <div className="dashboard">
      <Toolbar
        search={search}
        onSearch={setSearch}
        department={department}
        onDepartment={setDepartment}
        departments={DEPARTMENTS}
        selectedCount={selected.size}
        onClear={clear}
      />
      <StatsPanel rows={filtered} />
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

export default memo(Dashboard)
