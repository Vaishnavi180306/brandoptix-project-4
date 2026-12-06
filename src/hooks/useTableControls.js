import { useMemo, useState } from "react";

// Search, sort and pagination for any table. Pass the rows, the column
// definitions (a column with `sortValue` is sortable) and a search function.
export function useTableControls(rows, columns, { searchText, pageSize = 10 }) {
  const [query, setQueryState] = useState("");
  const [sort, setSort] = useState(null); // { key, dir: "asc" | "desc" }
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const text = query.trim().toLowerCase();
    if (!text) return rows;
    return rows.filter((row) => searchText(row).toLowerCase().includes(text));
  }, [rows, query, searchText]);

  const sorted = useMemo(() => {
    if (!sort) return filtered;
    const column = columns.find((c) => c.key === sort.key);
    if (!column || !column.sortValue) return filtered;
    const direction = sort.dir === "asc" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const x = column.sortValue(a);
      const y = column.sortValue(b);
      return typeof x === "string" ? x.localeCompare(y) * direction : (x - y) * direction;
    });
  }, [filtered, sort, columns]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageRows = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  function setQuery(value) {
    setQueryState(value);
    setPage(1);
  }

  function toggleSort(key) {
    setSort((current) =>
      current && current.key === key
        ? { key, dir: current.dir === "asc" ? "desc" : "asc" }
        : { key, dir: "asc" }
    );
    setPage(1);
  }

  return {
    query,
    setQuery,
    sort,
    toggleSort,
    page: currentPage,
    setPage,
    totalPages,
    totalItems: sorted.length,
    pageSize,
    pageRows,
  };
}
