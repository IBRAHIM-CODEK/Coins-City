/**
 * The Subway Surfers City `profile` save format.
 *
 *   bytes  0..15  AES-CTR starting counter (IV)
 *   bytes 16..31  AES-128 key (stored in the file itself)
 *   bytes 32..    AES-128-CTR encrypted UTF-8 JSON
 *
 * The JSON is `{"version":…,"lastUpdated":…,"profile":"<JSON string>","hash":null}`:
 * the actual player data is a second JSON document stored as a string.
 */
import { aesCtr64 } from './aes';
import { child, parseLossless, serialize, type JsonNode } from './json';

export type Save = {
  iv: Uint8Array;
  key: Uint8Array;
  /** Decrypted outer JSON text. */
  plain: string;
  outer: JsonNode;
  /** The player data (the parsed `profile` string). */
  inner: JsonNode;
  /** The original `profile` string node, kept to reproduce it exactly. */
  profileNode: Extract<JsonNode, { t: 'v' }>;
};

export class SaveError extends Error {}

export function openSave(bytes: Uint8Array): Save {
  if (bytes.length < 40) throw new SaveError('This file is too small to be a profile save.');
  const iv = bytes.slice(0, 16);
  const key = bytes.slice(16, 32);
  const plain = new TextDecoder().decode(aesCtr64(key, iv, bytes.slice(32)));
  let outer: JsonNode;
  try {
    outer = parseLossless(plain);
  } catch {
    throw new SaveError("This doesn't look like a Subway Surfers City profile save. It couldn't be decoded.");
  }
  const profileNode = child(outer, 'profile');
  if (!profileNode || profileNode.t !== 'v' || typeof profileNode.v !== 'string') {
    throw new SaveError('The save decoded, but it has no profile data inside.');
  }
  const inner = parseLossless(profileNode.v);
  return { iv, key, plain, outer, inner, profileNode };
}

/**
 * Build the encrypted file. `edits` (path key -> raw JSON) and `extra` (raw items
 * to append to an array) apply to the player data only. With no edits, the output
 * is byte-for-byte the original file.
 */
export function buildSave(
  save: Save,
  edits: ReadonlyMap<string, string>,
  extra?: ((pk: string) => string[] | null) | null,
): { bytes: Uint8Array; text: string } {
  const hasExtra = !!extra && (extra('wallet')?.length ?? 0) > 0;
  const changed = edits.size > 0 || hasExtra;
  const profileRaw = changed ? JSON.stringify(serialize(save.inner, edits, extra)) : save.profileNode.raw;
  const text = serialize(save.outer, new Map([['profile', profileRaw]]), null);

  // Safety net: the result must still be valid JSON, inside and out.
  const check = JSON.parse(text) as { profile: string };
  JSON.parse(check.profile);

  const body = aesCtr64(save.key, save.iv, new TextEncoder().encode(text));
  const out = new Uint8Array(32 + body.length);
  out.set(save.iv, 0);
  out.set(save.key, 16);
  out.set(body, 32);
  return { bytes: out, text };
}

/** True when saving with no changes reproduces the original file exactly. */
export function roundTripsExactly(save: Save, original: Uint8Array): boolean {
  const { bytes } = buildSave(save, new Map());
  return bytes.length === original.length && bytes.every((b, i) => b === original[i]);
}
