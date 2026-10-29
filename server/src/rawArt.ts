/* DEMO raw binder card art: actual card art for the demo seed's
   named printings, keyed by "binder:sortOrder" (the demo rawSeed's
   stable identity), served from the public Pokemon TCG image CDN
   (images.pokemontcg.io) — the same source the demo's graded
   CARD_ART uses. Keys match server/src/rawSeed.ts exactly. */
export const RAW_ART: Record<string, string> = {
  "1:0": "https://images.pokemontcg.io/base1/4_hires.png", // Charizard — Base Set 4/102
  "1:1": "https://images.pokemontcg.io/base1/2_hires.png", // Blastoise — Base Set 2/102
  "1:2": "https://images.pokemontcg.io/base1/15_hires.png", // Venusaur — Base Set 15/102
  "1:3": "https://images.pokemontcg.io/base1/58_hires.png", // Pikachu — Base Set 58/102
  "1:4": "https://images.pokemontcg.io/base3/5_hires.png", // Gengar — Fossil 5/62
  "1:5": "https://images.pokemontcg.io/base3/4_hires.png", // Dragonite — Fossil 4/62
  "1:6": "https://images.pokemontcg.io/base1/10_hires.png", // Mewtwo — Base Set 10/102
  "2:0": "https://images.pokemontcg.io/sv3pt5/199_hires.png", // Charizard ex — 151 199/165
  "2:1": "https://images.pokemontcg.io/sv3pt5/216_hires.png", // Mew ex — 151 216/165
  "2:2": "https://images.pokemontcg.io/swsh7/215_hires.png", // Umbreon VMAX — Evolving Skies 215/203
  "2:3": "https://images.pokemontcg.io/swsh8/271_hires.png", // Gengar VMAX — Fusion Strike 271/264
  "2:4": "https://images.pokemontcg.io/sv8pt5/167_hires.png", // Eevee ex — Prismatic Evolutions 167/131
  "2:5": "https://images.pokemontcg.io/swsh6/224_hires.png", // Snorlax — Chilling Reign 224/198
  "2:6": "https://images.pokemontcg.io/sv2/203_hires.png", // Magikarp — Paldea Evolved 203/193
};
