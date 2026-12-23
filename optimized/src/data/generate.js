const FIRST = ['Aigerim', 'Nursultan', 'Dana', 'Arman', 'Aruzhan', 'Daniyar', 'Madina', 'Yerlan', 'Kamila', 'Timur', 'Alina', 'Sanzhar', 'Zarina', 'Ruslan', 'Asel', 'Bekzat', 'Dilnaz', 'Alikhan', 'Togzhan', 'Miras']
const LAST = ['Akhmetov', 'Seitkali', 'Nurlanova', 'Bekov', 'Omarova', 'Zhunusov', 'Kassymova', 'Tulegenov', 'Abenova', 'Sadykov', 'Iskakova', 'Mukanov', 'Yesenova', 'Karimov', 'Utepova']
export const DEPARTMENTS = ['Engineering', 'Sales', 'Marketing', 'Finance', 'HR', 'Support', 'Legal', 'Operations']
const POSITIONS = ['Junior', 'Middle', 'Senior', 'Lead', 'Manager', 'Director', 'Intern', 'Analyst']
const CITIES = ['Astana', 'Almaty', 'Shymkent', 'Karaganda', 'Aktobe', 'Pavlodar', 'Atyrau', 'Kostanay']
const STATUSES = ['Active', 'On leave', 'Remote', 'Probation']

function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function generateEmployees(count = 5000, seed = 42) {
  const rand = mulberry32(seed)
  const pick = (arr) => arr[Math.floor(rand() * arr.length)]
  const list = []
  for (let i = 0; i < count; i++) {
    const first = pick(FIRST)
    const last = pick(LAST)
    const year = 2008 + Math.floor(rand() * 17)
    const month = String(1 + Math.floor(rand() * 12)).padStart(2, '0')
    const day = String(1 + Math.floor(rand() * 28)).padStart(2, '0')
    list.push({
      id: i + 1,
      name: `${first} ${last}`,
      email: `${first}.${last}${i + 1}@company.kz`.toLowerCase(),
      department: pick(DEPARTMENTS),
      position: pick(POSITIONS),
      city: pick(CITIES),
      salary: Math.round(250000 + rand() * 1750000),
      hireDate: `${year}-${month}-${day}`,
      rating: Math.round((1 + rand() * 4) * 10) / 10,
      status: pick(STATUSES),
    })
  }
  return list
}
