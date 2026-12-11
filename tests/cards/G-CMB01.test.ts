/**
 * G-CMB01 "Vanguard & Deletor": every card with text is scripted (vanilla triggers aside), and
 * Deletor and Royal Paladin decks are played out by the basic AI.
 */
import { describe, expect, it } from 'vitest';
import { BasicController } from '../../src/ai/basicController';
import { runMatch } from '../../src/sim/runMatch';
import { checkZoneInvariant, validateDeck } from '../../src/engine';
import { gCtx } from '../fixtures/gEra';
import { maker } from '../fixtures/gSets';

const ctx = gCtx;

describe('G-CMB01', () => {
  it('every card with ability text is scripted', () => {
    const cards = ctx.registry.all().filter((d) => d.id.startsWith('G-CMB01-'));
    expect(cards).toHaveLength(45);
    expect(
      cards
        .filter(
          (d) =>
            d.text.trim() !== '' &&
            !/^\(You may only have up to four/.test(d.text.trim()) &&
            d.abilities.length === 0,
        )
        .map((d) => d.id),
    ).toEqual([]);
  });
});

describe('G-CMB01 decks played out by the basic AI', () => {
  it.each([
    [
      'Link Joker',
      ['G-CMB01-001'],
      ['G-CMB01-005', 'G-CMB01-008', 'G-CMB01-009', 'G-CMB01-021', 'G-CMB01-024'],
    ],
    [
      'Royal Paladin',
      ['G-CMB01-002'],
      ['G-CMB01-003', 'G-CMB01-004', 'G-CMB01-007', 'G-CMB01-016', 'G-CMB01-031'],
    ],
  ] as const)('%s', (clan, g, include) => {
    const deck = maker(clan, [...g], ctx)([...include]);
    for (const seed of [3, 11]) {
      const { finalState, truncated } = runMatch({ seed, decks: [deck, deck] }, ctx, [
        new BasicController(ctx),
        new BasicController(ctx),
      ]);
      expect(truncated).toBe(false);
      expect(checkZoneInvariant(finalState)).toEqual([]);
    }
  });
});

// Feedback brief 2026-12-11 item 7: the Japanese printings of the EN-only BT16 Deletors are the same
// cards, so they share the official English name and the deck limit counts them together.
describe('G-CMB01: the BT16 Deletors share one identity', () => {
  const pairs: [string, string][] = [
    ['G-CMB01-037', 'BT16-116EN'],
    ['G-CMB01-038', 'BT16-119EN'],
    ['G-CMB01-040', 'BT16-048EN'],
    ['G-CMB01-041', 'BT16-126EN'],
  ];
  it.each(pairs)('%s has the name of %s', (g, o) => {
    expect(gCtx.registry.get(g).name).toBe(gCtx.registry.get(o).name);
  });
  it('four of each printing is eight copies of one name: too many', () => {
    const filler = gCtx.registry
      .all()
      .filter((d) => d.clan === 'Link Joker' && d.cardType === 'normal_unit')
      .map((d) => d.id)
      .filter((id) => !pairs.flat().includes(id));
    const cards = [...Array<string>(4).fill('G-CMB01-037'), ...Array<string>(4).fill('BT16-116EN')];
    for (let i = 0; cards.length < 50; i++) cards.push(filler[Math.floor(i / 4) % filler.length]!);
    const issues = validateDeck(
      { firstVanguard: cards[0]!, cards },
      gCtx.registry,
      gCtx.format,
    ).filter((i) => i.code === 'TOO_MANY_COPIES');
    expect(issues.some((i) => i.message.includes('Penetrate Deletor, Iggy'))).toBe(true);
  });
});
