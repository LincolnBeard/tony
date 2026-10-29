/* DEMO raw / ungraded binder seed — SAMPLE / ILLUSTRATIVE ONLY.
   A small invented binder (14 rows across 2 binders) so the demo's
   Graded | Raw toggle, raw detail pages and raw totals render with
   plausible content. Every card named is a well-known printing, but
   the quantities, prices and ownership are invented for the demo —
   this is NOT the private deployment's binder data, which is never
   committed. Prices are per copy, labelled with the demo source. */
export type RawSeedRow = {
  name: string; printing: string; language: string; rarity: string;
  binder: number; section: string; quantity: number; estValueUsd: number;
  source: string; valueNote: string; variantFlag: number; sortOrder: number;
};
export const RAW_SEED: RawSeedRow[] = [
  { name: "Charizard", printing: "Base Set 4/102", language: "EN", rarity: "Rare Holo", binder: 1, section: "Fire", quantity: 1, estValueUsd: 285, source: "PriceCharting raw", valueNote: "", variantFlag: 0, sortOrder: 0 },
  { name: "Blastoise", printing: "Base Set 2/102", language: "EN", rarity: "Rare Holo", binder: 1, section: "Water", quantity: 1, estValueUsd: 165, source: "PriceCharting raw", valueNote: "", variantFlag: 0, sortOrder: 1 },
  { name: "Venusaur", printing: "Base Set 15/102", language: "EN", rarity: "Rare Holo", binder: 1, section: "Grass", quantity: 1, estValueUsd: 118, source: "PriceCharting raw", valueNote: "", variantFlag: 0, sortOrder: 2 },
  { name: "Pikachu", printing: "Base Set 58/102", language: "EN", rarity: "Common", binder: 1, section: "Lightning", quantity: 2, estValueUsd: 42, source: "PriceCharting raw", valueNote: "Demo note: red-cheeks vs yellow-cheeks variant unconfirmed — priced as the cheaper variant.", variantFlag: 1, sortOrder: 3 },
  { name: "Gengar", printing: "Fossil 5/62", language: "EN", rarity: "Rare Holo", binder: 1, section: "Psychic", quantity: 1, estValueUsd: 64, source: "PriceCharting raw", valueNote: "", variantFlag: 0, sortOrder: 4 },
  { name: "Dragonite", printing: "Fossil 4/62", language: "EN", rarity: "Rare Holo", binder: 1, section: "Colorless", quantity: 1, estValueUsd: 72, source: "PriceCharting raw", valueNote: "", variantFlag: 0, sortOrder: 5 },
  { name: "Mewtwo", printing: "Base Set 10/102", language: "EN", rarity: "Rare Holo", binder: 1, section: "Psychic", quantity: 1, estValueUsd: 36, source: "PriceCharting raw", valueNote: "", variantFlag: 0, sortOrder: 6 },
  { name: "Charizard ex", printing: "Scarlet & Violet 151 199/165", language: "EN", rarity: "Special Illustration Rare", binder: 2, section: "Chase", quantity: 1, estValueUsd: 88, source: "PriceCharting raw", valueNote: "", variantFlag: 0, sortOrder: 0 },
  { name: "Mew ex", printing: "Scarlet & Violet 151 216/165", language: "EN", rarity: "Special Illustration Rare", binder: 2, section: "Chase", quantity: 1, estValueUsd: 71, source: "PriceCharting raw", valueNote: "", variantFlag: 0, sortOrder: 1 },
  { name: "Umbreon VMAX", printing: "Evolving Skies 215/203", language: "EN", rarity: "Alternate Art Secret", binder: 2, section: "Chase", quantity: 1, estValueUsd: 185, source: "PriceCharting raw", valueNote: "", variantFlag: 0, sortOrder: 2 },
  { name: "Gengar VMAX", printing: "Fusion Strike 271/264", language: "EN", rarity: "Alternate Art Secret", binder: 2, section: "Chase", quantity: 1, estValueUsd: 118, source: "PriceCharting raw", valueNote: "", variantFlag: 0, sortOrder: 3 },
  { name: "Eevee ex", printing: "Prismatic Evolutions 167/131", language: "EN", rarity: "Special Illustration Rare", binder: 2, section: "Chase", quantity: 1, estValueUsd: 54, source: "PriceCharting raw", valueNote: "", variantFlag: 0, sortOrder: 4 },
  { name: "Snorlax", printing: "Chilling Reign 224/198", language: "EN", rarity: "Alternate Art Secret", binder: 2, section: "Modern", quantity: 3, estValueUsd: 27, source: "PriceCharting raw", valueNote: "", variantFlag: 0, sortOrder: 5 },
  { name: "Magikarp", printing: "Paldea Evolved 203/193", language: "EN", rarity: "Illustration Rare", binder: 2, section: "Modern", quantity: 1, estValueUsd: 44, source: "PriceCharting raw", valueNote: "", variantFlag: 0, sortOrder: 6 },
];
