export default function ErrorAlert({ message, onRetry }) {
  if (!message) return null
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
      <span>{message}</span>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn btn-danger !py-1">
          Tentar novamente
        </button>
      )}
    </div>
  )
}
