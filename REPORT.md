# Technical Report: Performance Profiling and Optimization of a Data-Intensive React Application

## 1. Introduction

The goal of this work was to find performance bottlenecks in a data-intensive frontend application, fix them with rendering and loading optimizations, and measure the result.

The application is an HR dashboard written in React 19 and Vite. It shows 5000 generated employee records in a data grid with search, a department filter, column sorting, row selection and summary statistics. A second page shows charts built with recharts. The repository contains two versions:

- `initial/` is the baseline, with performance problems left in on purpose.
- `optimized/` is the same application after optimization.

Both versions use the same data generator with a fixed seed, so they display identical data.

## 2. Methodology

Tools used:

- **React DevTools Profiler** and the built-in `<Profiler>` API. Both builds alias `react-dom/client` to `react-dom/profiling`, so the Profiler also records timings in production builds. An on-screen panel shows the number of commits, the last render time, the total render time and the DOM node count.
- **Chrome DevTools**, using the Performance and Memory tabs and the Network tab for bundle sizes.
- **Lighthouse** for the overall load score.
- **Vite/Rollup build output** to check the size of each chunk.
- **An automated headless Chrome script (puppeteer)**, run on the production builds. Each scenario ran 3 times and the median was taken.

Scenarios measured:

1. Initial page load: First Contentful Paint and the time of the first React render.
2. Idle for 5 seconds: the number of React commits with no user action.
3. Sorting by the Salary column.
4. Selecting one row.
5. DOM size and JS heap after load.

## 3. Initial Performance Analysis

### 3.1 Identified bottlenecks

| # | Problem | Where | Effect |
|---|---|---|---|
| 1 | The clock state is stored in `App` and changes every second | `App.jsx` | The whole route tree re-renders every second, including the table with 5000 rows |
| 2 | No virtualization | `EmployeeTable.jsx` | All 5000 rows are mounted, about 70,000 DOM nodes |
| 3 | `useState(generateEmployees(5000))` has no lazy initializer | `App.jsx` | 5000 records are generated again on every `App` render (once a second), then thrown away |
| 4 | Filtering, sorting (`_.orderBy`) and statistics run on every render | `Dashboard.jsx`, `StatsPanel.jsx` | Several O(n) and O(n log n) passes per render |
| 5 | A new `Intl.NumberFormat` is created inside each row | `EmployeeRow.jsx` | 5000 formatter constructions per render |
| 6 | Selection is stored as an array and each row calls `includes` | `Dashboard.jsx` | O(n·m) cost per render |
| 7 | Inline callbacks, no `React.memo` | everywhere | Every child re-renders on every parent update |
| 8 | All lodash and recharts are in the entry bundle | build | A single 805 KB JS file loads before anything is shown |

### 3.2 Profiler observations

In the React Profiler, the initial version commits once per second while the user does nothing (the clock tick), and each commit takes about 480 ms. The flamegraph shows that `Dashboard`, `StatsPanel`, `EmployeeTable` and all 5000 `EmployeeRow` components render on every tick, even though their props did not change in any meaningful way. Clicking a column header or a checkbox blocks the main thread for 3–4.5 seconds.

## 4. Rendering Optimization

| Technique | Implementation |
|---|---|
| State colocation | The clock moved to its own `Clock` component. Its ticks no longer re-render the rest of the tree. |
| Lazy state initializer | `useState(() => generateEmployees(5000))` |
| `React.memo` | `Dashboard`, `Toolbar`, `StatsPanel`, `EmployeeTable`, table `Header`, and `EmployeeRow` (with `areEqual` from react-window) |
| `useMemo` | A precomputed lowercase search index, the filtered list, the sorted list, the statistics, the `itemData` of the virtual list, and the chart aggregates |
| `useCallback` | `toggle`, `changeSort` and `clear` use functional state updates, so their references never change. `setSearch` and `setDepartment` are passed directly. |
| `useDeferredValue` | The search query is deferred, so the input stays responsive while the list recalculates. |
| Virtualization | `react-window` `FixedSizeList` renders only about 15 visible rows plus 8 overscan rows. |
| Cheaper data structures | Selection is a `Set` (O(1) lookup). Statistics are computed in a single pass. One `Intl.NumberFormat` is shared by all rows. |

## 5. Loading Optimization

- The Analytics page (recharts) and the About page are loaded with `React.lazy` and wrapped in `<Suspense>`.
- `react`, `react-dom` and `react-router-dom` go into a separate `react` vendor chunk, which the browser can cache across deployments.
- lodash is replaced with native code.

Bundle comparison (Vite build output):

| Chunk | Initial | Optimized |
|---|---|---|
| Entry JS | 805.3 KB (238.1 KB gzip) | 251.5 KB (79.0 KB gzip) |
| React vendor | — | 51.3 KB (18.0 KB gzip) |
| **Loaded on start** | **805.3 KB (238.1 KB gzip)** | **302.8 KB (97.0 KB gzip)** |
| Analytics (lazy) | — | 436.9 KB, loaded only on `/analytics` |
| About (lazy) | — | 0.3 KB |

An extra `manualChunks` entry for recharts was tried and then removed. Rollup moved shared helpers into that chunk, and the entry chunk then modulepreloaded it on the first page. Letting Rollup split at the `import()` boundary gave the correct result.

## 6. Experimental Evaluation

| Metric | Initial | Optimized | Improvement |
|---|---|---|---|
| JS loaded on start | 805 KB | 303 KB | **62.4%** |
| JS loaded on start (gzip) | 238 KB | 97 KB | **59.3%** |
| First Contentful Paint | 5052 ms | 172 ms | **96.6%** |
| First render (Profiler) | 1343 ms | 17 ms | **98.7%** |
| DOM nodes | 70,073 | 397 | **99.4%** |
| Commits during 5 s idle | 5 (2416 ms) | 0 (0 ms) | **100%** |
| Sort by salary | 4595 ms | 26 ms | **99.4%** |
| Select one row | 2950 ms | 9 ms | **99.7%** |
| JS heap used | 54.3 MB | 5.7 MB | **89.5%** |

Improvement = (initial − optimized) / initial × 100%. Screenshots of both versions are in `screenshots/`.

## 7. Discussion

**Biggest impact: virtualization.** Almost every metric depended on mounting and reconciling 5000 rows and about 70,000 DOM nodes. With `react-window`, the work per update no longer grows with the number of records. It is limited by the viewport (about 25 rows). This alone explains most of the gains in first render, sorting, selection, DOM size and memory.

**Second: state colocation.** Moving the clock out of `App` removed one full re-render per second. The idle CPU cost fell from about 480 ms every second to zero. Without this fix, memoization would only hide the problem partly.

**Third: memoization.** `React.memo`, `useMemo` and `useCallback` mean that an action only recomputes what it depends on. Selecting a row no longer refilters or re-sorts the data, and sorting no longer recomputes the statistics. Memoization only works when references are stable, which is why the callbacks use functional updates.

**Loading.** Code splitting cut the startup JS by 62%. Most of the FCP improvement comes from rendering 400 DOM nodes instead of 70,000 rather than from the smaller bundle.

### Trade-offs

- **Code complexity.** The optimized version needs a virtual list API, `itemData`, `areEqual` and dependency arrays. Wrong dependencies can cause stale data bugs.
- **Virtualization limits.** Rows must have a fixed height. The browser's Ctrl+F and screen readers cannot see rows that are not mounted. Scroll position has to be managed by hand.
- **Memory.** `useMemo` keeps the search index (5000 strings) and the memoized arrays in memory. This is small compared with the 48 MB saved, but it is a cost.
- **Lazy loading.** The first visit to Analytics waits for a network request, and a loading fallback is shown.
- **`useDeferredValue`.** The results update slightly after the input. This is acceptable for search, but it means the UI can briefly show outdated data.

## 8. Conclusion

Profiling showed that the main bottlenecks were unbounded DOM size, state placed too high in the tree, and repeated computation, not the bundle size. Virtualization, state colocation and memoization made the main interactions 99% faster and cut memory use by about 90%. Route-level lazy loading reduced the JavaScript loaded on start by 62%.
