import { useEffect } from 'react'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { validatePlatform } from '@/lib/warframe/platform'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { Platform } from '@/lib/warframe/api'

const platforms: { label: string; value: Platform }[] = [
  { label: 'PC', value: 'pc' },
  { label: 'PS4', value: 'ps4' },
  { label: 'Xbox', value: 'xb1' },
  { label: 'Switch', value: 'swi' },
]

export function PlatformSelect() {
  const navigate = useNavigate()
  const search: {platform?: string} = useSearch({ strict: false })
  const platform = validatePlatform(search.platform ?? null)
  const value = platform

  useEffect(() => {
    if (search.platform) return
    const saved = validatePlatform(localStorage.getItem('platform'))

    if (saved !== 'pc') {
      void navigate({ to: '.', search: (current) => ({ ...current, platform: saved }), replace: true })
    }
  }, [navigate, search.platform])

  const onChange = (next: Platform) => {
    localStorage.setItem('platform', next)
    void navigate({ to: '.', search: (current) => ({ ...current, platform: next }), replace: true })
  }

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label="Platform" className="h-10 w-auto min-w-[4.5rem] border-border bg-card text-foreground">
        <SelectValue placeholder="Platform" />
      </SelectTrigger>
      <SelectContent className="dark border-border bg-card text-foreground">
        {platforms.map((p) => (
          <SelectItem key={p.value} value={p.value}>
            {p.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

