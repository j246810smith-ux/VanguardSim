/**
 * Deck builder (blueprint DECK_BUILDER_SPEC, DECISIONS D-022), laid out like Dear Days 2's deck
 * edit (user's request, 2026-11-03): the whole deck as cards on the left (main deck sorted by
 * grade, and the G deck for the G era, D-034), the card pool on the right with a search that
 * narrows as you type (Enter adds the top card, Esc clears). Save / load / import / export /
 * sleeve & mat / test hand as before.
 */
import { share } from '../game/triggerRatio';
import { useDeferredValue, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { exportDeck, parseDeck } from '../../../src/decks/text';
import {
  maxCopiesOf,
  PLAY_FORMATS,
  cardLegalIn,
  G_SETS,
  OU_LIST,
  ouEntryOf,
  validateDeck,
  type CardDefinition,
  type DeckList,
  type FormatKey,
} from '../../../src/engine';
import {
  deleteDeck,
  formatOfSaved,
  loadDecks,
  newDeckId,
  saveAllDecks,
  saveDeck,
  type SavedDeck,
} from '../decks/storage';
import { applyMerge, backupFileName, backupText, planMerge, readBackup } from '../decks/backup';
import { buildIndex, search, type SearchEntry } from '../decks/search';
import { clanColor, ctx, metaOf } from '../engine';
import { CardView } from '../ui/CardView';
import { Num } from '../ui/Num';
import { playmatOf, sleeveLook } from '../cosmetics';
import { useSettings } from '../settings';
import { PlaymatPicker, SleevePicker } from '../ui/CosmeticPickers';
import { useConfirm } from '../ui/ConfirmDialog';
import { Button, Dialog, IconButton, Select, TextField } from '../ui/kit';
import { Search, X } from 'lucide-react';
import { useBackHandler } from '../android/back';
import { nativeFiles } from '../android/native';
import { PAD_INSPECT_EVENT, type PadInspectDetail } from '../input/ControllerLayer';
import { isCoarsePointer, useLongPress } from '../ui/useLongPress';

type Pool = { defs: CardDefinition[]; index: SearchEntry[] };
/** The card pool of each format (Classic: BT01–BT17 and side sets; G era: those plus G sets). */
const POOLS = Object.fromEntries(
  (Object.keys(PLAY_FORMATS) as FormatKey[]).map((key) => {
    const rules = PLAY_FORMATS[key].format;
    const defs = ctx.registry
      .all()
      .filter((d) => cardLegalIn(d, rules))
      .sort((a, b) => a.id.localeCompare(b.id));
    return [key, { defs, index: buildIndex(defs) }];
  }),
) as Record<FormatKey, Pool>;
const ALL_DEFS = POOLS.g.defs;
const SETS = [...new Set(ALL_DEFS.map((d) => d.set))];
const CLANS = [...new Set(ALL_DEFS.map((d) => d.clan))].filter((c) => c && c !== '-').sort();
const RARITIES = [
  ...new Set(ALL_DEFS.map((d) => metaOf(d.id)?.rarity ?? '').filter(Boolean)),
].sort();
/** How many pool cards are drawn at once (more on "Show more"), so typing stays instant. */
export const PAGE = 140;

interface Filters {
  set: string;
  clan: string;
  grade: string;
  trigger: string;
  type: string;
  power: string;
  rarity: string;
}
const NO_FILTERS: Filters = {
  set: '',
  clan: '',
  grade: '',
  trigger: '',
  type: '',
  power: '',
  rarity: '',
};

/** The set filter's OU view (six-workstream brief W1): cards on the OU list, in any set. */
export const OU_VIEW = '__OU__';

function matches(d: CardDefinition, f: Filters): boolean {
  if (f.set === OU_VIEW) {
    if (!ouEntryOf(d.id)) return false;
  } else if (f.set && d.set !== f.set) return false;
  if (f.clan && d.clan !== f.clan) return false;
  if (f.grade && d.grade !== Number(f.grade)) return false;
  if (f.trigger === 'none' && d.trigger !== null) return false;
  if (f.trigger && f.trigger !== 'none' && d.trigger !== f.trigger) return false;
  if (f.type === 'normal' && d.cardType !== 'normal_unit') return false;
  if (f.type === 'trigger' && d.cardType !== 'trigger_unit') return false;
  if (f.type === 'g_unit' && d.cardType !== 'g_unit') return false;
  if (f.type === 'sentinel' && !d.sentinel) return false;
  if (f.power && d.power < Number(f.power)) return false;
  if (f.rarity && metaOf(d.id)?.rarity !== f.rarity) return false;
  return true;
}

const shuffle = <T,>(items: readonly T[]): T[] => {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
};

/** Deck order on screen: grade 4 → 0, triggers after the other grade 0 cards, then by number. */
const deckOrder = (a: string, b: string) => {
  const x = ctx.registry.get(a);
  const y = ctx.registry.get(b);
  return y.grade - x.grade || Number(!!x.trigger) - Number(!!y.trigger) || a.localeCompare(b);
};

/** Name A–Z; the printings of one name stay together in set order. */
const byName = (a: SearchEntry, b: SearchEntry) =>
  a.def.name.localeCompare(b.def.name) || a.def.id.localeCompare(b.def.id);

type Modal =
  /** B6: `list` is the sequence previous/next step through (the search results, or the deck) */
  | { kind: 'details'; id: string; list: readonly string[] }
  | { kind: 'load' }
  | { kind: 'import'; text: string; problems: readonly string[] }
  | { kind: 'export'; text: string }
  | { kind: 'hand'; order: string[]; drawn: number }
  | { kind: 'sleeve' };

export function DeckBuilder({
  onBack,
  mode = 'edit',
  openDeck,
}: {
  onBack: () => void;
  /** A saved deck to open at once (a copy of a ready-built deck, prompt pack 2026-11-15, 3.7). */
  openDeck?: string;
  /** 'browse': the Card Database from the home screen, the card pool only (no deck to edit). */
  mode?: 'edit' | 'browse';
}) {
  const browse = mode === 'browse';
  const settings = useSettings();
  const [deckId, setDeckId] = useState<string | null>(null);
  const [name, setName] = useState('New deck');
  const [format, setFormat] = useState<FormatKey>('classic');
  /** This deck's sleeve and playmat (D-033); null: the defaults from Settings. */
  const [sleeve, setSleeve] = useState<string | null>(null);
  const [playmat, setPlaymat] = useState<string | null>(null);
  const [cards, setCards] = useState<string[]>([]);
  const [gDeck, setGDeck] = useState<string[]>([]);
  const [first, setFirst] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  /** Feedback brief 2026-12-11 item 8: 'name' groups same-name printings from different sets. */
  const [sortBy, setSortBy] = useState<'set' | 'name'>('set');
  const [limit, setLimit] = useState(PAGE);
  const [modal, setModal] = useState<Modal | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [saved, setSaved] = useState<SavedDeck[]>(loadDecks);
  const searchBox = useRef<HTMLInputElement>(null);
  const { ask, dialog } = useConfirm();
  const press = useLongPress();

  const rules = PLAY_FORMATS[format].format;
  const gEra = rules.maxGDeckSize.value > 0;
  const q = useDeferredValue(query);
  const shown = useMemo(() => {
    const hits = search(POOLS[format].index, q).filter((e) => matches(e.def, filters));
    return sortBy === 'name' ? [...hits].sort(byName) : hits;
  }, [format, q, filters, sortBy]);
  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const id of [...cards, ...gDeck]) m.set(id, (m.get(id) ?? 0) + 1);
    return m;
  }, [cards, gDeck]);
  const startingVanguard =
    first && cards.includes(first)
      ? first
      : (cards.find((id) => ctx.registry.get(id).grade === 0) ?? null);
  const deck: DeckList = {
    firstVanguard: startingVanguard ?? '',
    cards,
    ...(gDeck.length > 0 ? { gDeck } : {}),
  };
  const issues = validateDeck(deck, ctx.registry, rules);
  const defs = cards.map((id) => ctx.registry.get(id));
  const triggers = (t: string) => defs.filter((d) => d.trigger === t).length;
  const ofGrade = (g: number) => defs.filter((d) => d.grade === g).length;
  const triggerTotal = defs.filter((d) => d.trigger).length;
  const sortedMain = useMemo(() => [...cards].sort(deckOrder), [cards]);
  // B6: the sequences the card details step through, in the order on screen
  const uniqueMain = useMemo(() => [...new Set(sortedMain)], [sortedMain]);
  const shownIds = useMemo(() => shown.map((e) => e.def.id), [shown]);
  const sortedG = useMemo(() => [...gDeck].sort(), [gDeck]);
  const uniqueG = useMemo(() => [...new Set(sortedG)], [sortedG]);

  const flash = (message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 2200);
  };
  const sameName = (list: readonly string[], n: string) =>
    list.filter((x) => ctx.registry.get(x).name === n).length;
  // the latest lists, so several quick clicks before a re-render all count
  const latest = useRef({ cards, gDeck });
  latest.current = { cards, gDeck };
  const put = (next: { cards?: string[]; gDeck?: string[] }) => {
    latest.current = { ...latest.current, ...next };
    if (next.cards) setCards(next.cards);
    if (next.gDeck) setGDeck(next.gDeck);
    setDirty(true);
  };
  const add = (id: string) => {
    const d = ctx.registry.get(id);
    const now = latest.current;
    // a limit that depends on the deck (Aqua: six if every sentinel is Aqua) counts the new card too
    const max = maxCopiesOf(
      d,
      rules,
      [...now.cards, id].map((x) => ctx.registry.get(x)),
    );
    if (d.cardType === 'g_unit') {
      if (!gEra) return flash('G units go in a G era deck');
      if (sameName(now.gDeck, d.name) >= max)
        return flash(`At most ${max} copies of this card name`);
      if (now.gDeck.length >= rules.maxGDeckSize.value)
        return flash(`A G deck has at most ${rules.maxGDeckSize.value} cards`);
      put({ gDeck: [...now.gDeck, id] });
    } else {
      if (sameName(now.cards, d.name) >= max)
        return flash(`At most ${max} copies of this card name`);
      if (now.cards.length >= rules.deckSize.value)
        return flash(`A deck has ${rules.deckSize.value} cards`);
      put({ cards: [...now.cards, id] });
    }
  };
  const remove = (id: string) => {
    const g = ctx.registry.get(id).cardType === 'g_unit';
    const list = g ? latest.current.gDeck : latest.current.cards;
    const i = list.lastIndexOf(id);
    if (i < 0) return;
    const next = list.filter((_, k) => k !== i);
    put(g ? { gDeck: next } : { cards: next });
  };
  const changeFormat = (next: FormatKey) => {
    if (next === format) return;
    const apply = () => {
      setFormat(next);
      setLimit(PAGE);
      if (cards.length > 0 || gDeck.length > 0) setDirty(true);
    };
    if (PLAY_FORMATS[next].format.maxGDeckSize.value === 0 && gDeck.length > 0) {
      return ask('Original Era decks have no G deck. Remove the G deck?', 'Remove', () => {
        setGDeck([]);
        apply();
      });
    }
    apply();
  };
  const loadInto = (d: SavedDeck | null) => {
    setDeckId(d?.id ?? null);
    setName(d?.name ?? 'New deck');
    if (d) setFormat(formatOfSaved(d));
    setSleeve(d?.sleeve ?? null);
    setPlaymat(d?.playmat ?? null);
    setCards(d ? [...d.deck.cards] : []);
    setGDeck(d ? [...(d.deck.gDeck ?? [])] : []);
    setFirst(d?.deck.firstVanguard ?? null);
    setDirty(false);
    setModal(null);
  };
  // opened from a ready-built deck's "Edit the copy" (3.7): load that saved copy once
  const opened = useRef(false);
  useEffect(() => {
    if (opened.current || !openDeck) return;
    opened.current = true;
    const d = saved.find((x) => x.id === openDeck);
    if (d) loadInto(d);
  }, [openDeck, saved]);
  const save = (asCopy: boolean) => {
    const id = asCopy || !deckId ? newDeckId() : deckId;
    const entry: SavedDeck = {
      id,
      name: name.trim() || 'Untitled deck',
      deck,
      format,
      ...(sleeve ? { sleeve } : {}),
      ...(playmat ? { playmat } : {}),
      updated: Date.now(),
    };
    if (!saveDeck(entry)) return flash('Could not save (storage unavailable)');
    setDeckId(id);
    setDirty(false);
    setSaved(loadDecks());
    flash(issues.length ? 'Saved (not legal yet)' : 'Saved');
  };
  /** Runs `then` now, or after the player agrees to lose unsaved changes. */
  const discardThen = (then: () => void) =>
    dirty ? ask('Discard unsaved changes?', 'Discard', then) : then();
  // Android back (U6): close the open window first, then leave as "← Menu" does
  useBackHandler(() => {
    if (modal) setModal(null);
    else discardThen(onBack);
    return true;
  });
  /** U9: every saved deck in one file, kept outside the game (uninstalling wipes saved decks). */
  const backupInput = useRef<HTMLInputElement>(null);
  const exportAll = async () => {
    const now = new Date();
    const text = backupText(saved, ctx.registry, now);
    const done = `${saved.length} deck${saved.length === 1 ? '' : 's'} saved to a file`;
    // Android: a WebView does not download, so write the file and open the share sheet
    // (Drive, Files, e-mail…)
    const native = nativeFiles();
    if (native) {
      try {
        const { uri } = await native.fs.writeFile({
          path: backupFileName(now),
          data: text,
          directory: 'CACHE',
          encoding: 'utf8',
        });
        await native.share.share({ title: 'Vanguard Sim decks', url: uri });
        flash(done);
      } catch {
        // also when the player closes the share sheet without choosing anything
        flash('The decks were not shared');
      }
      return;
    }
    const blob = new Blob([text], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = backupFileName(now);
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    flash(done);
  };
  const importAll = async (file: File) => {
    const read = readBackup(await file.text());
    if (read.decks.length === 0) return flash(read.problems[0] ?? 'No decks in this file');
    const current = loadDecks();
    const plan = planMerge(current, read.decks);
    const finish = (replace: boolean) => {
      if (!saveAllDecks(applyMerge(current, plan, replace)))
        return flash('Could not save (storage unavailable)');
      setSaved(loadDecks());
      const n = plan.added.length + (replace ? plan.replacing.length : 0);
      flash(
        `${n} deck${n === 1 ? '' : 's'} imported${read.problems[0] ? ` · ${read.problems[0]}` : ''}`,
      );
    };
    if (plan.replacing.length === 0) return finish(false);
    const r = plan.replacing.length;
    ask(
      `${r} deck${r === 1 ? ' in the file is' : 's in the file are'} already saved here, with changes. Replace ${r === 1 ? 'it' : 'them'}?`,
      'Replace',
      () => finish(true),
    );
  };
  /** Right-click (mouse) or long press (touch): the card's details. */
  const details = (id: string, list: readonly string[]) =>
    press(() => setModal({ kind: 'details', id, list }));
  // controller (docs/CONTROLLER.md): "Card details" on the focused pool or deck card
  useEffect(() => {
    const onInspect = (e: Event) => {
      const defId = (e as CustomEvent<PadInspectDetail>).detail?.defId;
      if (defId) setModal({ kind: 'details', id: defId, list: shownIds });
    };
    window.addEventListener(PAD_INSPECT_EVENT, onInspect);
    return () => window.removeEventListener(PAD_INSPECT_EVENT, onInspect);
  }, [shownIds]);
  const pick = (k: keyof Filters) => (value: string) => {
    setFilters({ ...filters, [k]: value });
    setLimit(PAGE);
  };

  return (
    <div
      className={`builder dd ${browse ? 'browse' : ''}`}
      data-testid={browse ? 'card-database' : undefined}
    >
      <div className="builder-head">
        <Button onClick={() => discardThen(onBack)}>← Menu</Button>
        <h1>{browse ? 'CARD DATABASE' : 'DECK EDIT'}</h1>
        <div className="format-switch" data-testid="deck-format">
          {/* a dropdown: three tabs did not fit on a phone (the third hid under the deck panel,
              owner 2026-11-18) */}
          <Select
            ariaLabel="Format"
            testId="deck-format-select"
            value={format}
            onChange={(key) => changeFormat(key as FormatKey)}
            options={(Object.keys(PLAY_FORMATS) as FormatKey[]).map((key) => ({
              value: key,
              label: PLAY_FORMATS[key].label,
            }))}
          />
        </div>
        {!browse && (
          <TextField
            aria-label="Deck name"
            className="deck-name-field"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setDirty(true);
            }}
            data-testid="deck-name"
          />
        )}
        <span className="hint">
          {browse
            ? `${isCoarsePointer() ? 'Tap' : 'Click'} a card for its details`
            : isCoarsePointer()
              ? 'Tap a card to add or remove it · hold it for details'
              : 'Click a card to add or remove it · right-click for details'}
        </span>
      </div>

      <section className="dd-deck">
        <div className="dd-label">
          <b>MAIN DECK</b>
          <span className={cards.length === rules.deckSize.value ? 'ok' : 'bad'}>
            <Num value={cards.length} />/{rules.deckSize.value}
          </span>
          <span className={triggerTotal === rules.triggerCount.value ? 'ok' : 'bad'}>
            {triggerTotal}/{rules.triggerCount.value} triggers
          </span>
          <span
            data-testid="deck-trigger-ratio"
            title={`Of ${cards.length} cards: critical ${share(triggers('critical'), cards.length)}, draw ${share(triggers('draw'), cards.length)}, stand ${share(triggers('stand'), cards.length)}, heal ${share(triggers('heal'), cards.length)}`}
          >
            ★{triggers('critical')} · draw {triggers('draw')} · stand {triggers('stand')} · heal{' '}
            {triggers('heal')}
            {cards.length > 0 && ` (${Math.round((triggerTotal / cards.length) * 100)}% triggers)`}
          </span>
          <span>sentinels {defs.filter((d) => d.sentinel).length}</span>
          <span>
            G3 {ofGrade(3)} · G2 {ofGrade(2)} · G1 {ofGrade(1)} · G0 {ofGrade(0)}
          </span>
        </div>
        <div
          className={`dd-main ${gEra ? '' : 'tall'}`}
          data-testid="deck-list"
          data-nav-group="deck"
        >
          {sortedMain.map((id, i) => {
            const d = ctx.registry.get(id);
            const isFirst = id === startingVanguard && sortedMain.indexOf(id) === i;
            return (
              <div
                key={`${id}-${i}`}
                className={`dd-tile ${isFirst ? 'first' : ''}`}
                style={{ '--clan': clanColor(d.clan) } as CSSProperties}
                onClick={() => remove(id)}
                {...details(id, uniqueMain)}
                title={`${d.name} (click to remove)`}
                data-testid={`deck-card-${id}`}
                data-nav
                data-nav-inspect={id}
              >
                <CardView definitionId={id} width={84} height={122} />
                {d.grade === 0 && !d.trigger && (
                  <button
                    className={`star ${isFirst ? 'on' : ''}`}
                    title="Starting vanguard"
                    onClick={(e) => {
                      e.stopPropagation();
                      setFirst(id);
                      setDirty(true);
                    }}
                  >
                    ★
                  </button>
                )}
              </div>
            );
          })}
          {cards.length === 0 && (
            <div className="hint dd-empty">Click cards on the right to add them to your deck.</div>
          )}
        </div>
        {gEra && (
          <>
            <div className="dd-label">
              <b>G DECK</b>
              <span>
                <Num value={gDeck.length} />/{rules.maxGDeckSize.value}
              </span>
              <span className="hint">G units you click in the pool go here</span>
            </div>
            <div className="dd-g" data-testid="g-deck" data-nav-group="g-deck">
              {sortedG.map((id, i) => (
                <div
                  key={`${id}-${i}`}
                  className="dd-tile g"
                  onClick={() => remove(id)}
                  {...details(id, uniqueG)}
                  title={`${ctx.registry.get(id).name} (click to remove)`}
                  data-testid={`g-card-${id}`}
                  data-nav
                  data-nav-inspect={id}
                >
                  <CardView definitionId={id} width={54} height={79} />
                </div>
              ))}
              {Array.from({ length: rules.maxGDeckSize.value - gDeck.length }, (_, i) => (
                <div key={`empty-${i}`} className="dd-slot" />
              ))}
            </div>
          </>
        )}
        <div className="deck-issues" data-testid="deck-issues">
          {issues.length === 0 ? (
            <span className="ok">
              ✓ Legal {PLAY_FORMATS[format].label} deck · starting vanguard{' '}
              {startingVanguard && ctx.registry.get(startingVanguard).name}
            </span>
          ) : (
            issues.map((i) => <div key={i.message}>• {i.message}</div>)
          )}
        </div>
        <div className="deck-buttons">
          <Button variant="gold" onClick={() => save(false)} data-testid="save-deck">
            Save
          </Button>
          <Button onClick={() => save(true)}>Save copy</Button>
          <Button onClick={() => setModal({ kind: 'load' })}>Load…</Button>
          <Button
            onClick={() => setModal({ kind: 'sleeve' })}
            data-testid="deck-sleeve"
            title={`Sleeve: ${sleeve ? sleeveLook(sleeve).name : 'default'} · Playmat: ${
              playmat ? playmatOf(playmat).name : 'default'
            }`}
          >
            Sleeve &amp; mat…
          </Button>
          <Button onClick={() => discardThen(() => loadInto(null))}>New</Button>
          <Button onClick={() => setModal({ kind: 'import', text: '', problems: [] })}>
            Import…
          </Button>
          <Button
            onClick={() => setModal({ kind: 'export', text: exportDeck(name, deck, ctx.registry) })}
          >
            Export…
          </Button>
          <Button
            disabled={cards.length < 5}
            onClick={() => setModal({ kind: 'hand', order: shuffle(cards), drawn: 5 })}
          >
            Test hand
          </Button>
        </div>
      </section>

      <section className="dd-pool">
        <div className="dd-search">
          <TextField
            ref={searchBox}
            className="dd-search-field"
            icon={<Search size={20} />}
            aria-label="Search cards"
            autoFocus
            placeholder="Search: name, number (BT01/001), clan, race or text…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(PAGE);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setQuery('');
              if (e.key === 'Enter' && shown[0] && !browse) add(shown[0].def.id);
            }}
            data-testid="card-search"
          />
          {query && (
            <IconButton
              label="Clear the search"
              variant="ghost"
              onClick={() => {
                setQuery('');
                searchBox.current?.focus();
              }}
            >
              <X size={18} />
            </IconButton>
          )}
          <span className="hint" data-testid="pool-count">
            <Num value={shown.length} /> cards
          </span>
        </div>
        <div className="builder-filters" data-nav-group="filters">
          <Select
            className="filter"
            ariaLabel="Set"
            value={filters.set}
            onChange={pick('set')}
            options={[
              { value: '', label: 'All sets' },
              ...(POOLS[format].defs.some((d) => ouEntryOf(d.id))
                ? [{ value: OU_VIEW, label: `OU list v${OU_LIST.version} (Original Era Usable)` }]
                : []),
              ...SETS.filter((x) => POOLS[format].defs.some((d) => d.set === x)).map((x) => ({
                value: x,
                label: x,
              })),
            ]}
          />
          <Select
            className="filter"
            ariaLabel="Clan"
            value={filters.clan}
            onChange={pick('clan')}
            options={[
              { value: '', label: 'All clans' },
              ...CLANS.map((c) => ({ value: c, label: c })),
            ]}
          />
          <Select
            className="filter"
            ariaLabel="Grade"
            value={filters.grade}
            onChange={pick('grade')}
            options={[
              { value: '', label: 'Any grade' },
              ...[0, 1, 2, 3, 4].map((g) => ({ value: String(g), label: `Grade ${g}` })),
            ]}
          />
          <Select
            className="filter"
            ariaLabel="Trigger"
            value={filters.trigger}
            onChange={pick('trigger')}
            options={[
              { value: '', label: 'Any trigger' },
              { value: 'none', label: 'No trigger' },
              ...['critical', 'draw', 'stand', 'heal'].map((t) => ({ value: t, label: t })),
            ]}
          />
          <Select
            className="filter"
            ariaLabel="Card type"
            value={filters.type}
            onChange={pick('type')}
            options={[
              { value: '', label: 'Any type' },
              { value: 'normal', label: 'Normal unit' },
              { value: 'trigger', label: 'Trigger unit' },
              { value: 'sentinel', label: 'Sentinel' },
              ...(gEra ? [{ value: 'g_unit', label: 'G unit' }] : []),
            ]}
          />
          <Select
            className="filter"
            ariaLabel="Power"
            value={filters.power}
            onChange={pick('power')}
            options={[
              { value: '', label: 'Any power' },
              ...[5000, 6000, 7000, 8000, 9000, 10000, 11000].map((p) => ({
                value: String(p),
                label: `${p}+`,
              })),
            ]}
          />
          <Select
            className="filter"
            ariaLabel="Rarity"
            value={filters.rarity}
            onChange={pick('rarity')}
            options={[
              { value: '', label: 'Any rarity' },
              ...RARITIES.map((r) => ({ value: r, label: r })),
            ]}
          />
          <Select
            className="filter"
            ariaLabel="Sort"
            value={sortBy}
            onChange={(v) => setSortBy(v === 'name' ? 'name' : 'set')}
            options={[
              { value: 'set', label: 'Sort: set order' },
              { value: 'name', label: 'Sort: name (A–Z)' },
            ]}
          />
          <Button
            onClick={() => {
              setFilters(NO_FILTERS);
              setQuery('');
            }}
          >
            Clear
          </Button>
        </div>
        <div className="builder-pool" data-testid="card-pool" data-nav-group="pool">
          {shown.slice(0, limit).map(({ def: d }) => (
            <div
              key={d.id}
              className="pool-card"
              onClick={() =>
                browse ? setModal({ kind: 'details', id: d.id, list: shownIds }) : add(d.id)
              }
              {...details(d.id, shownIds)}
              data-testid={`pool-${d.id}`}
              data-nav
              data-nav-inspect={d.id}
            >
              <CardView definitionId={d.id} width={112} height={163} />
              {counts.has(d.id) && <span className="count-badge">{counts.get(d.id)}</span>}
              <div className="pool-name">{d.name}</div>
            </div>
          ))}
          {shown.length === 0 && <div className="hint">No cards match.</div>}
          {shown.length > limit && (
            <Button className="more" onClick={() => setLimit(limit + PAGE)}>
              Show more ({shown.length - limit} left)
            </Button>
          )}
        </div>
      </section>

      {modal?.kind === 'details' && (
        <DefinitionDetails
          id={modal.id}
          list={modal.list}
          onShow={(id) => setModal({ ...modal, id })}
          onClose={() => setModal(null)}
        />
      )}
      {modal?.kind === 'sleeve' && (
        <Dialog
          open
          onClose={() => setModal(null)}
          title="Sleeve"
          className="deck-dialog"
          description="Your card backs when you play this deck. Built-in sleeves are shown to an online opponent; your own images stay on this PC."
          actions={
            <Button variant="gold" onClick={() => setModal(null)}>
              Done
            </Button>
          }
        >
          <Button
            variant={sleeve === null ? 'primary' : 'default'}
            style={{ marginBottom: 8 }}
            onClick={() => {
              setSleeve(null);
              setDirty(true);
            }}
          >
            Use the default ({sleeveLook(settings.defaultSleeve).name})
          </Button>
          <SleevePicker
            value={sleeve ?? ''}
            onChange={(id) => {
              setSleeve(id);
              setDirty(true);
            }}
          />
          <h2 className="ui-dialog-title" style={{ marginTop: 16 }}>
            Playmat
          </h2>
          <Button
            variant={playmat === null ? 'primary' : 'default'}
            style={{ marginBottom: 8 }}
            onClick={() => {
              setPlaymat(null);
              setDirty(true);
            }}
          >
            Use the default ({playmatOf(settings.playmat).name})
          </Button>
          <PlaymatPicker
            value={playmat ?? ''}
            onChange={(id) => {
              setPlaymat(id);
              setDirty(true);
            }}
          />
        </Dialog>
      )}
      {modal?.kind === 'load' && (
        <Dialog
          open
          onClose={() => setModal(null)}
          title="Your decks"
          className="deck-dialog"
          actions={
            <>
              <Button
                disabled={saved.length === 0}
                onClick={() => void exportAll()}
                data-testid="export-all-decks"
              >
                Export all decks
              </Button>
              <Button onClick={() => backupInput.current?.click()} data-testid="import-decks">
                Import decks
              </Button>
              <input
                ref={backupInput}
                type="file"
                accept=".json,application/json"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (file) void importAll(file);
                }}
                data-testid="import-decks-file"
              />
              <Button onClick={() => setModal(null)}>Close</Button>
            </>
          }
        >
          {saved.length === 0 && <div className="hint">No saved decks yet.</div>}
          {saved.map((d) => {
            const f = formatOfSaved(d);
            const legal = validateDeck(d.deck, ctx.registry, PLAY_FORMATS[f].format).length === 0;
            return (
              <div key={d.id} className="saved-row">
                <b>{d.name}</b>
                <span className="hint">{PLAY_FORMATS[f].label}</span>
                <span className={legal ? 'ok' : 'bad'}>{legal ? 'legal' : 'not legal'}</span>
                <Button size="sm" onClick={() => discardThen(() => loadInto(d))}>
                  Load
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() =>
                    ask(`Delete "${d.name}"?`, 'Delete', () => {
                      deleteDeck(d.id);
                      setSaved(loadDecks());
                      if (d.id === deckId) setDeckId(null);
                    })
                  }
                  data-testid={`delete-deck-${d.id}`}
                >
                  Delete
                </Button>
              </div>
            );
          })}
        </Dialog>
      )}
      {modal?.kind === 'import' && (
        <Dialog
          open
          onClose={() => setModal(null)}
          title="Import a deck"
          className="deck-dialog"
          description={'Paste a deck list, one card per line, e.g. "4x BT01-001 Blaster Blade".'}
          actions={
            <>
              <Button
                variant="gold"
                onClick={() => {
                  const parsed = parseDeck(modal.text, ctx.registry);
                  if (parsed.deck.cards.length === 0)
                    return setModal({
                      ...modal,
                      problems: ['No cards found.', ...parsed.problems],
                    });
                  discardThen(() => {
                    setDeckId(null);
                    setName(parsed.name ?? 'Imported deck');
                    setCards([...parsed.deck.cards]);
                    setGDeck([...(parsed.deck.gDeck ?? [])]);
                    if ((parsed.deck.gDeck?.length ?? 0) > 0) setFormat('g');
                    setFirst(parsed.deck.firstVanguard || null);
                    setDirty(true);
                    setModal(
                      parsed.problems.length ? { ...modal, problems: parsed.problems } : null,
                    );
                    flash('Imported — save it to keep it');
                  });
                }}
              >
                Import
              </Button>
              <Button onClick={() => setModal(null)}>Close</Button>
            </>
          }
        >
          <textarea
            className="deck-text ui-textarea"
            aria-label="Deck list"
            value={modal.text}
            onChange={(e) => setModal({ ...modal, text: e.target.value })}
            data-testid="import-text"
          />
          {modal.problems.map((p) => (
            <div key={p} className="bad">
              {p}
            </div>
          ))}
        </Dialog>
      )}
      {modal?.kind === 'export' && (
        <Dialog
          open
          onClose={() => setModal(null)}
          title={`Export “${name}”`}
          className="deck-dialog"
          actions={
            <>
              <Button
                variant="gold"
                onClick={() =>
                  navigator.clipboard
                    .writeText(modal.text)
                    .then(() => flash('Copied'))
                    .catch(() => flash('Select the text and copy it'))
                }
              >
                Copy
              </Button>
              <a
                className="ui-btn"
                download={`${name.replace(/[^\w -]+/g, '') || 'deck'}.txt`}
                href={`data:text/plain;charset=utf-8,${encodeURIComponent(modal.text)}`}
              >
                Save as file
              </a>
              <Button onClick={() => setModal(null)}>Close</Button>
            </>
          }
        >
          <textarea
            className="deck-text ui-textarea"
            aria-label="Deck list"
            readOnly
            value={modal.text}
          />
        </Dialog>
      )}
      {modal?.kind === 'hand' && (
        <Dialog
          open
          onClose={() => setModal(null)}
          title={`Test hand (${modal.drawn} drawn)`}
          className="deck-dialog wide"
          actions={
            <>
              <Button
                variant="gold"
                disabled={modal.drawn >= modal.order.length}
                onClick={() => setModal({ ...modal, drawn: modal.drawn + 1 })}
              >
                Draw
              </Button>
              <Button onClick={() => setModal({ kind: 'hand', order: shuffle(cards), drawn: 5 })}>
                Shuffle again
              </Button>
              <Button onClick={() => setModal(null)}>Close</Button>
            </>
          }
        >
          <div className="test-hand">
            {modal.order.slice(0, modal.drawn).map((id, i) => (
              <CardView key={i} definitionId={id} width={130} height={189} />
            ))}
          </div>
        </Dialog>
      )}
      {dialog}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

/** A card's printed details (no game state). */
function DefinitionDetails({
  id,
  list,
  onShow,
  onClose,
}: {
  id: string;
  list: readonly string[];
  onShow: (id: string) => void;
  onClose: () => void;
}) {
  const d = ctx.registry.get(id);
  const meta = metaOf(id);
  // B6 (v0.32 feedback): previous / next through the same results, the panel stays open
  const at = list.indexOf(id);
  const step = (by: number) => {
    if (at < 0 || list.length < 2) return;
    onShow(list[(at + by + list.length) % list.length]!);
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'ArrowRight') step(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal details" onClick={(e) => e.stopPropagation()}>
        <CardView definitionId={id} width={350} height={511} />
        <div className="info">
          <h2>{d.name}</h2>
          <div className="num">
            {meta?.number ?? id} · {meta?.rarity || '—'} · {d.set}
          </div>
          <dl className="stats">
            <div>
              <dt>GRADE</dt>
              <dd>{d.grade}</dd>
            </div>
            <div>
              <dt>POWER</dt>
              <dd>{d.power}</dd>
            </div>
            <div>
              <dt>SHIELD</dt>
              <dd>{d.shield || '—'}</dd>
            </div>
            <div>
              <dt>CRITICAL</dt>
              <dd>{d.critical}</dd>
            </div>
            <div>
              <dt>CLAN</dt>
              <dd style={{ fontSize: 18 }}>{d.clan}</dd>
            </div>
            {/* the race, for race-based decks and skills (owner 2026-11-18; Card Details had it) */}
            <div>
              <dt>RACE</dt>
              <dd style={{ fontSize: 18 }} data-testid="details-race">
                {d.race ?? '—'}
              </dd>
            </div>
            <div>
              <dt>TRIGGER</dt>
              <dd style={{ fontSize: 18 }}>{d.trigger ? d.trigger.toUpperCase() : '—'}</dd>
            </div>
          </dl>
          <div className="skill-text">{d.text || 'No abilities.'}</div>
          <OuStatusLine id={id} set={d.set} />
          <div className="buttons" style={{ marginTop: 18, alignItems: 'center' }}>
            {list.length > 1 && at >= 0 && (
              <>
                <Button
                  onClick={() => step(-1)}
                  data-testid="details-prev"
                  aria-label="Previous card"
                >
                  ◀ Previous
                </Button>
                <span className="details-position" data-testid="details-position">
                  {at + 1} / {list.length}
                </span>
                <Button onClick={() => step(1)} data-testid="details-next" aria-label="Next card">
                  Next ▶
                </Button>
              </>
            )}
            <Button onClick={onClose}>Close</Button>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * A G era card's Original Era compatibility (six-workstream brief W1), read only: the OU list ships
 * with the game and is changed only in the repository (`npm run ou`), never by players.
 */
export function OuStatusLine({ id, set }: { id: string; set: string }) {
  if (!G_SETS.includes(set)) return null;
  const e = ouEntryOf(id);
  const text = !e
    ? 'Not on the OU list: G Era only.'
    : e.status === 'approved'
      ? `On the OU list (since v${e.since}): legal in Original Era — Expanded.`
      : e.status === 'proposed'
        ? `Proposed for the OU list (v${e.since}), awaiting review: G Era only for now.`
        : e.status === 'held'
          ? `Held out of the OU playtest pool (v${e.since}) for a later comparison test: G Era only for now.`
          : 'Reviewed and not on the OU list: G Era only.';
  return (
    <div className={`ou-status ${e?.status ?? 'none'}`} data-testid="ou-status">
      <b>Original Era compatibility (OU list v{OU_LIST.version}):</b> {text}
      {e?.notes && <div className="ou-notes">{e.notes}</div>}
    </div>
  );
}
