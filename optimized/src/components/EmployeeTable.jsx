import { memo, useMemo } from 'react'
import { FixedSizeList } from 'react-window'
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

const ROW_HEIGHT = 36
const BODY_HEIGHT = 540

const Header = memo(function Header({ sort, onSort }) {
  return (
    <div className="row head">
      <div />
      {COLUMNS.map(([key, label]) => (
        <div key={key} className="sortable" onClick={() => onSort(key)}>
          {label} {sort.key === key ? (sort.dir === 'asc' ? '▲' : '▼') : ''}
        </div>
      ))}
    </div>
  )
})

function EmployeeTable({ rows, total, selected, onToggle, sort, onSort }) {
  const itemData = useMemo(() => ({ rows, selected, onToggle }), [rows, selected, onToggle])

  return (
    <div className="table">
      <Header sort={sort} onSort={onSort} />
      <FixedSizeList
        className="body"
        height={BODY_HEIGHT}
        itemCount={rows.length}
        itemSize={ROW_HEIGHT}
        itemData={itemData}
        itemKey={(i, data) => data.rows[i].id}
        overscanCount={8}
        width="100%"
      >
        {EmployeeRow}
      </FixedSizeList>
      <div className="footer" data-testid="count">Showing {rows.length} of {total}</div>
    </div>
  )
}

export default memo(EmployeeTable)
