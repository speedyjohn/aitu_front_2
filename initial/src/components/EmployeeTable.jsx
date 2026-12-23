import EmployeeRow from './EmployeeRow'

const COLUMNS = [
  ['id', '#'],
  ['name', 'Name'],
  ['email', 'Email'],
  ['department', 'Department'],
  ['position', 'Position'],
  ['city', 'City'],
  ['salary', 'Salary'],
  ['hireDate', 'Hired'],
  ['rating', 'Rating'],
  ['status', 'Status'],
]

export default function EmployeeTable({ rows, total, selected, onToggle, sort, onSort }) {
  return (
    <div className="table">
      <div className="row head">
        <div />
        {COLUMNS.map(([key, label]) => (
          <div key={key} className="sortable" onClick={() => onSort(key)}>
            {label} {sort.key === key ? (sort.dir === 'asc' ? '▲' : '▼') : ''}
          </div>
        ))}
      </div>
      <div className="body">
        {rows.map((e) => (
          <EmployeeRow
            key={e.id}
            employee={e}
            selected={selected.includes(e.id)}
            onToggle={() => onToggle(e.id)}
          />
        ))}
      </div>
      <div className="footer" data-testid="count">Showing {rows.length} of {total}</div>
    </div>
  )
}
