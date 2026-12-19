import { useEffect, useRef, useState } from 'react';
import { Dialog } from './components/controls';
import { FaqSection } from './components/faq';
import { FindSteps, ReturnSteps } from './components/guides';
import { GUIDE_LINKS } from './guides/list';
import { AllValuesPanel, PlayerPanel, RosterPanel, SeasonPanel, WalletPanel } from './components/panels';
import { child, nodeAt } from './lib/json';
import { fmtRaw } from './lib/limits';
import { WALLET } from './lib/names';
import { OpenError, useEditor, type Change } from './state/editor';
import { useTheme, type ThemePref } from './state/theme';

const TABS = [
  { id: 'wallet', name: 'Wallet' },
  { id: 'player', name: 'Player' },
  { id: 'surfers', name: 'Surfers' },
  { id: 'boards', name: 'Boards' },
  { id: 'season', name: 'Season pass' },
  { id: 'all', name: 'All values' },
] as const;
type TabId = (typeof TABS)[number]['id'];

function tabOf(c: Change): TabId {
  if (c.addTag !== undefined) return 'wallet';
  const [k] = c.path!;
  const top = c.path!.length === 1;
  if (k === 'wallet') return 'wallet';
  if (k === 'surferProfiles') return 'surfers';
  if (k === 'boardProfiles') return 'boards';
  if (top && (k === 'level' || k === 'xp' || k === 'fame')) return 'player';
  if (top && (k === 'seasonPassPurchased' || k === 'seasonPassPoints')) return 'season';
  return 'all';
}

export default function App() {
  const editor = useEditor();
  const { state, changes } = editor;
  const loaded = state.loaded;
  const theme = useTheme();
  const [tab, setTab] = useState<TabId>('wallet');
  const [openError, setOpenError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [dialog, setDialog] = useState<null | 'review' | 'done' | 'help'>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const confirmDiscard = () => changes.length === 0 || confirm('Open a different file? Your unsaved changes will be lost.');

  const open = async (file: File) => {
    setOpenError(null);
    try {
      await editor.openFile(file);
      setTab('wallet');
      window.scrollTo(0, 0);
    } catch (e) {
      setOpenError(e instanceof OpenError ? e.message : `Couldn't read that file: ${(e as Error).message}`);
    }
  };

  // Drop a file anywhere on the page.
  useEffect(() => {
    const over = (e: DragEvent) => { e.preventDefault(); setDragging(true); };
    const leave = (e: DragEvent) => { if (e.target === document.documentElement || !e.relatedTarget) setDragging(false); };
    const drop = (e: DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const f = e.dataTransfer?.files?.[0];
      if (f && confirmDiscard()) void open(f);
    };
    window.addEventListener('dragover', over);
    window.addEventListener('dragleave', leave);
    window.addEventListener('drop', drop);
    return () => { window.removeEventListener('dragover', over); window.removeEventListener('dragleave', leave); window.removeEventListener('drop', drop); };
  });

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!changes.length) return;
    const h = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [changes.length]);

  const download = () => {
    try {
      const bytes = editor.build();
      const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'application/octet-stream' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'profile';
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      setDialog('done');
    } catch (e) {
      alert(`Couldn't build the file: ${(e as Error).message}`);
    }
  };

  const perTab = changes.reduce<Record<string, number>>((m, c) => { const t = tabOf(c); m[t] = (m[t] ?? 0) + 1; return m; }, {});
  const profile = loaded ? nodeAt(loaded.save.inner, ['onlinePlayerProfile']) : null;
  const playerName = child(profile, 'name');
  const playerTag = child(profile, 'tag');

  return (
    <>
      <header className="top">
        <div className="wrap">
          <div className="brand"><span className="logo">Coins City</span><small>Subway Surfers City save editor</small></div>
          <ThemeSwitch pref={theme.pref} onChange={theme.setPref} />
          {loaded && (
            <div className="who">
              <div><b>{playerName?.t === 'v' ? String(playerName.v) : 'Player'}</b> {playerTag?.t === 'v' && <span>#{String(playerTag.v)}</span>}</div>
              <button className="btn quiet" type="button" onClick={() => setDialog('help')}>Where's my file?</button>
              <button className="btn quiet" type="button" onClick={() => confirmDiscard() && fileInput.current?.click()}>Open another file</button>
            </div>
          )}
        </div>
      </header>

      <input ref={fileInput} type="file" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void open(f); e.target.value = ''; }} />

      <main className="wrap">
        {!loaded ? (
          <section className="opener" aria-labelledby="open-title">
            <h1 id="open-title" className="hero-h1">
              <span className="hero">Change only what you want.</span>{' '}
              <span className="hero-sub">A save editor for Subway Surfers City</span>
            </h1>
            <p className="lede">
              Open your <b>profile</b> save, change coins, keys, surfers, boards and more, then download it. Every value you don't touch
              stays exactly as it was. Nothing is uploaded: it all happens here in your browser.
            </p>
            <ol className="steps">
              <FindSteps />
              <li>
                <h2>Open it here</h2>
                <label className={'drop' + (dragging ? ' over' : '')}>
                  <strong>Drop your profile file here</strong>
                  <span className="muted">Or tap to choose it from your phone or computer.</span>
                  <span className="pick">Choose file</span>
                  <input type="file" onChange={(e) => { const f = e.target.files?.[0]; if (f) void open(f); e.target.value = ''; }} />
                </label>
                {openError && <div className="err-box" role="alert">{openError}</div>}
              </li>
            </ol>
            <FaqSection />
            <nav className="guides-home" aria-labelledby="guides-title">
              <h2 id="guides-title">Guides</h2>
              <ul>
                {GUIDE_LINKS.map((g) => <li key={g.slug}><a href={`/${g.slug}`}>{g.link}</a></li>)}
              </ul>
            </nav>
          </section>
        ) : (
          <section aria-label="Editor">
            <div className={'check' + (loaded.identical ? '' : ' warn')}>
              <i aria-hidden="true">{loaded.identical ? '✓' : '!'}</i>
              <span>
                {loaded.identical
                  ? `Loaded "${loaded.fileName}". Safety check passed: saving it without changes gives a byte-for-byte identical file, so only what you edit will change.`
                  : `Loaded "${loaded.fileName}", but re-saving it without changes doesn't give an identical file. Your values are kept, but formatting may differ. Keep a backup.`}
              </span>
            </div>
            <div className="tabs" role="tablist">
              {TABS.map((t) => (
                <button key={t.id} id={'tab-' + t.id} className="tab" role="tab" type="button" aria-selected={tab === t.id}
                  aria-controls="panel" onClick={() => setTab(t.id)}>
                  {t.name}
                  {perTab[t.id] ? <span className="badge">{perTab[t.id]}</span> : null}
                </button>
              ))}
            </div>
            <div id="panel" role="tabpanel" aria-labelledby={'tab-' + tab}>
              {tab === 'wallet' && <WalletPanel />}
              {tab === 'player' && <PlayerPanel />}
              {tab === 'surfers' && <RosterPanel kind="surfers" />}
              {tab === 'boards' && <RosterPanel kind="boards" />}
              {tab === 'season' && <SeasonPanel />}
              {tab === 'all' && <AllValuesPanel />}
            </div>
          </section>
        )}
      </main>

      {!loaded && (
        <footer className="foot">
          <div className="wrap">
            <p>Coins City is a free fan-made tool. It isn't affiliated with or endorsed by SYBO. Subway Surfers is a trademark of SYBO Games.</p>
          </div>
        </footer>
      )}

      {loaded && (
        <div className={'dock' + (changes.length ? ' has' : '')}>
          <div className="bar">
            <div className="count" aria-live="polite">
              <b>{changes.length}</b>
              <span>{changes.length === 0 ? 'No changes yet' : changes.length === 1 ? 'change ready to save' : 'changes ready to save'}</span>
            </div>
            <button className="dbtn ghost" type="button" onClick={() => setDialog('review')}>Review<span className="long"> changes</span></button>
            <button className="dbtn go" type="button" disabled={!changes.length} onClick={download}>Download<span className="long"> profile</span></button>
          </div>
        </div>
      )}

      <Dialog open={dialog === 'review'} onClose={() => setDialog(null)} title="Your changes"
        intro="Everything not listed here is saved exactly as it was in the original file."
        footer={<>
          <button className="btn quiet" type="button" onClick={() => setDialog(null)}>Keep editing</button>
          <button className="dbtn go" type="button" disabled={!changes.length} onClick={download}>Download profile</button>
        </>}>
        {changes.length === 0 && <p className="empty">You haven't changed anything yet. Edit a value and it will show up here.</p>}
        {changes.map((c) => (
          <div className="ch" key={c.key}>
            <div className="what">
              {c.addTag !== undefined ? WALLET.find((w) => w.tag === c.addTag)?.name : c.label.main}
              {c.label.sub && <small>  {c.label.sub}</small>}
            </div>
            <div className="delta num"><s>{fmtRaw(c.old)}</s> to <mark>{fmtRaw(c.raw)}</mark></div>
            <button className="undo" type="button" onClick={() => {
              if (c.addTag !== undefined) editor.setAdd(c.addTag, null);
              else if (c.path![c.path!.length - 1] === 'isUnlocked') editor.undo(c.path!, [...c.path!.slice(0, -1), 'wasSeen']);
              else editor.undo(c.path!);
            }}>Undo</button>
          </div>
        ))}
      </Dialog>

      <Dialog open={dialog === 'done'} onClose={() => setDialog(null)} title="Downloaded. Now put it back."
        intro={<>Your edited <b>profile</b> is in your browser's downloads. Three steps to get it into the game:</>}
        footer={<button className="dbtn go" type="button" onClick={() => setDialog(null)}>Got it</button>}>
        <ol className="steps"><ReturnSteps /></ol>
      </Dialog>

      <Dialog open={dialog === 'help'} onClose={() => setDialog(null)} title="Where's my file?"
        intro="How to get the profile file off your phone, and back on."
        footer={<button className="dbtn go" type="button" onClick={() => setDialog(null)}>Close</button>}>
        <ol className="steps">
          <FindSteps />
          <li><h2>Open it here, edit, then download</h2><p>After you download, the editor shows you how to put the file back.</p></li>
        </ol>
      </Dialog>
    </>
  );
}

function ThemeSwitch({ pref, onChange }: { pref: ThemePref; onChange: (p: ThemePref) => void }) {
  const opts: { id: ThemePref; label: string }[] = [{ id: 'system', label: 'Auto' }, { id: 'light', label: 'Light' }, { id: 'dark', label: 'Dark' }];
  return (
    <div className="theme" role="radiogroup" aria-label="Colour theme">
      {opts.map((o) => (
        <button key={o.id} type="button" role="radio" aria-checked={pref === o.id} title={o.id === 'system' ? 'Match your device setting' : undefined}
          onClick={() => onChange(o.id)}>{o.label}</button>
      ))}
    </div>
  );
}
