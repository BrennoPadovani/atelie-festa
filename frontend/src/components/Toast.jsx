import { useEffect } from 'react'

/** Aviso temporário. toast = { message, type: 'success' | 'error' } ou null. */
export default function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return undefined
    const t = setTimeout(onClose, 4500)
    return () => clearTimeout(t)
  }, [toast, onClose])

  if (!toast) return null
  const cor = toast.type === 'error' ? 'bg-rose-600' : 'bg-emerald-600'
  return (
    <div role="status" aria-live="polite" className={`fixed bottom-4 right-4 z-50 max-w-sm rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-lg ${cor}`}>
      {toast.message}
    </div>
  )
}
