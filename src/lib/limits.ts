/**
 * Number limits. The game stores almost every number as a signed 32-bit integer,
 * so 2,147,483,647 is the true ceiling; a few timestamps are 64-bit.
 */
export const I32 = 2147483647n;
export const I32_MIN = -2147483648n;
export const I64 = 9223372036854775807n;
export const I64_MIN = -9223372036854775808n;
/** Above this, earning more in a run could overflow a 32-bit counter. */
export const NEAR_LIMIT = 2000000000n;

export const fmtBig = (b: bigint | string | number) => BigInt(b).toLocaleString('en-US');
export const rangeText = (min: bigint, max: bigint) => `${fmtBig(min)} to ${fmtBig(max)}`;

/** Sensible limits for a whole-number value, given its original raw text and any field-specific limits. */
export function limitsFor(raw: string | undefined, opts: { min?: bigint; max?: bigint } = {}) {
  const isInt = raw !== undefined && /^-?\d+$/.test(raw);
  const big = isInt && (BigInt(raw) > I32 || BigInt(raw) < I32_MIN);
  const max = opts.max ?? (big ? I64 : I32);
  const min = opts.min ?? (raw?.startsWith('-') ? (big ? I64_MIN : I32_MIN) : 0n);
  return { min, max };
}

export type CleanResult =
  | { text: string; raw: string; note: string; error?: undefined }
  | { text: string; raw?: undefined; note?: undefined; error: string };

/** Clean typed input: digits only (and a leading minus if allowed), never above the maximum. */
export function cleanInt(text: string, min: bigint, max: bigint): CleanResult {
  const neg = min < 0n;
  let v = text.replace(neg ? /[^\d-]/g : /\D/g, '');
  if (neg) v = v.replace(/(?!^)-/g, '');
  if (v === '' || v === '-') return { text: v, error: 'Enter a number' };
  let b = BigInt(v);
  let note = '';
  if (b > max) {
    b = max;
    note = `Maximum is ${fmtBig(max)}, so it was set to that.`;
  }
  if (b < min) return { text: b.toString(), error: `Lowest allowed is ${fmtBig(min)}` };
  return { text: b.toString(), raw: b.toString(), note };
}

/** Human-readable version of a raw JSON value. */
export function fmtRaw(raw: string | undefined): string {
  if (raw === undefined) return 'not set';
  if (/^-?\d+$/.test(raw)) return fmtBig(raw);
  if (raw === 'true') return 'On';
  if (raw === 'false') return 'Off';
  if (raw === 'null') return 'empty';
  try {
    const v: unknown = JSON.parse(raw);
    if (typeof v === 'string') return `"${v}"`;
  } catch {
    /* fall through */
  }
  return raw;
}
