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

This is a frontend-only app with no backend. Surfer and board names come from the original web decryptor this
project is based on.
