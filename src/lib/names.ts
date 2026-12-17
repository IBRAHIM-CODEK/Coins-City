/** Names for the IDs the game uses. Sourced from the original web decryptor; IDs not listed show as unknown. */

export type Currency = { tag: number; name: string; desc: string };

export const WALLET: Currency[] = [
  { tag: -633437229,  name: 'Coins',            desc: 'The main currency you collect during runs.' },
  { tag: -1085419483, name: 'Keys',             desc: 'The premium currency, used for special purchases.' },
  { tag: 1669706535,  name: 'Revive cans',      desc: 'Let you keep going after you crash in a run.' },
  { tag: -1509662453, name: 'Board tokens',     desc: 'Used to unlock and upgrade boards.' },
  { tag: -1878560402, name: 'Character tokens', desc: 'Used to unlock and upgrade surfers.' },
  { tag: 722065917,   name: 'Tickets',          desc: 'Event tickets.' },
];
export const SURFERS: Record<string, string> = {
  "-1836944478":"Jake","1900660162":"Tricky","2129411796":"Fresh","1936280213":"Prince K","1614866432":"Miss Maia",
  "135046766":"Monique","1663244716":"Yutani","823378763":"Harini","1804257387":"Ninja One","-502265868":"Noon",
  "1363767693":"Jenny","-518167090":"Wei","849273384":"Spike","1200047034":"Ella","1120354844":"Jay","581326566":"Billy",
  "-1505268145":"Rosalita","299562833":"Tasha","-1733051898":"Jaewoo","1887684367":"Tagbot","852717139":"Lucy",
  "-2125407733":"Georgie","-1534276928":"V3ctor","-2075784936":"Zara","-2116248615":"Lilah","966716028":"Ash",
};
export const BOARDS: Record<string, string> = {
  "857306595":"Home Runner","821107692":"Trasher","1016074756":"Peace Of Grind","797961277":"Naughty & Nice",
  "1346993456":"Globetrotter","-2027086747":"Grandmaster","-2028224723":"Djinn's Fortune","-1569537423":"Honeycomb",
  "-282672473":"Flame Tamer","-573684740":"Wakizashi","463203314":"Knockout","-2089484430":"Spaced Invader",
  "1092080220":"Pawsome","-875752536":"Dog City","-1017845163":"Sub Surf Classic","-1886993925":"Vaunted",
  "-425685755":"Zephyr Cruiser","-1101319815":"Eye Of The Viper","-1995581156":"Day Of The Shred","-487324792":"Sweet Street",
  "-1946062440":"G-Tiger","-2014824727":"Cy-Board","369661746":"Cobweb","1389875337":"Super Hooper","-268124908":"H4X0R",
  "-762458939":"Pouncer","-1702093280":"Aquiline",
};
export const NAME_FOR: Record<string, string> = {
  ...SURFERS,
  ...BOARDS,
  ...Object.fromEntries(WALLET.map((w) => [String(w.tag), w.name])),
};
