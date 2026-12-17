import { FIELDS, SECTION, DYNAMIC, humanize, genPath } from './fields';
import { child, leaves, nodeAt, type JsonNode, type Leaf, type Path } from './json';
import { NAME_FOR } from './names';

export type Described = {
  label: string;
  desc: string;
  /** Where the value sits, e.g. "Surfers › Jake". */
  ctx: string;
  ro: boolean;
  min?: bigint;
  max?: bigint;
  /** The technical path, e.g. surferProfiles.0.highScore */
  tech: string;
};

export type LeafInfo = Leaf & { d: Described; search: string };

function itemName(inner: JsonNode, section: string | number, idx: number): string {
  const node = nodeAt(inner, [section, idx]);
  const idNode = child(node, 'id') ?? child(node, 'dataTag');
  const idRaw = idNode?.t === 'v' ? idNode.raw : undefined;
  return (idRaw && NAME_FOR[idRaw]) || `#${idx + 1}`;
}

export function describe(inner: JsonNode, path: Path): Described {
  const info = FIELDS[genPath(path)];
  const last = path[path.length - 1];
  let label = info?.[0] ?? humanize(typeof last === 'number' ? path[path.length - 2] : last);
  if (typeof last === 'number') label += ` #${last + 1}`;
  const ctx: string[] = [];
  path.slice(0, -1).forEach((k, i) => {
    if (i === 0) ctx.push(SECTION[k] ?? humanize(k));
    else if (typeof k === 'number') ctx.push(i === 1 ? itemName(inner, path[0], k) : `#${k + 1}`);
    else ctx.push(i === 1 && DYNAMIC.has(String(path[0])) ? k : humanize(k));
  });
  const opts = info?.[2] ?? {};
  return { label, desc: info?.[1] ?? '', ctx: ctx.join(' › '), ro: !!opts.ro, min: opts.min, max: opts.max, tech: path.join('.') };
}

export function describeAll(inner: JsonNode): LeafInfo[] {
  return leaves(inner).map((l) => {
    const d = describe(inner, l.path);
    return { ...l, d, search: [d.label, d.ctx, d.desc, d.tech, l.node.raw].join(' ').toLowerCase() };
  });
}
