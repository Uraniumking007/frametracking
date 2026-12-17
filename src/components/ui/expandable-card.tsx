import { useState, type ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { Expand } from 'lucide-react'
import { DeckPinControls } from '@/components/portal/DeckCustomizerBar'
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  isCardPinned,
  useDeckLayout,
  type DeckCardId,
} from '@/lib/store/deckLayoutStore'

type ExpandableCardProps = {
  title: string
  children: ReactNode
  expanded?: ReactNode
  inline?: boolean
  href?: string
  cardId?: DeckCardId
}

export function ExpandableCard({
  title,
  children,
  expanded,
  inline = false,
  href,
  cardId,
}: ExpandableCardProps) {
  const [open, setOpen] = useState(false)
  const { pinnedIds } = useDeckLayout()

  if (inline) return expanded ?? children

  const pinned = cardId ? isCardPinned(pinnedIds, cardId) : false

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <div
        className={`codex-panel flex flex-col ${pinned ? 'codex-panel-pinned' : ''}`}
        style={cardId ? { viewTransitionName: `deck-card-${cardId}` } : undefined}
        data-slot="expandable-card"
      >
        <div data-slot="expandable-preview" className="min-w-0 flex-1">
          {children}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/80 bg-background/40 px-4 py-2 text-xs">
          <DialogTrigger asChild>
            <button
              type="button"
              data-slot="expandable-details"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded px-1.5 py-1 font-hud text-[11px] font-semibold uppercase tracking-wider text-secondary-foreground transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
              aria-label={`Quick inspect ${title}`}
            >
              <Expand className="size-3.5" aria-hidden="true" />
              <span>Quick Inspect</span>
            </button>
          </DialogTrigger>
          <div className="flex items-center gap-3">
            {cardId && <DeckPinControls cardId={cardId} title={title} />}
            {href && (
              <Link
                to={href}
                search={(prev) => prev}
                className="font-hud text-[11px] font-semibold uppercase tracking-wider text-primary hover:underline"
              >
                Full Tracker →
              </Link>
            )}
          </div>
        </div>
      </div>

      <DialogContent
        aria-describedby={undefined}
        className="dark codex-panel flex max-h-[85dvh] flex-col gap-0 border-border bg-card p-0 text-foreground sm:max-w-4xl"
      >
        <DialogTitle className="font-display border-b border-border px-5 py-4 pr-12 text-lg tracking-wide">
          {title}
        </DialogTitle>
        <div className="scroll-region-bounded min-h-0 p-5">
          {expanded ?? children}
        </div>
      </DialogContent>
    </Dialog>
  )
}
