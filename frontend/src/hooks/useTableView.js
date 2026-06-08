import { useEffect, useMemo, useState } from 'react';
import { filterBySearch } from '../utils/search';

export const TABLE_PAGE_SIZE = 100;

export function useTableView(rows, pageSize = TABLE_PAGE_SIZE) {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const filtered = useMemo(() => filterBySearch(rows, query), [rows, query]);
  const total = rows?.length ?? 0;
  const count = filtered.length;
  const totalPages = Math.max(1, Math.ceil(count / pageSize));

  useEffect(() => { setPage(1); }, [query, total]);
  useEffect(() => { if (page > totalPages) setPage(totalPages); }, [page, totalPages]);

  const paged = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page, pageSize]);

  const rangeStart = count === 0 ? 0 : (page - 1) * pageSize + 1;
  const rangeEnd = Math.min(page * pageSize, count);

  return {
    query, setQuery, filtered, paged, total, count,
    page, setPage, totalPages, pageSize, rangeStart, rangeEnd,
  };
}
