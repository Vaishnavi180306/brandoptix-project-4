// Label + input + error message wrapper for the form
export default function FormField({ id, label, error, hint, children }) {
  return (
    <div className={error ? "form-field has-error" : "form-field"}>
      <label htmlFor={id}>{label}</label>
      {children}
      {hint && !error && <p className="hint">{hint}</p>}
      {error && (
        <p className="field-error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}
