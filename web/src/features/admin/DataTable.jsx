import { useMemo, useState } from 'react';

// --- Generic admin data table ---
//
// Two modes:
//
// CLIENT-SIDE (default) — filters, sorts, and paginates the `data` array in
// memory. Fine up to a few hundred rows. `data` is the full list.
//
// SERVER-SIDE (pass serverSide + total + page + query + onQueryChange) — the
// parent owns filtering/sorting/pagination and passes ONLY the current page.
// DataTable renders what it's given and fires onQueryChange whenever the user
// types in search or clicks Prev/Next. Sort arrows are disabled in this mode
// (server owns ordering; not supported through this component yet).
//
// Props:
//   columns    - [{ key, header, render(row), sortValue(row), sortable, className }]
//   data       - array of row objects (client: full list; server: current page)
//   loading    - show loading skeleton
//   emptyText  - message when no rows
//   search     - { placeholder, text(row) } enables a search box.
//                Client mode uses text(row) to filter.
//                Server mode ignores text — pass { placeholder } only; the
//                server already filtered the rows.
//   filter     - optional ReactNode rendered next to search (e.g. a <select>)
//   pageSize   - default 10
//   rowKey     - (row) => unique id (default row.id)
//   serverSide - boolean; opt in to the server-side contract below
//   total      - number; total rows on the server (required when serverSide)
//   page       - number; current page, 1-based (controlled; default 1)
//   query      - string; current search box text (controlled)
//   onQueryChange - ({ query, page }) => void; fires on search input or
//                   pager click. Parent updates its state and re-fetches.
function SkeletonRows({ cols, rows = 5 }) {
  return (
    <tbody>
      {Array.from({ length: rows }).map((_, r) => (
        <tr key={r} className="border-b border-gray-100">
          {Array.from({ length: cols }).map((__, c) => (
            <td key={c} className="px-4 py-4">
              <div className="h-4 bg-gray-100 rounded animate-pulse" />
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  );
}

export default function DataTable({
  columns,
  data,
  loading = false,
  emptyText = 'No results found.',
  search,
  filter,
  pageSize = 10,
  rowKey = (row) => row.id,
  serverSide = false,
  total,
  page: pageProp,
  query: queryProp,
  onQueryChange,
}) {
  const [internalQuery, setInternalQuery] = useState('');
  const [internalSort, setInternalSort] = useState({ key: null, dir: 'asc' });
  const [internalPage, setInternalPage] = useState(1);
  const [serverSort, setServerSort] = useState({ key: null, dir: 'asc' });
  const activeSort = serverSide ? serverSort : internalSort;

  // Server mode: parent's props are the source of truth.
  // Client mode: internal state as before.
  const query = serverSide ? (queryProp ?? '') : internalQuery;
  const page = serverSide ? (pageProp ?? 1) : internalPage;

  // --- Filtering (client-side only; server pre-filters) ---
  const filtered = useMemo(() => {
    if (serverSide) return data;
    if (!search || !query.trim()) return data;
    const q = query.trim().toLowerCase();
    return data.filter((row) => {
      const hay = search.text(row);
      if (!hay) return false;
      return hay.toLowerCase().includes(q);
    });
  }, [data, search, query, serverSide]);

  // --- Sorting (client-side only; server owns ordering in server mode) ---
  const sorted = useMemo(() => {
    if (serverSide) return filtered;
    if (!internalSort.key) return filtered;
    const col = columns.find((c) => c.key === internalSort.key);
    if (!col) return filtered;
    const getVal = col.sortValue || ((row) => row[col.key]);
    const factor = internalSort.dir === 'asc' ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const va = getVal(a);
      const vb = getVal(b);
      if (va == null) return 1;
      if (vb == null) return -1;
      if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * factor;
      return String(va).localeCompare(String(vb)) * factor;
    });
  }, [filtered, internalSort, columns, serverSide]);

  // --- Pagination ---
  const totalCount = serverSide ? (total ?? 0) : sorted.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageRows = serverSide
    ? data
    : sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleQueryInput = (newQuery) => {
    if (serverSide)
      onQueryChange?.({ query: newQuery, page: 1, sort: serverSort.key, dir: serverSort.dir });
    else {
      setInternalQuery(newQuery);
      setInternalPage(1);
    }
  };

  const handlePageClick = (newPage) => {
    if (serverSide)
      onQueryChange?.({ query, page: newPage, sort: serverSort.key, dir: serverSort.dir });
    else setInternalPage(newPage);
  };

  const toggleSort = (key) => {
    if (serverSide) {
      const dir = serverSort.key === key && serverSort.dir === 'asc' ? 'desc' : 'asc';
      setServerSort({ key, dir });
      onQueryChange?.({ query, page: 1, sort: key, dir });
      return;
    }
    setInternalSort((prev) =>
      prev.key === key ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }
    );
  };

  const isColumnSortable = (col) => Boolean(col.sortable);

  return (
    <div className="bg-white rounded-xl shadow border border-gray-200 overflow-hidden">
      {(search || filter) && (
        <div className="p-4 border-b border-gray-200 flex flex-wrap items-center gap-3">
          {search && (
            <input
              type="search"
              value={query}
              onChange={(e) => handleQueryInput(e.target.value)}
              placeholder={search.placeholder || 'Search...'}
              aria-label={search.placeholder || 'Search'}
              className="flex-1 min-w-[200px] px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-accent"
            />
          )}
          {filter}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-50">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-4 py-3 text-xs font-medium text-gray-500 uppercase ${isColumnSortable(col) ? 'cursor-pointer select-none' : ''}`}
                  onClick={isColumnSortable(col) ? () => toggleSort(col.key) : undefined}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.header}
                    {isColumnSortable(col) && activeSort.key === col.key && (
                      <span aria-hidden="true">{activeSort.dir === 'asc' ? '▲' : '▼'}</span>
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>

          {loading ? (
            <SkeletonRows cols={columns.length} />
          ) : (
            <tbody className="divide-y divide-gray-200">
              {pageRows.map((row) => (
                <tr key={rowKey(row)} className="hover:bg-gray-50">
                  {columns.map((col) => (
                    <td key={col.key} className={`px-4 py-4 ${col.className || ''}`}>
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))}
              {pageRows.length === 0 && (
                <tr>
                  <td colSpan={columns.length} className="px-4 py-10 text-center text-gray-500">
                    {emptyText}
                  </td>
                </tr>
              )}
            </tbody>
          )}
        </table>
      </div>

      {!loading && totalCount > pageSize && (
        <div className="px-4 py-3 border-t border-gray-200 flex items-center justify-between text-sm text-gray-600">
          <span>
            Page {currentPage} of {totalPages} ({totalCount} total)
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => handlePageClick(currentPage - 1)}
              disabled={currentPage <= 1}
              className="px-3 py-1 border border-gray-300 rounded-lg disabled:opacity-40 hover:bg-gray-50"
            >
              Prev
            </button>
            <button
              type="button"
              onClick={() => handlePageClick(currentPage + 1)}
              disabled={currentPage >= totalPages}
              className="px-3 py-1 border border-gray-300 rounded-lg disabled:opacity-40 hover:bg-gray-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
