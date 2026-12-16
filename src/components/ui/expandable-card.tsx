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
          className="group relative [&_:is(a,button,input,label,select,summary,textarea):not([data-slot=expandable-details])]:relative [&_:is(a,button,input,label,select,summary,textarea):not([data-slot=expandable-details])]:z-10"
        >
          {children}
          <DialogTrigger asChild>
            <button
              type="button"
              data-slot="expandable-details"
              className="cursor-pointer after:absolute after:inset-0 m-2 rounded px-1 py-1 text-xs font-medium text-secondary-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2"
              aria-label={`View details for ${title}`}
            >
              View details <span aria-hidden="true">↗</span>
            </button>
          </DialogTrigger>
        </div>
      </div>
      <DialogContent
        aria-describedby={undefined}
        className="dark flex max-h-[85dvh] flex-col gap-0 border-border bg-card p-0 text-foreground sm:max-w-4xl"
      >
        <DialogTitle className="border-b border-border px-4 py-4 pr-12 text-base">
          {title}
        </DialogTitle>
        <div className="min-h-0 overflow-auto p-4">
          {expanded ?? children}
        </div>
      </DialogContent>
    </Dialog>
  )
}
