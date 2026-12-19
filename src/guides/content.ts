/**
 * Guide pages, one per thing people search for. Each is pre-rendered to its own static
 * page at build time (scripts/prerender.mjs). Text is plain, with **bold** allowed.
 * Steps are also written into the page as HowTo structured data, so keep them self-contained.
 */
import { GUIDE_LINKS } from './list';

export type Step = { name: string; text: string };
export type Section = { h2: string; paras: string[] };
export type Guide = {
  slug: string;
  /** <title> and search-result headline, about 60 characters at most. */
  title: string;
  /** Search-result snippet, 110 to 160 characters. */
  description: string;
  h1: string;
  lede: string;
  steps?: { h2: string; items: Step[] };
  sections: Section[];
};

const PUT_BACK =
  'Force stop the game again, then move the downloaded file into **Android › data › com.sybogames… › files › enc**, replacing the old **profile**. The name must be exactly profile, with no extension: if your browser saved it as profile (1) or profile.bin, rename it first. Then open the game.';

export const GUIDES: Guide[] = [
  {
    slug: 'edit-coins',
    title: 'How to Edit Coins and Keys in Subway Surfers City',
    description:
      'Set any number of coins, keys, revive cans and tokens in your Subway Surfers City save with a free browser editor. Step by step, with no mod APK needed.',
    h1: 'How to edit coins and keys in Subway Surfers City',
    lede:
      'Coins and keys are stored in your save file, the file called profile on your phone. Change the number there and the game shows your new balance. Here’s how to do it in a few minutes, without installing anything.',
    steps: {
      h2: 'Step by step',
      items: [
        {
          name: 'Close the game and copy your save',
          text: 'Force stop Subway Surfers City (Settings › Apps › the game › **Force stop**), so it can’t overwrite the file. Copy the file called **profile** from Android › data › com.sybogames… › files › enc to your computer or Downloads, and keep a second copy as a backup.',
        },
        {
          name: 'Open it in Coins City',
          text: 'Open the Coins City editor and drop the profile file onto the page, or tap **Choose file**. Your file stays on your device: it’s read and edited in your browser, never uploaded.',
        },
        {
          name: 'Set your coins and keys',
          text: 'In the **Wallet** tab, type a new number for **Coins**, or use the **+10K**, **+1M** or **Max** buttons. Keys, revive cans, board tokens, character tokens and tickets work the same way.',
        },
        {
          name: 'Download the edited save',
          text: 'Click **Download profile**. **Review changes** lists every value you changed. Everything else in the file stays exactly as it was.',
        },
        { name: 'Put it back and play', text: PUT_BACK },
      ],
    },
    sections: [
      {
        h2: 'How many coins can you have?',
        paras: [
          'The game stores coins as a 32-bit number, so the most it can hold is **2,147,483,647**. The editor won’t let you enter more.',
          'It’s best to stay a little below that. The editor warns you above 2 billion, because a balance right at the limit could overflow if you then collect more coins in a run.',
        ],
      },
      {
        h2: 'My coins didn’t change. What went wrong?',
        paras: [
          'Usually the game was still running and saved over the file, or the downloaded file got a different name, such as profile (1). Force stop the game, check the name, and copy it back again.',
          'If your progress is linked to a cloud save, the game may load the online copy instead of your edited file.',
        ],
      },
    ],
  },
  {
    slug: 'unlock-all-surfers',
    title: 'How to Unlock All Surfers and Boards in Subway Surfers City',
    description:
      'Unlock every surfer and hoverboard in Subway Surfers City and raise them to level 20 by editing your save in the browser. Free, with nothing to install.',
    h1: 'How to unlock all surfers and boards in Subway Surfers City',
    lede:
      'Every surfer and board in Subway Surfers City has an unlocked setting and a level in your save file. You can switch them all on at once, or pick the ones you want.',
    steps: {
      h2: 'Step by step',
      items: [
        {
          name: 'Copy your save',
          text: 'Force stop the game, then copy the **profile** file from Android › data › com.sybogames… › files › enc, and keep a backup copy.',
        },
        {
          name: 'Open it in Coins City',
          text: 'Open the Coins City editor and drop the profile file onto the page, or tap **Choose file**.',
        },
        {
          name: 'Unlock your surfers',
          text: 'In the **Surfers** tab, click **Unlock all** to unlock every surfer, and **Set all to level 20** to max them out. To unlock just one, switch on its toggle instead.',
        },
        {
          name: 'Unlock your boards',
          text: 'In the **Boards** tab, do the same: **Unlock all** and **Set all to level 20**, or one board at a time.',
        },
        { name: 'Download and put it back', text: `Click **Download profile**. ${PUT_BACK}` },
      ],
    },
    sections: [
      {
        h2: 'What unlocking changes in your save',
        paras: [
          'Unlocking a surfer or board switches on its unlocked flag and also marks it as seen, so the game doesn’t show everything as new. Levels go from 1 to 20, and the editor won’t let you set anything outside that range.',
          'Nothing else changes. Your coins, missions and other progress stay exactly as they were, and you can undo any row before you download.',
        ],
      },
    ],
  },
  {
    slug: 'save-file-location',
    title: 'Where Is the Subway Surfers City Save File? (Android)',
    description:
      'Find the Subway Surfers City profile save file on Android, including Android 11 and newer, where the Android › data folder is hidden. Three ways to reach it.',
    h1: 'Where is the Subway Surfers City save file?',
    lede:
      'Subway Surfers City keeps your progress in a file called **profile**, with no extension. On Android it’s in the game’s own folder, which newer phones hide from most file apps.',
    steps: {
      h2: 'The folder',
      items: [
        {
          name: 'Go to the game’s folder',
          text: 'Open **Internal storage › Android › data**, then the folder whose name starts with **com.sybogames**.',
        },
        {
          name: 'Open files, then enc',
          text: 'Inside it, open **files › enc**. The save is the file called **profile**. If there’s no enc folder, look directly inside files.',
        },
      ],
    },
    sections: [
      {
        h2: 'Can’t see the Android › data folder?',
        paras: [
          'Android 11 and newer hide this folder from most file apps, so it may look empty or be missing. Any of these three ways gets you in.',
          '**Use a computer.** Connect your phone with a USB cable, tap the USB notification and choose **File transfer**, then open the phone in File Explorer (or Android File Transfer on a Mac) and go to the folder above. On some very new phones the folder looks empty over USB too. If so, use Shizuku.',
          '**Use a file manager that can open it.** Some apps, such as **File Manager +**, can ask Android for permission to open Android › data. This doesn’t work on every Android version.',
          '**Use Shizuku.** Install Shizuku from the Play Store and start it (on Android 11 and newer it starts through Wireless debugging, and the app walks you through it). Then install a file manager that supports Shizuku and allow it when asked. It can then open Android › data.',
        ],
      },
      {
        h2: 'What about iPhone?',
        paras: [
          'This guide covers Android. On iPhone and iPad, the game’s files aren’t normally reachable from the Files app.',
        ],
      },
      {
        h2: 'Before you copy it',
        paras: [
          'Force stop the game first, so it doesn’t write to the file while you copy it, and keep a backup copy somewhere safe. When you’ve edited it, put it back in the same folder with the same name.',
        ],
      },
    ],
  },
  {
    slug: 'backup-restore-save',
    title: 'How to Back Up and Restore Your Subway Surfers City Save',
    description:
      'Keep a copy of your Subway Surfers City profile save before you edit it, and put the original back if anything goes wrong. Simple steps for Android.',
    h1: 'How to back up and restore your Subway Surfers City save',
    lede:
      'A backup is just a copy of the **profile** file. Make one before you edit anything, and you can always go back to exactly where you were.',
    steps: {
      h2: 'Make a backup',
      items: [
        { name: 'Close the game', text: 'Force stop Subway Surfers City (Settings › Apps › the game › **Force stop**).' },
        {
          name: 'Copy the profile file',
          text: 'Copy **profile** from Android › data › com.sybogames… › files › enc to somewhere safe, such as your computer or Downloads.',
        },
        {
          name: 'Rename the copy',
          text: 'Give the copy a dated name, such as **profile-backup-2026-12-19**, so you can tell your backups apart.',
        },
      ],
    },
    sections: [
      {
        h2: 'Restore a backup',
        paras: [
          'Force stop the game, rename your backup back to exactly **profile** (no extension), and copy it over the file in Android › data › com.sybogames… › files › enc. When you open the game, it loads your old progress.',
        ],
      },
      {
        h2: 'Cloud saves',
        paras: [
          'If your progress is linked to a cloud save, the game may load the online copy instead of the file on your phone. Your backup is still useful: it’s a complete copy of your progress at the moment you made it.',
        ],
      },
    ],
  },
  {
    slug: 'mod-apk-vs-save-editor',
    title: 'Subway Surfers City Mod APK vs Save Editor: Which Is Safer?',
    description:
      'Thinking about a Subway Surfers City mod APK or coins hack? How they differ from editing your own save, and why a save editor is the safer way to get coins.',
    h1: 'Subway Surfers City mod APK vs a save editor',
    lede:
      'There are two common ways people try to get more coins and keys: install a modified copy of the game, or edit the save file of the real one. They carry very different risks.',
    sections: [
      {
        h2: 'What a mod APK is',
        paras: [
          'A mod APK is a modified copy of the game app, downloaded from outside the Play Store and installed in place of the real one.',
          '**It comes from an unknown source.** Anyone can repackage an app, and modified APKs are a common way to spread malware.',
          '**It replaces the official app.** It’s signed differently, so you usually have to uninstall the real game first, which can delete the progress stored on your phone. It also won’t update from the Play Store.',
        ],
      },
      {
        h2: 'What a save editor does instead',
        paras: [
          'A save editor like Coins City doesn’t touch the game app. You keep the official Subway Surfers City from the Play Store, and change values in your own save file: coins, keys, surfers, boards and so on.',
          'Coins City runs in your browser, so there’s nothing to install, and your file is never uploaded. Only the values you change are written.',
        ],
      },
      {
        h2: 'Watch out for “coin generators”',
        paras: [
          'Websites that promise free coins in exchange for your account login, or after a “human verification” survey, are scams. A website can’t add coins to your game.',
        ],
      },
      {
        h2: 'Is editing your save risk-free?',
        paras: [
          'No. Editing saves isn’t supported by the game’s makers, so there’s always some risk, especially for online features such as leaderboards. Keep a backup of your original profile file so you can put it back at any time.',
        ],
      },
    ],
  },
];

// Every guide in the link list must exist here, and the other way round.
const missing = GUIDE_LINKS.filter((l) => !GUIDES.some((g) => g.slug === l.slug)).map((l) => l.slug);
if (missing.length) throw new Error(`Guides listed without content: ${missing.join(', ')}`);
