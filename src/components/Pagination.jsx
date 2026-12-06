export default function Pagination({ page, totalPages, totalItems, pageSize, onChange }) {
  if (totalItems === 0) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, totalItems);

  return (
    <nav className="pagination" aria-label="Pagination">
      <p>
        Showing {from}–{to} of {totalItems}
      </p>
      <div className="pagination-buttons">
        <button type="button" className="btn-outline" onClick={() => onChange(page - 1)} disabled={page <= 1}>
          Previous
        </button>
        <span aria-current="page">
          Page {page} of {totalPages}
        </span>
        <button type="button" className="btn-outline" onClick={() => onChange(page + 1)} disabled={page >= totalPages}>
          Next
        </button>
      </div>
    </nav>
  );
}
