import { useEffect, useMemo, useState } from 'react';
import { child, nodeAt, type Path } from '../lib/json';
import { fmtBig, I32, limitsFor, NEAR_LIMIT, cleanInt } from '../lib/limits';
import { BOARDS, NAME_FOR, SURFERS, WALLET } from '../lib/names';
import { useEditor } from '../state/editor';
import { IntInput, NumberField, PanelHead, Range, Toggle, UndoButton } from './controls';

const nearLimit = (v: bigint) =>
  v > NEAR_LIMIT ? 'Close to the maximum. Earning more in a run could push it over and break the number.' : null;
const CHIPS = [{ label: '+10K', add: 10000 }, { label: '+1M', add: 1000000 }, { label: 'Max', toMax: true }];

/* ---------------- Wallet ---------------- */
export function WalletPanel() {
  const { state } = useEditor();
  const inner = state.loaded!.save.inner;
  const arr = nodeAt(inner, ['wallet']);
  const items = arr?.t === 'a'
    ? arr.e.flatMap((item, i) => {
        const tag = child(item, 'dataTag');
        return tag?.t === 'v' && child(item, 'count') ? [{ i, tag: tag.raw }] : [];
      })
    : [];
  const present = new Set(items.map((x) => x.tag));
  const order = (tag: string) => { const k = WALLET.findIndex((w) => String(w.tag) === tag); return k < 0 ? 99 : k; };
  return (
    <>
      <PanelHead title="Wallet" desc="How much of each currency you have. The game can hold at most 2,147,483,647 of each, so you can't enter more than that." />
      <div className="grid">
        {[...items].sort((a, b) => order(a.tag) - order(b.tag)).map(({ i, tag }) => {
          const w = WALLET.find((x) => String(x.tag) === tag);
          return (
            <NumberField key={tag} path={['wallet', i, 'count']} label={w?.name ?? 'Other currency'}
              desc={w?.desc ?? `A currency this editor doesn't have a name for (ID ${tag}).`}
              min={0n} max={I32} chips={w ? CHIPS : undefined} warn={nearLimit} />
          );
        })}
        {WALLET.filter((w) => !present.has(String(w.tag))).map((w) => <MissingCurrency key={w.tag} tag={w.tag} name={w.name} desc={w.desc} />)}
      </div>
    </>
  );
}

/** A known currency that isn't in the save yet: setting a value appends a wallet entry. */
function MissingCurrency({ tag, name, desc }: { tag: number; name: string; desc: string }) {
  const { state, setAdd } = useEditor();
  const [text, setText] = useState(state.adds.get(tag) ?? '0');
  const [msg, setMsg] = useState<{ text: string; error: boolean } | null>(null);
  return (
    <div className={'field' + (state.adds.has(tag) ? ' changed' : '')}>
      <label className="l" htmlFor={'add-' + tag}>{name}</label>
      <div className="desc">{desc} Not in your save yet; set a value to add it.</div>
      <input id={'add-' + tag} className={'in num' + (msg?.error ? ' bad' : '')} inputMode="numeric" value={text} onChange={(e) => {
        const r = cleanInt(e.target.value, 0n, I32);
        setText(r.text);
        if (r.error !== undefined) return setMsg({ text: r.error, error: true });
        setMsg(r.note ? { text: r.note, error: false } : null);
        setAdd(tag, r.raw);
      }} />
      <Range min={0n} max={I32} />
      <div className="meta">{msg && <span className={'msg' + (msg.error ? '' : ' info')}>{msg.text}</span>}</div>
    </div>
  );
}

/* ---------------- Player ---------------- */
export function PlayerPanel() {
  const { orig } = useEditor();
  const fields: [string, string, string, bigint][] = [
    ['level', 'Player level', 'Your account level, shown on your profile. Very high levels may not display correctly in the game.', 1n],
    ['xp', 'XP', 'Experience points. Earning XP raises your player level.', 0n],
    ['fame', 'Fame', 'Your fame points.', 0n],
  ];
  return (
    <>
      <PanelHead title="Player" desc="Your account progress. Your name is shown at the top; you can change it under All values." />
      <div className="grid">
        {fields.filter(([k]) => /^-?\d+$/.test(orig([k]) ?? '')).map(([k, label, desc, min]) => (
          <NumberField key={k} path={[k]} label={label} desc={desc} min={min} max={I32} />
        ))}
      </div>
    </>
  );
}

/* ---------------- Surfers & boards ---------------- */
export function RosterPanel({ kind }: { kind: 'surfers' | 'boards' }) {
  const { state, isChanged, setUnlocked, setMany, undo } = useEditor();
  const isS = kind === 'surfers';
  const key = isS ? 'surferProfiles' : 'boardProfiles';
  const names = isS ? SURFERS : BOARDS;
  const arr = nodeAt(state.loaded!.save.inner, [key]);
  const items = arr?.t === 'a'
    ? arr.e.map((n, i) => {
        const id = child(n, 'id');
        const raw = id?.t === 'v' ? id.raw : '?';
        return { i, id: raw, name: names[raw] ?? (isS ? 'Unknown surfer' : 'Unknown board'), known: !!names[raw], base: [key, i] as Path };
      })
    : [];
  const fieldsOf = (base: Path) => ['isUnlocked', 'wasSeen', 'level', 'highScore'].map((f) => [...base, f]);
  const hasLevel = (base: Path) => nodeAt(state.loaded!.save.inner, [...base, 'level']) !== null;
  const cls = 'row' + (isS ? '' : ' boards');

  return (
    <>
      <PanelHead title={isS ? 'Surfers' : 'Boards'} desc={`${items.length} ${kind} in your save.`}>
        <button className="btn" type="button" onClick={() => setUnlocked(items.map((x) => ({ base: x.base, name: x.name })), true)}>Unlock all</button>
        <button className="btn" type="button" onClick={() => setMany(items.filter((x) => hasLevel(x.base))
          .map((x) => ({ path: [...x.base, 'level'], raw: '20', label: { main: x.name, sub: 'Level' } })))}>Set all to level 20</button>
      </PanelHead>
      <div className="legend">
        <div><b>Owned</b>{isS ? 'Unlocked means the surfer is yours to play.' : 'Unlocked means the board is yours to ride.'}</div>
        <div><b>Level</b>How far it's upgraded. 20 is the highest.</div>
        {isS && <div><b>High score</b>Your best score with that surfer.</div>}
      </div>
      <div className="roster">
        <div className={cls + ' head'}>
          <div>{isS ? 'Surfer' : 'Board'}</div><div>Owned</div><div>Level (1 to 20)</div>
          {isS && <div>High score (max {fmtBig(I32)})</div>}<div />
        </div>
        {items.map((x) => {
          const changed = fieldsOf(x.base).some(isChanged);
          const cell = (f: string, min: bigint, max: bigint, label: string) => {
            const path = [...x.base, f];
            if (nodeAt(state.loaded!.save.inner, path) === null) return <div className="cell" />;
            return (
              <div className={'cell' + (isChanged(path) ? ' changed' : '')}>
                <span className="mlabel">{f === 'level' ? 'Level (1 to 20)' : label}</span>
                <IntInput path={path} min={min} max={max} label={{ main: x.name, sub: label }} ariaLabel={`${x.name} ${label}`} />
              </div>
            );
          };
          return (
            <div key={x.i} className={cls + (changed ? ' changed' : '')}>
              <div className="name">{x.name}{!x.known && <small>ID {x.id}</small>}</div>
              <div className="cell">
                <Toggle path={[...x.base, 'isUnlocked']} on="Unlocked" off="Locked" label={x.name}
                  onToggle={(on) => setUnlocked([{ base: x.base, name: x.name }], on)} />
              </div>
              {cell('level', 1n, 20n, 'Level')}
              {isS && cell('highScore', 0n, I32, 'High score')}
              {changed ? <UndoButton what={`changes to ${x.name}`} onClick={() => undo(...fieldsOf(x.base))} /> : <span />}
            </div>
          );
        })}
      </div>
    </>
  );
}

/* ---------------- Season pass ---------------- */
export function SeasonPanel() {
  const { orig, isChanged } = useEditor();
  return (
    <>
      <PanelHead title="Season pass" desc="The current season pass and your progress in it." />
      <div className="grid">
        {orig(['seasonPassPurchased']) !== undefined && (
          <div className={'field' + (isChanged(['seasonPassPurchased']) ? ' changed' : '')}>
            <span className="l">Premium pass</span>
            <div className="desc">Turns on the paid tier of the season pass and its extra rewards.</div>
            <Toggle path={['seasonPassPurchased']} on="Purchased" off="Not purchased" label="Premium pass" />
          </div>
        )}
        {orig(['seasonPassPoints']) !== undefined && (
          <NumberField path={['seasonPassPoints']} label="Season pass points" desc="Points that move you along the season pass reward track." min={0n} max={I32} />
        )}
      </div>
    </>
  );
}

/* ---------------- All values ---------------- */
const PAGE = 150;

export function AllValuesPanel() {
  const { state, cur, set, undo, isChanged, orig } = useEditor();
  const [query, setQuery] = useState('');
  const all = state.loaded!.leaves;
  const hits = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? all.filter((l) => l.search.includes(q)) : all;
  }, [all, query]);

  return (
    <>
      <PanelHead title="All values"
        desc={`Every one of the ${all.length.toLocaleString('en-US')} values in your save, in plain words. Internal IDs are locked so you can't break the save by accident.`} />
      <input className="search" type="search" placeholder="Search, e.g. high score, runs, name" aria-label="Search values"
        value={query} onChange={(e) => setQuery(e.target.value)} />
      {hits.length === 0 ? (
        <p className="more">Nothing matches "{query}". Try part of a name, like "score" or "unlocked".</p>
      ) : (
        <div className="kv">
          {hits.slice(0, PAGE).map(({ path, node, d }) => {
            const label = { main: d.label, sub: d.ctx };
            const changed = isChanged(path);
            const v = node.v;
            let control;
            if (d.ro) {
              const nm = NAME_FOR[node.raw];
              control = <div className="ro">{nm ? `${nm} (${node.raw})` : typeof v === 'string' ? v : node.raw}<small>Internal ID, locked so the save stays valid.</small></div>;
            } else if (typeof v === 'boolean') {
              control = <Toggle path={path} on="On" off="Off" label={d.label} />;
            } else if (typeof v === 'number' && /^-?\d+$/.test(node.raw)) {
              const lim = limitsFor(orig(path), { min: d.min, max: d.max });
              control = <><IntInput path={path} {...lim} label={label} ariaLabel={d.label} /><Range {...lim} /></>;
            } else if (typeof v === 'number') {
              control = <DecimalInput path={path} label={label} />;
            } else if (typeof v === 'string') {
              control = <input className="in" aria-label={d.label} maxLength={200} value={JSON.parse(cur(path) ?? '""') as string}
                onChange={(e) => set(path, JSON.stringify(e.target.value), label)} />;
            } else {
              control = <div className="ro">Empty<small>Nothing stored here.</small></div>;
            }
            return (
              <div key={d.tech} className={'r' + (changed ? ' changed' : '')}>
                <div className="t">
                  {d.ctx && <span className="ctx">{d.ctx}</span>}
                  <b>{d.label}</b>
                  {d.desc && <div className="d">{d.desc}</div>}
                  <div className="tech">{d.tech}</div>
                </div>
                <div className="c">{control}</div>
                {changed ? <UndoButton what={d.label} onClick={() => undo(path)} /> : <span />}
              </div>
            );
          })}
        </div>
      )}
      {hits.length > PAGE && <p className="more">Showing {PAGE} of {hits.length.toLocaleString('en-US')} values. Type more to narrow it down.</p>}
    </>
  );
}

function DecimalInput({ path, label }: { path: Path; label: { main: string; sub: string } }) {
  const { cur, set } = useEditor();
  const value = cur(path) ?? '';
  const [text, setText] = useState(value);
  useEffect(() => { setText((t) => (t.trim() === value ? t : value)); }, [value]); // follow undo
  const ok = /^-?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(text.trim()) && Math.abs(Number(text)) < 1e9;
  return (
    <>
      <input className={'in num' + (ok ? '' : ' bad')} inputMode="decimal" aria-label={label.main} value={text} onChange={(e) => {
        setText(e.target.value);
        const t = e.target.value.trim();
        if (/^-?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(t) && Math.abs(Number(t)) < 1e9) set(path, t, label);
      }} />
      <div className="range">A decimal number</div>
    </>
  );
}
