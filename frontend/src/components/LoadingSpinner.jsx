import { useEffect, useState } from 'react'

/** Indicador de carregamento. Após 5 s avisa que o servidor gratuito pode estar acordando. */
export default function LoadingSpinner({ label = 'Carregando…' }) {
  const [demorando, setDemorando] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setDemorando(true), 5000)
    return () => clearTimeout(t)
  }, [])

  return (
    <div role="status" aria-live="polite" className="flex flex-col items-center gap-3 py-12 text-stone-600">
      <span className="h-9 w-9 animate-spin rounded-full border-4 border-rose-200 border-t-rose-500" />
      <span className="text-sm font-semibold">{label}</span>
      {demorando && (
        <span className="max-w-sm text-center text-xs text-stone-500">
          Servidor iniciando, aguarde… Na hospedagem gratuita a primeira requisição pode levar até 1 minuto.
        </span>
      )}
    </div>
  )
}
