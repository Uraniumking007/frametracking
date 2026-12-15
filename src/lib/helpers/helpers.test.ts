import { describe, expect, it } from 'vitest'
import { resolveNodeLabel } from './helpers'

describe('resolveNodeLabel', () => {
  it('looks up a normalized node code and preserves readable locations', async () => {
    await expect(resolveNodeLabel(' solnode064 ')).resolves.toBe('Umbriel (Uranus)')
    await expect(resolveNodeLabel('Umbriel (Uranus)')).resolves.toBe('Umbriel (Uranus)')
  })

  it('uses location fallbacks when a live node has no published name', async () => {
    await expect(resolveNodeLabel('TauNode99999')).resolves.toBe('Unknown Tau location')
    await expect(resolveNodeLabel('SolNode0')).resolves.toBe('Unknown location')
    await expect(resolveNodeLabel('HexNode99999')).resolves.toBe('Unknown Höllvania location')
  })

  it.each([
    ['TauNode102', 'Assassination (Fornax)'],
    ['TauNode104', 'Void Cascade (Fornax)'],
    ['TauNode112', 'Mayhem (Fornax)'],
    ['TauNode120', 'Racket (Fornax)'],
    ['TauNode122', 'Spy (Fornax)'],
    ['TauNode124', 'Survival (Fornax)'],
    ['TauNode151', 'Olivine (Perita)'],
    ['TauNode152', 'Ooid (Perita)'],
    ['TauNode153', 'Garnet (Perita)'],
    ['TauNode154', 'Silica (Perita)'],
    ['TauNode155', 'Coral (Perita)'],
    ['TauNode156', 'Basalt (Perita)'],
  ])('resolves the Tau mission node %s', async (node, label) => {
    await expect(resolveNodeLabel(node)).resolves.toBe(label)
  })
})
