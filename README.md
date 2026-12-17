# Coins City

A browser editor for **Subway Surfers City** `profile` save files. Open your save, change coins, keys, surfers,
boards, season pass and more, then download it. Every value you don't touch stays exactly as it was.

Everything runs in the browser. The file is never uploaded anywhere.

## Features

- **Only changes what you edit.** The save is parsed losslessly, so re-saving without changes produces a
  byte-for-byte identical file. The app checks this every time a file is loaded.
- **Plain-English labels** for all fields, with a searchable "All values" view of every value in the save.
- **Safe limits.** Number fields can't go above what the game can store (2,147,483,647 for most values,
  20 for surfer and board levels). Internal IDs are read-only.
- **Review before download.** Every change is highlighted, listed with its old and new value, and can be undone.
- **Light and dark mode.** Follows the device setting by default; can be pinned to light or dark.
- A step-by-step guide to finding the save on Android, including when `Android/data` is hidden.

## The save format

| Bytes   | Contents                                   |
| ------- | ------------------------------------------ |
| 0–15    | AES-CTR starting counter (IV)              |
| 16–31   | AES-128 key (stored in the file itself)    |
| 32–end  | AES-128-CTR encrypted UTF-8 JSON           |

The counter increments in its low 64 bits. The decrypted JSON looks like
`{"version":9,"lastUpdated":"…","profile":"<JSON string>","hash":null}`; the player data is a second JSON document
stored as a string in `profile`. There is no integrity hash.

The file lives on the phone at `Android/data/com.sybogames…/files/enc/profile`.

## Development

```bash
npm install
npm run dev        # start the dev server
npm test           # run the tests
npm run build      # type-check and build to dist/
```

To also test against a real save locally (never commit it), point `SSC_PROFILE` at the file:

```bash
SSC_PROFILE=/path/to/profile npm test
```

### Project layout

- `src/lib/aes.ts`: AES-128-CTR (hand-written, so it works without WebCrypto)
- `src/lib/json.ts`: lossless JSON parser and serializer
- `src/lib/save.ts`: open and build save files
- `src/lib/fields.ts`, `src/lib/names.ts`: plain-English labels and known IDs
- `src/state/`: editor state and theme
- `src/components/`: UI

- `api/`: the backend (Vercel Functions)

Surfer and board names come from the original web decryptor this project is based on.

## Backend

The backend lives in `api/` and deploys together with the site on Vercel: each file becomes an endpoint
(`api/health.ts` is served at `/api/health`). Files and folders starting with `_` are helpers, not endpoints.

| Endpoint          | Method | Purpose                                         |
| ----------------- | ------ | ----------------------------------------------- |
| `/api/health`     | GET    | Returns `{"status":"ok"}` to confirm it's live. |

Run the site and the API together locally with the [Vercel CLI](https://vercel.com/docs/cli): `vercel dev`.

## Security

**Save files never leave the browser.** Decoding, editing and re-encoding all happen on the user's device. This is
the app's main privacy promise, and it's enforced:

- `src/security.test.ts` fails if frontend code gains any way to send data (`fetch`, `XMLHttpRequest`,
  `sendBeacon`, WebSockets and so on), or if `index.html` gets inline scripts or third-party URLs.
- `vercel.json` sets a strict Content-Security-Policy: only this site's own scripts, styles and fonts load,
  and `connect-src 'self'` means the page can't send data to any other site, even if a dependency tried to.
  It also blocks framing, sniffing, referrers and unused device permissions.
- `npm run build && npm run preview` serves the built site with the same headers, to test under the real policy.

### Analytics

The site uses [Vercel Web Analytics](https://vercel.com/docs/analytics) to count visits. It records page views
only: the page path, referring site, country, browser and device type. It uses no cookies, and events go to the
site's own `/_vercel/insights` endpoint, so the security policy above doesn't need loosening. Query strings and
`#fragments` are stripped from URLs before sending (`src/lib/analytics.ts`), and a test forbids custom events,
so nothing about a save can be reported.

To turn it on: in the Vercel dashboard, open the project, go to **Analytics** and click **Enable**. Data appears
after the next deployment. Locally (`npm run dev`) it only logs to the browser console.

Rules for any future endpoint in `api/`:

1. Never accept save files or player data.
2. Answer only the methods it needs (others get 405), and validate every input.
3. No CORS headers: the API is same-origin only.
4. Keep secrets in Vercel environment variables, never in the repo.
