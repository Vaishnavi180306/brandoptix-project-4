export default function EmptyState({ title, message, action }) {
  return (
    <div className="state-box">
      <h2>{title}</h2>
      <p>{message}</p>
      {action}
    </div>
  );
}
