import { createContext, useCallback, useContext, useMemo, useReducer, type ReactNode } from 'react';
import { describeAll, type LeafInfo } from '../lib/describe';
import { nodeAt, pathKey, type Path } from '../lib/json';
import { buildSave, openSave, roundTripsExactly, type Save } from '../lib/save';

export type Label = { main: string; sub: string };
export type Edit = { path: Path; raw: string; label: Label };
export type Change = { key: string; label: Label; old: string | undefined; raw: string; path?: Path; addTag?: number };

export type Loaded = { save: Save; fileName: string; identical: boolean; leaves: LeafInfo[] };

type Op = { kind: 'set'; path: Path; raw: string; label: Label } | { kind: 'undo'; path: Path };
type State = { loaded: Loaded | null; edits: Map<string, Edit>; adds: Map<number, string> };
type Action =
  | { type: 'load'; loaded: Loaded }
  | { type: 'ops'; ops: Op[] }
  | { type: 'add'; tag: number; raw: string | null };

const origOf = (loaded: Loaded | null, path: Path): string | undefined => {
  if (!loaded) return undefined;
  const n = nodeAt(loaded.save.inner, path);
  return n && n.t === 'v' ? n.raw : undefined;
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'load':
      return { loaded: action.loaded, edits: new Map(), adds: new Map() };
    case 'ops': {
      const edits = new Map(state.edits);
      for (const op of action.ops) {
        const k = pathKey(op.path);
        if (op.kind === 'undo' || op.raw === origOf(state.loaded, op.path)) edits.delete(k);
        else edits.set(k, { path: op.path, raw: op.raw, label: op.label });
      }
      return { ...state, edits };
    }
    case 'add': {
      const adds = new Map(state.adds);
      if (action.raw === null || action.raw === '0') adds.delete(action.tag);
      else adds.set(action.tag, action.raw);
      return { ...state, adds };
    }
  }
}

export class OpenError extends Error {}

function useEditorState() {
  const [state, dispatch] = useReducer(reducer, { loaded: null, edits: new Map(), adds: new Map() });

  const orig = useCallback((path: Path) => origOf(state.loaded, path), [state.loaded]);
  const cur = useCallback(
    (path: Path) => state.edits.get(pathKey(path))?.raw ?? origOf(state.loaded, path),
    [state.edits, state.loaded],
  );
  const isChanged = useCallback((path: Path) => state.edits.has(pathKey(path)), [state.edits]);

  const set = useCallback((path: Path, raw: string, label: Label) => dispatch({ type: 'ops', ops: [{ kind: 'set', path, raw, label }] }), []);
  const undo = useCallback((...paths: Path[]) => dispatch({ type: 'ops', ops: paths.map((path) => ({ kind: 'undo' as const, path })) }), []);
  const setAdd = useCallback((tag: number, raw: string | null) => dispatch({ type: 'add', tag, raw }), []);

  /** Unlock or lock a surfer/board. Unlocking also marks it seen, like the game does. */
  const setUnlocked = useCallback(
    (items: { base: Path; name: string }[], on: boolean) => {
      const ops: Op[] = [];
      for (const { base, name } of items) {
        ops.push({ kind: 'set', path: [...base, 'isUnlocked'], raw: on ? 'true' : 'false', label: { main: name, sub: 'Unlocked' } });
        const seen = [...base, 'wasSeen'];
        if (on && origOf(state.loaded, seen) === 'false') ops.push({ kind: 'set', path: seen, raw: 'true', label: { main: name, sub: 'Seen' } });
        if (!on || origOf(state.loaded, [...base, 'isUnlocked']) === 'true') ops.push({ kind: 'undo', path: seen });
      }
      dispatch({ type: 'ops', ops });
    },
    [state.loaded],
  );

  const setMany = useCallback((items: { path: Path; raw: string; label: Label }[]) => {
    dispatch({ type: 'ops', ops: items.map((i) => ({ kind: 'set' as const, ...i })) });
  }, []);

  const changes = useMemo<Change[]>(() => {
    const list: Change[] = [...state.edits].map(([key, e]) => ({ key, label: e.label, raw: e.raw, old: origOf(state.loaded, e.path), path: e.path }));
    state.adds.forEach((raw, tag) => list.push({ key: 'add:' + tag, label: { main: 'New currency', sub: 'added to wallet' }, raw, old: undefined, addTag: tag }));
    return list;
  }, [state.edits, state.adds, state.loaded]);

  const openFile = useCallback(async (file: File) => {
    const bytes = new Uint8Array(await file.arrayBuffer());
    let save: Save;
    try {
      save = openSave(bytes);
    } catch (e) {
      throw new OpenError(`${(e as Error).message} Make sure you picked the file named "profile" from the game's enc folder.`);
    }
    dispatch({ type: 'load', loaded: { save, fileName: file.name, identical: roundTripsExactly(save, bytes), leaves: describeAll(save.inner) } });
  }, []);

  const build = useCallback(() => {
    if (!state.loaded) throw new Error('No save loaded');
    const edits = new Map([...state.edits].map(([k, e]) => [k, e.raw]));
    const extra = (pk: string) => (pk === 'wallet' ? [...state.adds].map(([tag, raw]) => `{"dataTag":${tag},"count":${raw}}`) : null);
    return buildSave(state.loaded.save, edits, extra).bytes;
  }, [state.loaded, state.edits, state.adds]);

  return { state, orig, cur, isChanged, set, setMany, undo, setAdd, setUnlocked, changes, openFile, build };
}

export type Editor = ReturnType<typeof useEditorState>;
const EditorContext = createContext<Editor | null>(null);

export function EditorProvider({ children }: { children: ReactNode }) {
  const editor = useEditorState();
  return <EditorContext.Provider value={editor}>{children}</EditorContext.Provider>;
}

export function useEditor(): Editor {
  const ctx = useContext(EditorContext);
  if (!ctx) throw new Error('useEditor must be used inside EditorProvider');
  return ctx;
}
