/**
 * Questions people search for. Shown on the start screen and, at build time, also
 * written into the page as FAQPage structured data (scripts/prerender.mjs), so the two
 * always match. Keep answers plain text: they're used in both places.
 */
export type Faq = { q: string; a: string };

export const FAQ: Faq[] = [
  {
    q: 'What is Coins City?',
    a: 'A free save editor for Subway Surfers City. It opens the game\'s profile save file, lets you change coins, keys, revive cans, tokens, surfers, boards, your level and the season pass, then gives you back an edited file to put on your phone.',
  },
  {
    q: 'How do I get more coins in Subway Surfers City?',
    a: 'In the game you earn coins by running and from rewards. With Coins City you set the number yourself: open your profile save here, go to Wallet, enter how many coins (or keys) you want, up to 2,147,483,647, then download the file and put it back on your phone.',
  },
  {
    q: 'Is this a Subway Surfers City hack or mod APK?',
    a: 'No. A mod APK replaces the official game with a modified copy from an unknown source, which can carry malware and won\'t update from the Play Store. Coins City doesn\'t touch the game app at all: it edits your own save file, so you keep the official Subway Surfers City and nothing gets installed.',
  },
  {
    q: 'Does it work with the original Subway Surfers?',
    a: 'No. Coins City is made for Subway Surfers City save files only. It checks the file when you open it and tells you if it isn\'t a Subway Surfers City save.',
  },
  {
    q: 'Where is the Subway Surfers City save file?',
    a: 'On Android it\'s at Internal storage › Android › data › com.sybogames… › files › enc › profile (or directly inside files). Android 11 and newer hide the Android › data folder from most file apps. To reach it, copy the file over USB with a computer, or use a file manager such as File Manager + or one that works with Shizuku.',
  },
  {
    q: 'Is my save uploaded anywhere?',
    a: 'No. Your file is decrypted, edited and re-encrypted entirely in your browser. The page isn\'t allowed to send data to any other site, and the editor never sends your save anywhere.',
  },
  {
    q: 'Will editing reset my other progress?',
    a: 'No. Only the values you change are written. Everything else is saved exactly as it was, byte for byte. When you open a file, a safety check confirms that saving it without changes gives an identical file.',
  },
  {
    q: 'How many coins and keys can I set?',
    a: 'Coins, keys and most other counts go up to 2,147,483,647, the largest number the game can store. Surfer and board levels go from 1 to 20. The editor won\'t let you enter more, and it warns you above 2 billion, because earning more in the game could then overflow the value.',
  },
  {
    q: 'Is it safe to edit my save?',
    a: 'Editing saves isn\'t supported by the game\'s makers, so there\'s always some risk, especially for online features such as leaderboards. Keep a copy of your original profile file so you can put it back at any time.',
  },
];
