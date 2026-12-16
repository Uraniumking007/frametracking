import { useState } from 'react'
import type { ReactNode } from 'react'
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog'

type ExpandableCardProps = {
  title: string
  children: ReactNode
  expanded?: ReactNode
  inline?: boolean
}

export function ExpandableCard({ title, children, expanded, inline = false }: ExpandableCardProps) {
  const [open, setOpen] = useState(false)

  if (inline) return expanded ?? children

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <div className="relative min-w-0" data-slot="expandable-card">
        <div
          data-slot="expandable-preview"
          className="group cursor-pointer"
          onClick={(event) => {
            if (event.target instanceof Element && event.target.closest('a, button, input, label, select, summary, textarea')) return
            setOpen(true)
          }}
        >
          {children}
          <DialogTrigger asChild>
            <button
              type="button"
              data-slot="expandable-details"
              className="m-2 rounded px-1 py-1 text-xs font-medium text-slate-300 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2"
              aria-label={`View details for ${title}`}
            >
              View details <span aria-hidden="true">↗</span>
            </button>
          </DialogTrigger>
        </div>
      </div>
      <DialogContent
        aria-describedby={undefined}
        className="dark flex max-h-[85dvh] flex-col gap-0 border-slate-700 bg-slate-900 p-0 text-slate-100 sm:max-w-4xl"
      >
        <DialogTitle className="border-b border-slate-700 px-4 py-4 pr-12 text-base">
          {title}
        </DialogTitle>
        <div className="min-h-0 overflow-auto p-4">
          {expanded ?? children}
        </div>
      </DialogContent>
    </Dialog>
  )
}
