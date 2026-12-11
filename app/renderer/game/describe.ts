/** Engine events → one readable log line each (presentation only; hidden information is not shown). */
import {
  HIDDEN,
  type GameEvent,
  type GameState,
  type InstanceId,
  type PlayerId,
} from '../../../src/engine';
import { ctx, ME } from '../engine';

export type LogTone = 'me' | 'opp' | 'neutral' | 'trigger' | 'hit' | 'turn';
export interface LogLine {
  readonly id: number;
  readonly text: string;
  readonly tone: LogTone;
}

const CIRCLE_NAMES: Record<string, string> = {
  vanguard: 'VC',
  front_left: 'front-left RC',
  back_left: 'back-left RC',
  back_center: 'back-centre RC',
  front_right: 'front-right RC',
  back_right: 'back-right RC',
};
export const circleName = (c: string) => CIRCLE_NAMES[c] ?? c;

/**
 * `seats`: names for both seats instead of "You" / "Opponent" (a CPU demonstration, v0.28:
 * "CPU 1" / "CPU 2").
 */
export function describe(
  s: GameState,
  e: GameEvent,
  seats: readonly [string, string] | null = null,
): { text: string; tone: LogTone } | null {
  const n = (id: InstanceId) => {
    const card = s.cards[id];
    // an online guest's view has cards it cannot see (D-032)
    return card && card.definitionId !== HIDDEN
      ? ctx.registry.get(card.definitionId).name
      : 'a card';
  };
  const who = (p: PlayerId) => (seats ? seats[p] : p === ME ? 'You' : 'Opponent');
  const tone = (p: PlayerId): LogTone => (p === ME ? 'me' : 'opp');
  switch (e.type) {
    case 'GAME_CREATED':
      // v0.28: the seed is shown so a deal can be replayed (Game Setup → Seed)
      return { text: `Game seed: ${e.seed}`, tone: 'neutral' };
    case 'TURN_STARTED':
      return {
        text: `Turn ${e.turn} — ${seats ? seats[e.player] : e.player === ME ? 'your turn' : "opponent's turn"}`,
        tone: 'turn',
      };
    case 'MULLIGAN':
      return {
        text: `${who(e.player)} redrew ${e.count} card${e.count === 1 ? '' : 's'}`,
        tone: tone(e.player),
      };
    case 'UNIT_RIDDEN':
      return {
        text: `${who(e.player)} ${e.superior ? 'superior ' : ''}rode ${n(e.instanceId)}`,
        tone: tone(e.player),
      };
    case 'UNIT_CALLED':
      return {
        text: `${who(e.player)} ${e.superior ? 'superior ' : ''}called ${n(e.instanceId)} to ${circleName(e.circle)}`,
        tone: tone(e.player),
      };
    case 'ATTACK_DECLARED':
      return {
        // a legion attacks as both cards; a multi-target attack names every unit it battles
        text: `${n(e.attacker)}${e.attackerMate ? ` & ${n(e.attackerMate)}` : ''} attacks ${[
          e.target,
          ...(e.extraTargets ?? []),
        ]
          .map(n)
          .join(', ')}${e.booster ? ` (boosted by ${n(e.booster)})` : ''}`,
        tone: tone(e.player),
      };
    case 'GUARDIAN_CALLED':
      return { text: `${who(e.player)} guarded with ${n(e.instanceId)}`, tone: tone(e.player) };
    case 'INTERCEPTED':
      return { text: `${who(e.player)} intercepted with ${n(e.instanceId)}`, tone: tone(e.player) };
    case 'CHECK_REVEALED':
      return {
        text: `${e.check === 'drive' ? 'Drive' : 'Damage'} check: ${
          e.definitionId && ctx.registry.has(e.definitionId)
            ? ctx.registry.get(e.definitionId).name
            : n(e.instanceId)
        }${
          e.trigger
            ? e.active
              ? ` — ${e.trigger.toUpperCase()} TRIGGER!`
              : ` (${e.trigger}, no effect)`
            : ''
        }`,
        tone: e.trigger && e.active ? 'trigger' : 'neutral',
      };
    case 'ATTACK_RESOLVED':
      return {
        text: `${e.attackPower} vs ${e.defensePower} — ${e.hit ? 'HIT' : 'no hit'}`,
        tone: e.hit ? 'hit' : 'neutral',
      };
    case 'DAMAGE_DEALT':
      return { text: `${who(e.player)} took ${e.amount} damage`, tone: 'hit' };
    case 'ABILITY_RESOLVING':
      return {
        text: `${n(e.source)}: ${e.kind === 'ACT' ? 'activated' : 'ability'}`,
        tone: tone(e.master),
      };
    case 'ABILITY_FIZZLED':
      return { text: `Ability had no effect (${e.reason})`, tone: 'neutral' };
    case 'CARD_MOVED':
      if (e.reason === 'retire' && e.from.zone === 'circle')
        return { text: `${n(e.instanceId)} retired`, tone: 'neutral' };
      if (e.reason === 'heal')
        return { text: `${who(e.to.player)} healed ${n(e.instanceId)}`, tone: 'trigger' };
      if (e.reason === 'draw' && e.to.player === ME)
        return { text: `${seats ? seats[ME] : 'You'} drew ${n(e.instanceId)}`, tone: 'me' };
      if (e.to.zone === 'deck' && (e.reason === 'effect' || e.reason === 'cost')) {
        // the opponent's cards from a hidden zone (their hand or deck) stay unnamed
        const hidden = e.to.player !== ME && (e.from.zone === 'hand' || e.from.zone === 'deck');
        const card = hidden ? 'a card' : n(e.instanceId);
        const deck = e.to.player === ME ? 'your deck' : 'their deck';
        const where = e.position ? `on the ${e.position} of ${deck}` : `into ${deck}`;
        return {
          text: `${who(e.to.player)} put ${card} ${where}`,
          tone: tone(e.to.player),
        };
      }
      return null;
    case 'NAME_DECLARED':
      return { text: `${who(e.player)} declared "${e.name}"`, tone: tone(e.player) };
    case 'CARDS_REVEALED':
      return e.instanceIds.length > 0
        ? {
            text: `${who(e.player)} revealed ${e.instanceIds.map(n).join(', ')}`,
            tone: tone(e.player),
          }
        : null;
    case 'CARD_LOCKED':
      return { text: `${n(e.instanceId)} was locked`, tone: tone(e.player) };
    case 'CARD_UNLOCKED':
      return { text: `${n(e.instanceId)} was unlocked`, tone: tone(e.player) };
    case 'CARD_DELETED':
      return { text: `${n(e.instanceId)} was deleted`, tone: tone(e.player) };
    case 'CARD_UNDELETED':
      return { text: `${n(e.instanceId)} is no longer deleted`, tone: tone(e.player) };
    case 'DOMINATED':
      return {
        text: `${who(e.player)} dominated ${e.instanceIds.map(n).join(', ')}`,
        tone: tone(e.player),
      };
    case 'LEGION':
      return { text: `${who(e.player)}: LEGION! ${n(e.leader)} + ${n(e.mate)}`, tone: 'trigger' };
    case 'GAME_ENDED':
      return {
        text:
          e.winner === null
            ? 'Draw game'
            : seats
              ? `${seats[e.winner]} wins!`
              : e.winner === ME
                ? 'You win!'
                : 'You lose',
        tone: 'turn',
      };
    default:
      return null;
  }
}
