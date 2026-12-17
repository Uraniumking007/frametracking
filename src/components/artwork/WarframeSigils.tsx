import { useId } from 'react'

export function BrandCrest({ className = 'size-9' }: { className?: string }) {
  const uid = useId().replace(/:/g, '')

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 64"
      fill="none"
      className={className}
    >
      <defs>
        <linearGradient
          id={`${uid}-gold`}
          x1="10"
          y1="8"
          x2="54"
          y2="56"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#f7df9d" />
          <stop offset="0.5" stopColor="#e5be67" />
          <stop offset="1" stopColor="#9e7426" />
        </linearGradient>
        <linearGradient
          id={`${uid}-void`}
          x1="32"
          y1="16"
          x2="32"
          y2="54"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#ccfbf1" />
          <stop offset="0.5" stopColor="var(--void)" />
          <stop offset="1" stopColor="var(--primary)" />
        </linearGradient>
      </defs>
      <polygon
        points="32,3 54,12 61,32 54,52 32,61 10,52 3,32 10,12"
        fill="var(--card)"
        stroke={`url(#${uid}-gold)`}
        strokeWidth="1.7"
      />
      <circle
        cx="32"
        cy="32"
        r="22.5"
        stroke="var(--orokin)"
        strokeOpacity="0.45"
        strokeWidth="1"
        strokeDasharray="6 4"
      />
      <circle
        cx="32"
        cy="32"
        r="15.5"
        stroke="var(--void)"
        strokeOpacity="0.32"
        strokeWidth="0.9"
      />
      <path
        d="M9 18 L24 26 L27 33 L15 29 L23 41 L25 49 L11 33 Z"
        fill={`url(#${uid}-void)`}
      />
      <path
        d="M55 18 L40 26 L37 33 L49 29 L41 41 L39 49 L53 33 Z"
        fill={`url(#${uid}-void)`}
      />
      <path
        d="M32 10 L35.5 22 L44 26 L35.5 30 L32 54 L28.5 30 L20 26 L28.5 22 Z"
        fill={`url(#${uid}-gold)`}
      />
      <polygon points="32,20 36,26 32,32 28,26" fill="var(--foreground)" />
    </svg>
  )
}

export function FactionSigil({
  faction,
  className = 'size-4',
}: {
  faction?: string
  className?: string
}) {
  const key = (faction ?? '').toLowerCase()

  if (key.includes('grineer') || key.includes('kuva')) {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        className={className}
      >
        <path
          d="M5 4L10 9L7 20L3 14L5 4Z M19 4L14 9L17 20L21 14L19 4Z"
          fill="currentColor"
          fillOpacity="0.88"
        />
        <polygon points="12,3 14,8 12,15 10,8" fill="currentColor" />
      </svg>
    )
  }

  if (key.includes('corpus')) {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        className={className}
      >
        <rect
          x="4"
          y="4"
          width="16"
          height="16"
          rx="1.5"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <polygon points="12,7 17,16 7,16" fill="currentColor" />
      </svg>
    )
  }

  if (key.includes('infested') || key.includes('infestation')) {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        className={className}
      >
        <path
          d="M12 3C9 7 9 11 12 14C15 11 15 7 12 3ZM4 13C7 12 10 14 11 19C7 19 5 17 4 13ZM20 13C17 12 14 14 13 19C17 19 19 17 20 13Z"
          fill="currentColor"
        />
      </svg>
    )
  }

  if (key.includes('narmer') || key.includes('archon') || key.includes('sentient')) {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        className={className}
      >
        <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.6" />
        <path
          d="M12 2L14 9L21 12L14 15L12 22L10 15L3 12L10 9Z"
          fill="currentColor"
        />
      </svg>
    )
  }

  if (key.includes('orokin') || key.includes('corrupted')) {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        className={className}
      >
        <path
          d="M12 2L15 8L21 10L15 12L12 22L9 12L3 10L9 8Z"
          stroke="currentColor"
          strokeWidth="1.6"
          fill="currentColor"
          fillOpacity="0.25"
        />
        <circle cx="12" cy="10" r="2.2" fill="currentColor" />
      </svg>
    )
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
    >
      <path
        d="M4 9L10 12L7 19L4 9ZM20 9L14 12L17 19L20 9ZM12 4L14.5 11L12 20L9.5 11L12 4Z"
        fill="currentColor"
      />
    </svg>
  )
}

const tierToneMap = new Map<string, string>([
  ['lith', '#cd8c52'],
  ['meso', '#b8c4d4'],
  ['neo', '#5eead4'],
  ['axi', '#e5be67'],
  ['requiem', '#f47280'],
  ['omnia', '#c084fc'],
])

export function RelicTierGlyph({
  tier,
  className = 'size-4',
}: {
  tier?: string
  className?: string
}) {
  const key = (tier ?? '').toLowerCase()
  const tone = tierToneMap.get(key) ?? 'var(--primary)'

  if (key === 'omnia') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        className={className}
        style={{ color: tone }}
      >
        <polygon
          points="12,2 21,12 12,22 3,12"
          stroke="currentColor"
          strokeWidth="1.6"
          fill="currentColor"
          fillOpacity="0.22"
        />
        <circle cx="12" cy="12" r="4" stroke="#5eead4" strokeWidth="1.4" />
        <circle cx="12" cy="12" r="1.5" fill="#e5be67" />
      </svg>
    )
  }

  if (key === 'requiem') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        className={className}
        style={{ color: tone }}
      >
        <path
          d="M12 3C16.5 6 19 9 19 12C19 15 16.5 18 12 21C7.5 18 5 15 5 12C5 9 7.5 6 12 3Z"
          stroke="currentColor"
          strokeWidth="1.6"
          fill="currentColor"
          fillOpacity="0.2"
        />
        <circle cx="12" cy="12" r="2.6" fill="currentColor" />
      </svg>
    )
  }

  if (key === 'axi') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        className={className}
        style={{ color: tone }}
      >
        <polygon
          points="12,2 15,8 22,12 15,16 12,22 9,16 2,12 9,8"
          stroke="currentColor"
          strokeWidth="1.5"
          fill="currentColor"
          fillOpacity="0.28"
        />
        <polygon points="12,7 15,12 12,17 9,12" fill="currentColor" />
      </svg>
    )
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      style={{ color: tone }}
    >
      <polygon
        points="12,3 19,8 17,18 12,21 7,18 5,8"
        stroke="currentColor"
        strokeWidth="1.6"
        fill="currentColor"
        fillOpacity="0.22"
      />
      <path d="M12 6V18M7 10L12 13L17 10" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  )
}

export function CyclePhaseGlyph({
  phase,
  className = 'size-4',
}: {
  phase?: string
  className?: string
}) {
  const key = (phase ?? '').toLowerCase()

  if (key === 'day' || key === 'warm') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        className={className}
      >
        <circle cx="12" cy="12" r="4.5" fill="currentColor" />
        <path
          d="M12 2V5M12 19V22M2 12H5M19 12H22M4.9 4.9L7.1 7.1M16.9 16.9L19.1 19.1M19.1 4.9L16.9 7.1M7.1 16.9L4.9 19.1"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    )
  }

  if (key === 'night' || key === 'cold') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        className={className}
      >
        <path
          d="M18.5 14.5A7 7 0 0 1 9.5 5.5A7 7 0 1 0 18.5 14.5Z"
          fill="currentColor"
          fillOpacity="0.25"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <circle cx="16.5" cy="7" r="1.2" fill="currentColor" />
      </svg>
    )
  }

  if (key === 'fass') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        className={className}
      >
        <path
          d="M12 3L16 9L13.5 13L18 19L12 16L6 19L10.5 13L8 9Z"
          fill="currentColor"
        />
      </svg>
    )
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
    >
      <circle cx="12" cy="12" r="7" stroke="currentColor" strokeWidth="1.6" />
      <polygon points="12,7 16,12 12,17 8,12" fill="currentColor" />
    </svg>
  )
}
