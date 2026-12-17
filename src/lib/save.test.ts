import { createCipheriv, randomBytes } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { aesCtr64 } from './aes';
import { pathKey, serialize, parseLossless } from './json';
import { cleanInt, I32 } from './limits';
import { buildSave, openSave, roundTripsExactly } from './save';

/** Encrypt like the game does, using Node's own AES as the reference. */
function makeSave(outerText: string): Uint8Array {
  const iv = randomBytes(16);
  iv.writeUInt32BE(0, 8); // keep the low counter far from overflow so Node's 128-bit counter matches
  const key = randomBytes(16);
  const c = createCipheriv('aes-128-ctr', key, iv);
  const body = Buffer.concat([c.update(Buffer.from(outerText, 'utf8')), c.final()]);
  return new Uint8Array(Buffer.concat([iv, key, body]));
}

// A small save with the tricky parts of the real format: 18-digit tick values,
// number-like object keys in a non-sorted order, nested escapes, and null.
const inner = JSON.stringify({ runs: 21, wallet: [{ dataTag: -633437229, count: 0 }, { dataTag: 722065917, count: 5 }] })
  .slice(0, -1) +
  ',"timers":{"-1850015117":{"serverTimerAsTicks":639331191968551234},"880026177":{"serverTimerAsTicks":639331191136867777}}' +
  ',"onlinePlayerProfile":{"name":"Surfer \\"One\\"","tag":"ABC"},"playerLadderClaimed":null,"time":0.86034584}';
const outerText = `{"version":9,"lastUpdated":"2026-12-17T15:50:20.8431660Z","profile":${JSON.stringify(inner)},"hash":null}`;

describe('AES-128-CTR', () => {
  it('matches Node crypto for many lengths', () => {
    const key = randomBytes(16);
    const iv = randomBytes(16);
    iv.writeUInt32BE(0, 8);
    for (const len of [0, 1, 15, 16, 17, 100, 4099]) {
      const data = randomBytes(len);
      const c = createCipheriv('aes-128-ctr', key, iv);
      const ref = Buffer.concat([c.update(data), c.final()]);
      expect(Buffer.from(aesCtr64(key, iv, data)).equals(ref)).toBe(true);
    }
  });

  it('wraps the counter in its low 64 bits only', () => {
    const key = randomBytes(16);
    const iv = Buffer.alloc(16, 0xff);
    iv.fill(0x11, 0, 8);
    const out = aesCtr64(key, iv, new Uint8Array(32));
    const ecb = createCipheriv('aes-128-ecb', key, null).setAutoPadding(false);
    const second = Buffer.alloc(16, 0);
    second.fill(0x11, 0, 8); // high half unchanged, low half wrapped to zero
    const expected = Buffer.concat([ecb.update(iv), ecb.update(second)]);
    expect(Buffer.from(out).equals(expected)).toBe(true);
  });
});

describe('lossless JSON', () => {
  it('reproduces the input exactly', () => {
    expect(serialize(parseLossless(inner))).toBe(inner);
    expect(serialize(parseLossless(outerText))).toBe(outerText);
  });
});

describe('save files', () => {
  it('re-saves byte-for-byte when nothing changed', () => {
    const bytes = makeSave(outerText);
    const save = openSave(bytes);
    expect(roundTripsExactly(save, bytes)).toBe(true);
  });

  it('changes only the edited value', () => {
    const save = openSave(makeSave(outerText));
    const edits = new Map([[pathKey(['wallet', 0, 'count']), '123456']]);
    const { text } = buildSave(save, edits);
    const expected = outerText.replace('\\"count\\":0}', '\\"count\\":123456}');
    expect(text).toBe(expected);
    expect(text).toContain('639331191968551234'); // big numbers untouched
  });

  it('appends new wallet entries without touching others', () => {
    const save = openSave(makeSave(outerText));
    const { text } = buildSave(save, new Map(), (pk) => (pk === 'wallet' ? ['{"dataTag":1,"count":5}'] : null));
    const profile = JSON.parse((JSON.parse(text) as { profile: string }).profile) as { wallet: unknown[] };
    expect(profile.wallet).toHaveLength(3);
    expect(profile.wallet[2]).toEqual({ dataTag: 1, count: 5 });
  });

  it('rejects files that are not saves', () => {
    expect(() => openSave(new Uint8Array(100))).toThrow();
  });

  const realPath = process.env.SSC_PROFILE;
  it.skipIf(!realPath || !existsSync(realPath))('round-trips a real save (set SSC_PROFILE to run)', () => {
    const bytes = new Uint8Array(readFileSync(realPath!));
    expect(roundTripsExactly(openSave(bytes), bytes)).toBe(true);
  });
});

describe('number input cleaning', () => {
  it('caps at the maximum and strips letters', () => {
    expect(cleanInt('99', 1n, 20n)).toMatchObject({ raw: '20' });
    expect(cleanInt('99999999999', 0n, I32)).toMatchObject({ raw: '2147483647' });
    expect(cleanInt('12ab34', 0n, I32)).toMatchObject({ raw: '1234' });
    expect(cleanInt('0', 1n, 20n).error).toBeTruthy();
    expect(cleanInt('-5', -10n, 10n)).toMatchObject({ raw: '-5' });
    expect(cleanInt('-5', 0n, 10n)).toMatchObject({ raw: '5' });
  });
});
