import { Loader2 } from 'lucide-react'

export default function SpinnerView({ label = 'Loading…' }: { label?: string }) {
  return (
    <div
      className="flex items-center justify-center gap-2 p-8 text-sm text-slate-500"
      role="status"
    >
      <Loader2 className="animate-spin" size={18} /> {label}
    </div>
  )
}
