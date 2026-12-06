export default function ErrorMessage({ message, onRetry }) {
  return (
    <div className="state-box error-box" role="alert">
      <h2>Could not load data</h2>
      <p>{message}</p>
      <button type="button" className="btn" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}
