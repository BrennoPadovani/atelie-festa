import { STATUS } from '../utils/format'

export default function StatusBadge({ status }) {
  const info = STATUS[status] ?? { label: status, cls: 'bg-stone-100 text-stone-700 ring-stone-200' }
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ${info.cls}`}>
      {info.label}
    </span>
  )
}
