import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import type { Path } from '../lib/json';
import { cleanInt, fmtRaw, limitsFor, rangeText } from '../lib/limits';
import { useEditor, type Label } from '../state/editor';

type Msg = { text: string; kind: 'error' | 'info' } | null;

/** A whole-number input bound to a value in the save. Strips non-digits and never goes above `max`. */
export function IntInput({
  path, min, max, label, ariaLabel, id, warn, onMsg,
}: {
  path: Path; min: bigint; max: bigint; label: Label; ariaLabel?: string; id?: string;
  /** Optional soft warning for a valid value. */
  warn?: (value: bigint) => string | null;
  onMsg?: (msg: Msg) => void;
}) {
  const { cur, set } = useEditor();
  const value = cur(path) ?? '';
  const [text, setText] = useState(value);
  const [msg, setMsgState] = useState<Msg>(null);
  const textRef = useRef(text);
  textRef.current = text;
  const setMsg = (m: Msg) => { setMsgState(m); onMsg?.(m); };

  // Follow changes made elsewhere (undo, bulk actions, quick-set buttons).
  useEffect(() => {
    if (cleanInt(textRef.current, min, max).raw !== value) {
      setText(value);
      setMsg(null);
    }
  }, [value]);

  return (
    <>
      <input
        className={'in num' + (msg?.kind === 'error' ? ' bad' : '')}
        id={id}
        inputMode={min < 0n ? 'text' : 'numeric'}
        autoComplete="off"
        aria-label={ariaLabel}
        aria-invalid={msg?.kind === 'error' || undefined}
        value={text}
        onChange={(e) => {
          const r = cleanInt(e.target.value, min, max);
          setText(r.text);
          if (r.error !== undefined) return setMsg({ text: r.error, kind: 'error' });
          set(path, r.raw, label);
          const soft = r.note || warn?.(BigInt(r.raw)) || '';
          setMsg(soft ? { text: soft, kind: 'info' } : null);
        }}
        onBlur={() => {
          if (msg?.kind === 'error') { setText(value); setMsg(null); }
        }}
      />
      {msg && <span className={'msg' + (msg.kind === 'info' ? ' info' : '')} role={msg.kind === 'error' ? 'alert' : undefined}>{msg.text}</span>}
    </>
  );
}

export function UndoButton({ onClick, what }: { onClick: () => void; what: string }) {
  return <button className="undo" type="button" onClick={onClick} aria-label={`Undo ${what}`}>Undo</button>;
}

export function Range({ min, max }: { min: bigint; max: bigint }) {
  return <div className="range">Allowed: <b className="num">{rangeText(min, max)}</b></div>;
}

/** A card with a label, explanation, number input, allowed range, and undo. */
export function NumberField({
  path, label, desc, min, max, chips, warn,
}: {
  path: Path; label: string; desc?: string; min?: bigint; max?: bigint;
  chips?: { label: string; add?: number; toMax?: boolean }[];
  warn?: (value: bigint) => string | null;
}) {
  const { orig, cur, set, undo, isChanged } = useEditor();
  const id = useId();
  const lim = limitsFor(orig(path), { min, max });
  const changed = isChanged(path);
  const lbl = { main: label, sub: '' };
  return (
    <div className={'field' + (changed ? ' changed' : '')}>
      <label className="l" htmlFor={id}>{label}</label>
      {desc && <div className="desc">{desc}</div>}
      <IntInput path={path} {...lim} label={lbl} id={id} warn={warn} />
      <Range {...lim} />
      <div className="meta">
        {changed && <span className="num">Was {fmtRaw(orig(path))}</span>}
        {chips && (
          <span className="chips">
            {chips.map((c) => (
              <button key={c.label} className="chip" type="button" onClick={() => {
                const base = BigInt(cur(path) ?? '0');
                let next = c.toMax ? lim.max : base + BigInt(c.add ?? 0);
                if (next > lim.max) next = lim.max;
                set(path, next.toString(), lbl);
              }}>{c.label}</button>
            ))}
          </span>
        )}
        {changed && <UndoButton what={label} onClick={() => undo(path)} />}
      </div>
    </div>
  );
}

/** An on/off switch bound to a true/false value in the save. */
export function Toggle({
  path, on, off, label, onToggle,
}: { path: Path; on: string; off: string; label: string; onToggle?: (checked: boolean) => void }) {
  const { cur, set } = useEditor();
  const checked = cur(path) === 'true';
  return (
    <label className="sw">
      <input
        type="checkbox"
        role="switch"
        aria-label={`${label}: ${on.toLowerCase()}`}
        checked={checked}
        onChange={(e) => (onToggle ? onToggle(e.target.checked) : set(path, e.target.checked ? 'true' : 'false', { main: label, sub: on }))}
      />
      <span className="track" />
      <span>{checked ? on : off}</span>
    </label>
  );
}

/**
 * A native <dialog>, opened as a modal while `open` is true.
 * Its content is only rendered while open, so closed dialogs don't add hidden or repeated
 * text to the pre-rendered page that search engines read.
 */
export function Dialog({ open, onClose, title, intro, children, footer }: {
  open: boolean; onClose: () => void; title: string; intro?: ReactNode; children: ReactNode; footer: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  const titleId = useId();
  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby={titleId}>
      {open && (
        <div className="dlg">
          <header><h3 id={titleId}>{title}</h3>{intro && <p>{intro}</p>}</header>
          <div className="list">{children}</div>
          <footer>{footer}</footer>
        </div>
      )}
    </dialog>
  );
}

export function PanelHead({ title, desc, children }: { title: string; desc?: ReactNode; children?: ReactNode }) {
  return (
    <div className="panel-head">
      <div className="grow"><h2>{title}</h2>{desc && <p>{desc}</p>}</div>
      {children && <div className="bulk">{children}</div>}
    </div>
  );
}
