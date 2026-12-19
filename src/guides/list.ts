/**
 * The guide pages: their addresses and link text. Kept separate from the guide content
 * (content.ts) so the editor's own bundle only carries this short list.
 */
export type GuideLink = { slug: string; link: string };

export const GUIDE_LINKS: GuideLink[] = [
  { slug: 'edit-coins', link: 'How to edit coins and keys' },
  { slug: 'unlock-all-surfers', link: 'How to unlock all surfers and boards' },
  { slug: 'save-file-location', link: 'Where the save file is on Android' },
  { slug: 'backup-restore-save', link: 'How to back up and restore your save' },
  { slug: 'mod-apk-vs-save-editor', link: 'Mod APK or save editor: which is safer?' },
];
