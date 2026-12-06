// Generic table. Each column: { key, header, render(row), sortValue?(row) }
export default function DataTable({ caption, columns, rows, rowKey, sort, onSort }) {
  function ariaSort(column) {
    if (!column.sortValue) return undefined;
    if (!sort || sort.key !== column.key) return "none";
    return sort.dir === "asc" ? "ascending" : "descending";
  }

  return (
    <div className="table-wrap" role="region" aria-label={caption} tabIndex={0}>
      <table>
        <caption className="visually-hidden">{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} scope="col" aria-sort={ariaSort(column)}>
                {column.sortValue ? (
                  <button type="button" className="sort-btn" onClick={() => onSort(column.key)}>
                    {column.header}
                    <span aria-hidden="true" className="sort-arrow">
                      {sort && sort.key === column.key ? (sort.dir === "asc" ? "▲" : "▼") : "↕"}
                    </span>
                  </button>
                ) : (
                  column.header
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)}>
              {columns.map((column) => (
                <td key={column.key}>{column.render(row)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
