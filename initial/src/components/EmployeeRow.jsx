export default function EmployeeRow({ employee, selected, onToggle }) {
  const salary = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'KZT', maximumFractionDigits: 0 }).format(employee.salary)
  const hired = new Date(employee.hireDate).toLocaleDateString('ru-RU')

  return (
    <div className={selected ? 'row selected' : 'row'}>
      <div><input type="checkbox" checked={selected} onChange={onToggle} /></div>
      <div>{employee.id}</div>
      <div>{employee.name}</div>
      <div className="muted">{employee.email}</div>
      <div>{employee.department}</div>
      <div>{employee.position}</div>
      <div>{employee.city}</div>
      <div className="num">{salary}</div>
      <div>{hired}</div>
      <div className="num">{employee.rating.toFixed(1)}</div>
      <div><span className={`status s-${employee.status.replace(' ', '-').toLowerCase()}`}>{employee.status}</span></div>
    </div>
  )
}
