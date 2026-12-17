/**
 * Lossless JSON.
 *
 * `JSON.parse` + `JSON.stringify` would change a save in small ways: 18-digit
 * timestamps get rounded, number-like object keys get re-ordered, and string
 * escapes can change. This parser keeps the original text of every value and
 * key, so writing the tree back out reproduces the input byte for byte. Only
 * values that were explicitly edited are written differently.
 */

export type JsonNode =
  | { t: 'o'; e: [key: string, node: JsonNode, rawKey: string][] }
  | { t: 'a'; e: JsonNode[] }
  | { t: 'v'; raw: string; v: string | number | boolean | null };

export type PathKey = string | number;
export type Path = PathKey[];

const LITERAL = /-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null/y;

export function parseLossless(text: string): JsonNode {
  let i = 0;
  const fail = (): never => {
    throw new Error(`Unexpected data at position ${i}`);
  };
  const ws = () => {
    while (i < text.length) {
      const c = text.charCodeAt(i);
      if (c === 32 || c === 9 || c === 10 || c === 13) i++;
      else break;
    }
  };
  const str = (): string => {
    if (text[i] !== '"') fail();
    let j = i + 1;
    for (;;) {
      const c = text[j];
      if (c === undefined) fail();
      if (c === '"') break;
      j += c === '\\' ? 2 : 1;
    }
    const raw = text.slice(i, j + 1);
    i = j + 1;
    return raw;
  };
  const val = (): JsonNode => {
    ws();
    const c = text[i];
    if (c === '{') {
      i++;
      const e: [string, JsonNode, string][] = [];
      ws();
      if (text[i] === '}') {
        i++;
        return { t: 'o', e };
      }
      for (;;) {
        ws();
        const rawKey = str();
        ws();
        if (text[i++] !== ':') fail();
        e.push([JSON.parse(rawKey) as string, val(), rawKey]);
        ws();
        const d = text[i++];
        if (d === ',') continue;
        if (d === '}') break;
        fail();
      }
      return { t: 'o', e };
    }
    if (c === '[') {
      i++;
      const e: JsonNode[] = [];
      ws();
      if (text[i] === ']') {
        i++;
        return { t: 'a', e };
      }
      for (;;) {
        e.push(val());
        ws();
        const d = text[i++];
        if (d === ',') continue;
        if (d === ']') break;
        fail();
      }
      return { t: 'a', e };
    }
    if (c === '"') {
      const raw = str();
      return { t: 'v', raw, v: JSON.parse(raw) as string };
    }
    LITERAL.lastIndex = i;
    const m = LITERAL.exec(text);
    if (!m) return fail();
    i += m[0].length;
    return { t: 'v', raw: m[0], v: JSON.parse(m[0]) as number | boolean | null };
  };
  const root = val();
  ws();
  if (i !== text.length) fail();
  return root;
}

/** Separator for path keys. Never appears in real JSON keys. */
export const SEP = '\u0001';
export const pathKey = (path: Path): string => path.join(SEP);
const joinKey = (pk: string, k: PathKey) => (pk === '' ? String(k) : pk + SEP + k);

/**
 * Write a tree back out. `edits` maps a path key to replacement raw JSON text;
 * `extra(pk)` can return raw items to append to the array at that path.
 */
export function serialize(
  node: JsonNode,
  edits?: ReadonlyMap<string, string> | null,
  extra?: ((pk: string) => string[] | null) | null,
  pk = '',
): string {
  const edited = edits?.get(pk);
  if (edited !== undefined) return edited;
  if (node.t === 'v') return node.raw;
  if (node.t === 'a') {
    const parts = node.e.map((c, idx) => serialize(c, edits, extra, joinKey(pk, idx)));
    const add = extra?.(pk);
    if (add?.length) parts.push(...add);
    return '[' + parts.join(',') + ']';
  }
  return '{' + node.e.map(([k, c, rawKey]) => rawKey + ':' + serialize(c, edits, extra, joinKey(pk, k))).join(',') + '}';
}

export function child(node: JsonNode | null | undefined, k: PathKey): JsonNode | null {
  if (!node) return null;
  if (node.t === 'o') return node.e.find((x) => x[0] === k)?.[1] ?? null;
  if (node.t === 'a') return typeof k === 'number' ? (node.e[k] ?? null) : null;
  return null;
}

export function nodeAt(root: JsonNode, path: Path): JsonNode | null {
  let n: JsonNode | null = root;
  for (const k of path) {
    n = child(n, k);
    if (!n) return null;
  }
  return n;
}

export type Leaf = { path: Path; node: Extract<JsonNode, { t: 'v' }> };

/** Every scalar value in the tree, with its path. */
export function leaves(node: JsonNode, path: Path = [], out: Leaf[] = []): Leaf[] {
  if (node.t === 'v') out.push({ path, node });
  else if (node.t === 'a') node.e.forEach((c, i) => leaves(c, [...path, i], out));
  else node.e.forEach(([k, c]) => leaves(c, [...path, k], out));
  return out;
}
