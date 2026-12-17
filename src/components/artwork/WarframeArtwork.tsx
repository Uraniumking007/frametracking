import { useId } from 'react'

export type ArtworkScene =
  | 'astrolabe'
  | 'fissures'
  | 'archon'
  | 'cycles'
  | 'tactical'

function AstrolabeScene({ uid }: { uid: string }) {
  return (
    <g>
      <defs>
        <radialGradient id={`${uid}-glow`} cx="68%" cy="46%" r="54%">
          <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.34" />
          <stop offset="52%" stopColor="var(--void)" stopOpacity="0.14" />
          <stop offset="100%" stopColor="var(--background)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-lua`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f8edd1" />
          <stop offset="55%" stopColor="var(--primary)" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
      </defs>

      <rect width="920" height="220" fill={`url(#${uid}-glow)`} />

      <g opacity="0.22" stroke="var(--orokin)" strokeWidth="0.7">
        <line x1="260" y1="0" x2="260" y2="220" />
        <line x1="480" y1="0" x2="480" y2="220" />
        <line x1="700" y1="0" x2="700" y2="220" />
        <line x1="180" y1="55" x2="920" y2="55" />
        <line x1="180" y1="165" x2="920" y2="165" />
      </g>

      <g transform="translate(650 110)">
        <g className="astrolabe-orbit">
          <circle
            r="96"
            fill="none"
            stroke="var(--orokin)"
            strokeOpacity="0.4"
            strokeWidth="1"
            strokeDasharray="16 6 2 6"
          />
          <circle
            r="74"
            fill="none"
            stroke="var(--void)"
            strokeOpacity="0.35"
            strokeWidth="0.9"
            strokeDasharray="4 8"
          />
        </g>

        <ellipse
          rx="168"
          ry="34"
          transform="rotate(-14)"
          fill="none"
          stroke="var(--orokin)"
          strokeOpacity="0.45"
          strokeWidth="1.1"
        />
        <ellipse
          rx="132"
          ry="24"
          transform="rotate(22)"
          fill="none"
          stroke="var(--void)"
          strokeOpacity="0.38"
          strokeWidth="0.9"
        />

        <circle r="44" fill={`url(#${uid}-lua)`} />
        <path
          d="M-12 -42 L4 -14 L-10 4 L16 38 M14 -34 L4 -14 L26 -4"
          stroke="#fef3c7"
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
        />
        <polygon
          points="0,-58 5,-48 0,-42 -5,-48"
          fill="var(--orokin)"
        />
        <circle cx="-116" cy="-32" r="5" fill="var(--void)" />
        <circle cx="122" cy="24" r="7" fill="var(--primary)" />
      </g>

      <path
        fill="#0d1724"
        fillOpacity="0.72"
        d="M0 220 L210 164 L320 184 L445 142 L560 176 L705 130 L820 162 L920 124 V220 Z"
      />
      <path
        fill="#070c14"
        d="M0 220 L290 188 L475 204 L625 182 L735 162 L750 112 L764 164 L855 152 L920 140 V220 Z"
      />
      <rect x="748" y="128" width="4" height="36" fill="var(--primary)" opacity="0.85" />
    </g>
  )
}

function FissureRiftScene({ uid }: { uid: string }) {
  return (
    <g>
      <defs>
        <radialGradient id={`${uid}-rift`} cx="68%" cy="50%" r="55%">
          <stop offset="0%" stopColor="var(--void)" stopOpacity="0.4" />
          <stop offset="50%" stopColor="var(--steel)" stopOpacity="0.18" />
          <stop offset="100%" stopColor="var(--background)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-tear`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff7dc" />
          <stop offset="45%" stopColor="var(--primary)" />
          <stop offset="100%" stopColor="var(--void)" />
        </linearGradient>
      </defs>

      <rect width="920" height="220" fill={`url(#${uid}-rift)`} />

      <g transform="translate(665 110)">
        <g className="astrolabe-orbit">
          <circle
            r="84"
            fill="none"
            stroke="var(--primary)"
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeDasharray="24 6 4 6"
          />
          <circle
            r="62"
            fill="none"
            stroke="var(--void)"
            strokeOpacity="0.55"
            strokeWidth="1"
            strokeDasharray="10 5"
          />
        </g>

        <path
          d="M-16 -96 L12 -42 L-22 -8 L24 22 L-10 56 L18 98 L-4 50 L-36 16 L6 -18 L-28 -52 Z"
          fill={`url(#${uid}-tear)`}
          opacity="0.92"
        />
        <path
          d="M-95 -46 C-45 -18, 45 18, 95 46 M-110 38 C-48 8, 42 -14, 108 -40"
          stroke="var(--void)"
          strokeOpacity="0.6"
          strokeWidth="1.2"
          fill="none"
        />
        <polygon points="-76,-28 -64,-18 -72,-6 -84,-16" fill="var(--primary)" opacity="0.85" />
        <polygon points="78,18 92,28 80,40 68,26" fill="var(--void)" opacity="0.85" />
        <polygon points="56,-56 64,-44 52,-38 46,-50" fill="var(--steel)" opacity="0.8" />
      </g>
    </g>
  )
}

function ArchonShardScene({ uid }: { uid: string }) {
  return (
    <g>
      <defs>
        <radialGradient id={`${uid}-halo`} cx="72%" cy="50%" r="52%">
          <stop offset="0%" stopColor="var(--steel)" stopOpacity="0.34" />
          <stop offset="55%" stopColor="var(--primary)" stopOpacity="0.16" />
          <stop offset="100%" stopColor="var(--background)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-shard`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="50%" stopColor="var(--steel)" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </linearGradient>
      </defs>

      <rect width="920" height="220" fill={`url(#${uid}-halo)`} />

      <g transform="translate(675 110)">
        <g className="astrolabe-orbit">
          <circle
            r="88"
            fill="none"
            stroke="var(--orokin)"
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeDasharray="18 8 3 8"
          />
        </g>

        <path
          d="M-128 0 C-72 -62, 72 -62, 128 0 C72 62, -72 62, -128 0 Z"
          fill="none"
          stroke="var(--orokin)"
          strokeOpacity="0.6"
          strokeWidth="1.5"
        />
        <path
          d="M-92 -42 C-42 -84, 42 -84, 92 -42 M-92 42 C-42 84, 42 84, 92 42"
          fill="none"
          stroke="var(--steel)"
          strokeOpacity="0.5"
          strokeWidth="1.2"
        />

        <polygon
          points="0,-72 28,-16 18,62 0,78 -18,62 -28,-16"
          fill={`url(#${uid}-shard)`}
          stroke="#fef3c7"
          strokeWidth="1.1"
        />
        <polygon points="0,-72 28,-16 0,-4 -28,-16" fill="#fff3c4" fillOpacity="0.45" />
        <polygon points="0,-4 18,62 0,78" fill="#180a10" fillOpacity="0.35" />
      </g>
    </g>
  )
}

function CyclesHorologiumScene({ uid }: { uid: string }) {
  return (
    <g>
      <defs>
        <radialGradient id={`${uid}-sky`} cx="70%" cy="42%" r="56%">
          <stop offset="0%" stopColor="var(--void)" stopOpacity="0.28" />
          <stop offset="55%" stopColor="var(--primary)" stopOpacity="0.14" />
          <stop offset="100%" stopColor="var(--background)" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="920" height="220" fill={`url(#${uid}-sky)`} />

      <g transform="translate(650 96)">
        <g className="astrolabe-orbit">
          <circle
            r="76"
            fill="none"
            stroke="var(--orokin)"
            strokeOpacity="0.48"
            strokeWidth="1.2"
            strokeDasharray="12 5"
          />
        </g>

        <circle cx="-110" cy="-14" r="24" fill="var(--primary)" fillOpacity="0.88" />
        <circle cx="-102" cy="-18" r="20" fill="var(--card)" />

        <circle r="36" fill="var(--void)" fillOpacity="0.25" stroke="var(--void)" strokeWidth="1.4" />
        <polygon points="0,-24 18,0 0,24 -18,0" fill="var(--void)" fillOpacity="0.7" />

        <g transform="translate(115 4)">
          <circle r="22" fill="var(--steel)" fillOpacity="0.28" stroke="var(--steel)" strokeWidth="1.3" />
          <path d="M-12 -10 L12 10 M-12 10 L12 -10" stroke="var(--primary)" strokeWidth="1.4" />
        </g>
      </g>

      <path
        fill="#0d1724"
        fillOpacity="0.78"
        d="M0 220 L190 176 L350 194 L500 156 L660 184 L800 144 L920 172 V220 Z"
      />
    </g>
  )
}

function TacticalReticleScene({ uid }: { uid: string }) {
  return (
    <g>
      <defs>
        <radialGradient id={`${uid}-radar`} cx="70%" cy="50%" r="54%">
          <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.28" />
          <stop offset="65%" stopColor="var(--steel)" stopOpacity="0.1" />
          <stop offset="100%" stopColor="var(--background)" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="920" height="220" fill={`url(#${uid}-radar)`} />

      <g transform="translate(675 110)">
        <g className="astrolabe-orbit">
          <circle
            r="84"
            fill="none"
            stroke="var(--orokin)"
            strokeOpacity="0.45"
            strokeWidth="1.2"
            strokeDasharray="20 6 4 6"
          />
        </g>
        <circle r="54" fill="none" stroke="var(--steel)" strokeOpacity="0.55" strokeWidth="1.2" />
        <polygon
          points="0,-64 64,0 0,64 -64,0"
          fill="none"
          stroke="var(--primary)"
          strokeOpacity="0.42"
          strokeWidth="1.1"
        />
        <line x1="-112" y1="0" x2="112" y2="0" stroke="var(--orokin)" strokeOpacity="0.32" strokeWidth="0.9" />
        <line x1="0" y1="-98" x2="0" y2="98" stroke="var(--orokin)" strokeOpacity="0.32" strokeWidth="0.9" />
        <path
          d="M-36 42 L34 -42 L40 -36 L-30 48 Z M36 42 L-34 -42 L-40 -36 L30 48 Z"
          fill="var(--primary)"
          fillOpacity="0.72"
        />
      </g>
    </g>
  )
}

/**
 * Multi-layered Warframe SVG artwork scene scoped to the active tracker domain.
 */
export function TrackerArtworkScene({
  scene,
  className = 'pointer-events-none absolute inset-y-0 right-0 h-full w-auto max-w-none',
}: {
  scene: ArtworkScene
  className?: string
}) {
  const uid = useId().replace(/:/g, '')

  return (
    <svg aria-hidden="true" viewBox="0 0 920 220" className={className}>
      {scene === 'astrolabe' && <AstrolabeScene uid={uid} />}
      {scene === 'fissures' && <FissureRiftScene uid={uid} />}
      {scene === 'archon' && <ArchonShardScene uid={uid} />}
      {scene === 'cycles' && <CyclesHorologiumScene uid={uid} />}
      {scene === 'tactical' && <TacticalReticleScene uid={uid} />}
    </svg>
  )
}
