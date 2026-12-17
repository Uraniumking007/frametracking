import { useState } from 'react'
import {
  ArrowUpToLine,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  Pin,
  RotateCcw,
  X,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DECK_CARD_CATALOG,
  deckLayoutActions,
  isCardPinned,
  useDeckLayout,
  type DeckCardId,
} from '@/lib/store/deckLayoutStore'

export function DeckPinControls({
  cardId,
  title,
}: {
  cardId: DeckCardId
  title: string
}) {
  const { pinnedIds } = useDeckLayout()
  const pinnedIndex = pinnedIds.indexOf(cardId)
  const isPinned = pinnedIndex !== -1

  return (
    <div className="flex items-center gap-1">
      {isPinned && (
        <span className="font-hud rounded border border-primary/45 bg-primary/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary">
          #{pinnedIndex + 1}
        </span>
      )}
      {isPinned && pinnedIds.length > 1 && (
        <>
          <button
            type="button"
            disabled={pinnedIndex === 0}
            aria-label={`Move ${title} earlier in Priority Deck`}
            onClick={() => deckLayoutActions.movePinned(cardId, 'earlier')}
            className="grid size-6 cursor-pointer place-items-center rounded border border-border bg-card text-secondary-foreground transition-colors hover:border-primary/60 hover:text-primary disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronUp className="size-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={pinnedIndex === pinnedIds.length - 1}
            aria-label={`Move ${title} later in Priority Deck`}
            onClick={() => deckLayoutActions.movePinned(cardId, 'later')}
            className="grid size-6 cursor-pointer place-items-center rounded border border-border bg-card text-secondary-foreground transition-colors hover:border-primary/60 hover:text-primary disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronDown className="size-3.5" aria-hidden="true" />
          </button>
        </>
      )}
      <button
        type="button"
        aria-pressed={isPinned}
        aria-label={`Pin ${title} to top`}
        onClick={() => deckLayoutActions.togglePin(cardId)}
        className={`inline-flex cursor-pointer items-center gap-1 rounded border px-2 py-0.5 font-hud text-[11px] font-semibold uppercase tracking-wider transition-colors focus-visible:outline-2 focus-visible:outline-ring ${
          isPinned
            ? 'border-primary bg-primary/20 text-primary'
            : 'border-border bg-card text-secondary-foreground hover:border-primary/60 hover:text-foreground'
        }`}
      >
        <Pin className="size-3" aria-hidden="true" />
        <span>Pin</span>
      </button>
    </div>
  )
}

function catalogLabel(id: DeckCardId): string {
  return DECK_CARD_CATALOG.find((item) => item.id === id)?.label ?? id
}

export function DeckCustomizerBar() {
  const { pinnedIds, lastAnnouncement } = useDeckLayout()
  const [open, setOpen] = useState(false)

  return (
    <section aria-label="Deck customization" className="mb-5">
      <output className="sr-only">{lastAnnouncement}</output>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card/85 px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <span className="codex-kicker">Deck Pinboard</span>
          <span className="text-secondary-foreground">
            {pinnedIds.length > 0
              ? `${pinnedIds.length} card${pinnedIds.length === 1 ? '' : 's'} pinned to Priority Deck`
              : 'Pin your preferred trackers to dock them at the top'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {pinnedIds.length > 0 && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => deckLayoutActions.clearPins()}
              className="h-7 gap-1 px-2 text-xs text-muted-foreground hover:text-foreground"
            >
              <RotateCcw className="size-3" aria-hidden="true" />
              <span>Clear Pins</span>
            </Button>
          )}
          <Button
            type="button"
            size="sm"
            variant={open ? 'default' : 'outline'}
            aria-expanded={open}
            onClick={() => setOpen((prev) => !prev)}
            className="h-7 gap-1.5 px-2.5 font-hud text-[11px] uppercase tracking-wider"
          >
            <LayoutGrid className="size-3.5" aria-hidden="true" />
            <span>{open ? 'Close Manager' : 'Customize Deck'}</span>
          </Button>
        </div>
      </div>

      {open && (
        <div className="codex-panel mt-3 space-y-4 p-4">
          {pinnedIds.length > 0 && (
            <div className="space-y-2 border-b border-border pb-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-hud text-xs font-semibold uppercase tracking-wider text-primary">
                  Priority Deck Order
                </h3>
                <span className="text-xs text-muted-foreground">
                  Reorder with arrows or promote to slot #1
                </span>
              </div>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {pinnedIds.map((id, idx) => (
                  <div
                    key={id}
                    className="flex items-center justify-between gap-2 rounded-md border border-primary/45 bg-primary/10 px-2.5 py-1.5"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <Badge
                        variant="outline"
                        className="border-primary/50 bg-background/70 px-1.5 py-0 font-hud text-[10px] text-primary"
                      >
                        #{idx + 1}
                      </Badge>
                      <span className="truncate text-xs font-semibold text-foreground">
                        {catalogLabel(id)}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        aria-label={`Promote ${catalogLabel(id)} to first`}
                        onClick={() => deckLayoutActions.promoteToFirst(id)}
                        className="grid size-6 cursor-pointer place-items-center rounded border border-border bg-card text-secondary-foreground hover:text-primary disabled:opacity-35"
                      >
                        <ArrowUpToLine className="size-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === 0}
                        aria-label={`Move ${catalogLabel(id)} earlier`}
                        onClick={() => deckLayoutActions.movePinned(id, 'earlier')}
                        className="grid size-6 cursor-pointer place-items-center rounded border border-border bg-card text-secondary-foreground hover:text-primary disabled:opacity-35"
                      >
                        <ChevronUp className="size-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === pinnedIds.length - 1}
                        aria-label={`Move ${catalogLabel(id)} later`}
                        onClick={() => deckLayoutActions.movePinned(id, 'later')}
                        className="grid size-6 cursor-pointer place-items-center rounded border border-border bg-card text-secondary-foreground hover:text-primary disabled:opacity-35"
                      >
                        <ChevronDown className="size-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Unpin ${catalogLabel(id)}`}
                        onClick={() => deckLayoutActions.togglePin(id)}
                        className="grid size-6 cursor-pointer place-items-center rounded border border-border bg-card text-muted-foreground hover:text-destructive-foreground"
                      >
                        <X className="size-3" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <p className="font-hud text-xs font-semibold uppercase tracking-wider text-secondary-foreground">
              All Command Deck Cards
            </p>
            <div className="pill-balance">
              {DECK_CARD_CATALOG.map((card) => {
                const pinned = isCardPinned(pinnedIds, card.id)

                return (
                  <button
                    key={card.id}
                    type="button"
                    aria-pressed={pinned}
                    onClick={() => deckLayoutActions.togglePin(card.id)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs transition-colors ${
                      pinned
                        ? 'border-primary bg-primary/15 font-medium text-primary'
                        : 'border-border bg-background/60 text-secondary-foreground hover:border-primary/50 hover:text-foreground'
                    }`}
                  >
                    <Pin className="size-3" aria-hidden="true" />
                    <span>{card.label}</span>
                    <span className="font-hud text-[10px] uppercase tracking-wider opacity-70">
                      {card.category}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
