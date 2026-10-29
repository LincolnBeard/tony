/* DEMO raw binder card art: actual card art for the demo seed's
   named printings, keyed by "binder:sortOrder" (the demo rawSeed's
   stable identity), stored as same-origin /card-art/* paths
   (vercel.json proxies them to the Pokemon TCG image CDN) — the
   same convention the demo's graded CARD_ART uses. Keys match
   server/src/rawSeed.ts exactly. */
export const RAW_ART: Record<string, string> = {
  "1:0": "/card-art/base1/4.png", // Charizard — Base Set 4/102
  "1:1": "/card-art/base1/2.png", // Blastoise — Base Set 2/102
  "1:2": "/card-art/base1/15.png", // Venusaur — Base Set 15/102
  "1:3": "/card-art/base1/58.png", // Pikachu — Base Set 58/102
  "1:4": "/card-art/base3/5.png", // Gengar — Fossil 5/62
  "1:5": "/card-art/base3/4.png", // Dragonite — Fossil 4/62
  "1:6": "/card-art/base1/10.png", // Mewtwo — Base Set 10/102
  "2:0": "/card-art/sv3pt5/199.png", // Charizard ex — 151 199/165
  "2:1": "/card-art/sv3pt5/216.png", // Mew ex — 151 216/165
  "2:2": "/card-art/swsh7/215.png", // Umbreon VMAX — Evolving Skies 215/203
  "2:3": "/card-art/swsh8/271.png", // Gengar VMAX — Fusion Strike 271/264
  "2:4": "/card-art/sv8pt5/167.png", // Eevee ex — Prismatic Evolutions 167/131
  "2:5": "/card-art/swsh6/224.png", // Snorlax — Chilling Reign 224/198
  "2:6": "/card-art/sv2/203.png", // Magikarp — Paldea Evolved 203/193
};
