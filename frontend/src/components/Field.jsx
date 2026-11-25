/** Rótulo + controle + mensagem de erro do campo. */
export default function Field({ label, error, hint, children, className = '' }) {
  return (
    <label className={`block text-sm ${className}`}>
      <span className="mb-1 block font-bold text-stone-700">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-stone-500">{hint}</span>}
      {error && (
        <span role="alert" className="mt-1 block text-xs font-semibold text-rose-700">
          {error}
        </span>
      )}
    </label>
  )
}
