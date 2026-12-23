import { memo } from 'react'
import { areEqual } from 'react-window'
import { formatDate, formatMoney } from '../format'

function EmployeeRow({ index, style, data }) {
  const employee = data.rows[index]
  const selected = data.selected.has(employee.id)

  return (
    <div style={style} className={selected ? 'row selected' : 'row'}>
      <div><input type="checkbox" checked={selected} onChange={() => data.onToggle(employee.id)} /></div>
      <div>{employee.id}</div>
      <div>{employee.name}</div>
      <div className="muted">{employee.email}</div>
      <div>{employee.department}</div>
      <div>{employee.position}</div>
      <div>{employee.city}</div>
      <div className="num">{formatMoney(employee.salary)}</div>
      <div>{formatDate(employee.hireDate)}</div>
      <div className="num">{employee.rating.toFixed(1)}</div>
      <div><span className={`status s-${employee.status.replace(' ', '-').toLowerCase()}`}>{employee.status}</span></div>
    </div>
  )
}

export default memo(EmployeeRow, areEqual)
