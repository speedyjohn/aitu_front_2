import { memo } from 'react'

function Toolbar({ search, onSearch, department, onDepartment, departments, selectedCount, onClear }) {
  return (
    <div className="toolbar">
      <input
        data-testid="search"
        placeholder="Search by name, email, position, city"
        value={search}
        onChange={(e) => onSearch(e.target.value)}
      />
      <select value={department} onChange={(e) => onDepartment(e.target.value)}>
        <option value="All">All departments</option>
        {departments.map((d) => (
          <option key={d} value={d}>{d}</option>
        ))}
      </select>
      <span className="selected">Selected: {selectedCount}</span>
      <button onClick={onClear} disabled={!selectedCount}>Clear</button>
    </div>
  )
}

export default memo(Toolbar)
