import {safeText} from './mission-labels'

export type SolNodeEntry = { value: string; enemy?: string; type?: string }

export async function fetchSolNodes(): Promise<Partial<Record<string, SolNodeEntry>>> {
  const { default: nodes } = await import('@/data/nodes.json')

  return nodes
}

export async function resolveNodeLabel(code?: string | SolNodeEntry | null): Promise<string> {
  const raw = safeText(code)?.trim()

  if (!raw) return 'Unknown location'

  const normalized = normalizeNodeCode(raw)
  const nodes = await fetchSolNodes()
  const label = nodes[normalized]?.value || nodes[raw]?.value
  const isNodeCode = /^[a-z]*node[A-Za-z0-9_]*\d+$/i

  if (label && !isNodeCode.test(label)) return label

  if (/^TauNode/i.test(raw)) return 'Unknown Tau location'

  if (/^HexNode/i.test(raw)) return 'Unknown Höllvania location'

  if (isNodeCode.test(raw)) return 'Unknown location'

  return raw
}

export async function resolveNodeMeta(
  code?: any,
): Promise<{ enemy?: string; type?: string }> {
  const raw = safeText(code) ?? (code != null ? String(code) : '')

  if (!raw) return {}
  const normalized = normalizeNodeCode(raw)
  const dict = await fetchSolNodes()
  const entry = dict[normalized]

  if (!entry) return {}

  return { enemy: entry.enemy, type: entry.type }
}

export function normalizeNodeCode(input: string): string {
  let s = input.trim();
  // Fix common typo variations like "SoleNode" -> "SolNode"
  s = s.replace(/^SoleNode/i, "SolNode");
  // Normalize case: ensure proper capitalization for SolNode prefix
  s = s.replace(/^solnode/i, "SolNode");
  // Normalize HexNode prefix (case-insensitive)
  s = s.replace(/^hexnode/i, "HexNode");
  // Strip leading zeros from numeric suffix (e.g., SolNode000 -> SolNode0)
  const m = s.match(/^([A-Za-z]+)(\d+)$/);

  if (m) {
    const prefix = m[1];

    // Normalize prefix: capitalize first letter, lowercase the rest, then fix common patterns
    const normalizedPrefix =
      prefix.charAt(0).toUpperCase() + prefix.slice(1).toLowerCase();

    // Fix common node prefixes
    let fixedPrefix = normalizedPrefix;

    if (normalizedPrefix === "Solnode") {
      fixedPrefix = "SolNode";
    } else if (normalizedPrefix === "Hexnode") {
      fixedPrefix = "HexNode";
    }

    const num = String(parseInt(m[2], 10));

    return `${fixedPrefix}${num}`;
  }

  return s;
}
