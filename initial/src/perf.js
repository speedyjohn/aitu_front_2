const store = { commits: 0, total: 0, last: 0 }

if (typeof window !== 'undefined') window.__perf = store

export function onRender(id, phase, actualDuration) {
  store.commits += 1
  store.total += actualDuration
  store.last = actualDuration
}
