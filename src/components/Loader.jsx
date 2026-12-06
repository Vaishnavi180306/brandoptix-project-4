export default function Loader() {
  return (
    <div role="status" aria-live="polite">
      <span className="visually-hidden">Loading data…</span>
      <div className="skeleton-stats" aria-hidden="true">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="skeleton-block" />
        ))}
      </div>
      <div className="skeleton-panel skeleton-block" aria-hidden="true" />
    </div>
  );
}
