// Literal "Who Would Win?" meme photography registry (zero AI, zero GW IP).
// 6 images are bundled locally in ./assets/memes/; the other 13 load from verified
// Wikimedia Commons Special:FilePath endpoints with graceful fallback to doodles.js.

export const MEME_ART = {
  cadian: {
    src: "./assets/memes/cadian.jpg",
    label: "actual flashlight",
    alt: "An everyday flashlight",
    author: "Wikimedia Commons contributor",
    license: "CC BY-SA 3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/Category:Flashlights",
  },
  gretchin: {
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/Green_Tree_Frog_-_Hyla_cinerea_(50064869521).jpg?width=500",
    label: "actual green frog",
    alt: "Green tree frog (Hyla cinerea)",
    author: "Christina Butler",
    license: "CC BY 2.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Green_Tree_Frog_-_Hyla_cinerea_(50064869521).jpg",
  },
  termagant: {
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/Praying_mantis_closeup.jpg?width=500",
    label: "actual hungry bug",
    alt: "Close-up of a praying mantis",
    author: "Vinayaraj",
    license: "CC BY-SA 3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Praying_mantis_closeup.jpg",
  },
  krieg: {
    src: "./assets/memes/krieg.jpg",
    label: "actual trench shovel",
    alt: "WWI entrenching shovel",
    author: "Wikimedia Commons contributor",
    license: "CC BY 2.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/Category:Entrenching_tools",
  },
  fire_warrior: {
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/Paracanthurus-hepatus-paletten-doktorfisch.jpg?width=500",
    label: "actual blue fish",
    alt: "Royal Blue Tang fish",
    author: "Holger Krisp",
    license: "CC BY 3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Paracanthurus-hepatus-paletten-doktorfisch.jpg",
  },
  ork_boy: {
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/Couperet_%C3%A0_d%C3%A9biter_les_lapins_04.jpg?width=500",
    label: "actual choppa",
    alt: "Heavy steel meat cleaver",
    author: "Coyau",
    license: "CC BY-SA 3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Couperet_%C3%A0_d%C3%A9biter_les_lapins_04.jpg",
  },
  necron_warrior: {
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/Skeleton_halloween.jpg?width=500",
    label: "actual spooky skeleton",
    alt: "Halloween skeleton decoration",
    author: "Sister72",
    license: "CC BY 2.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Skeleton_halloween.jpg",
  },
  intercessor: {
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/Ultramarinepigment.jpg?width=500",
    label: "actual ultramarine",
    alt: "Pile of vivid ultramarine blue pigment",
    author: "Palladian",
    license: "Public domain",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Ultramarinepigment.jpg",
  },
  custodian: {
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/Banana-Single.jpg?width=500",
    label: "actual banana",
    alt: "A single ripe yellow banana",
    author: "Evan-Amos",
    license: "CC BY-SA 3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Banana-Single.jpg",
  },
  deathwing: {
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/Flanged_mace_Volga_Bulgaria_GIM.jpg?width=500",
    label: "actual bonk mace",
    alt: "Medieval bronze flanged mace",
    author: "Лапоть",
    license: "CC0 1.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Flanged_mace_Volga_Bulgaria_GIM.jpg",
  },
  guo: {
    src: "./assets/memes/guo.jpg",
    label: "actual pea soup",
    alt: "Bowl of green split pea soup",
    author: "Wikimedia Commons contributor",
    license: "CC0 1.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/Category:Pea_soup",
  },
  nightbringer: {
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/A_ghost_for_halloween_-_Flickr_-_Stiller_Beobachter.jpg?width=500",
    label: "actual spooky ghost",
    alt: "Spooky Halloween ghost",
    author: "Stiller Beobachter",
    license: "CC BY 2.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:A_ghost_for_halloween_-_Flickr_-_Stiller_Beobachter.jpg",
  },
  guilliman: {
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/General_ledger_example.jpg?width=500",
    label: "actual spreadsheet",
    alt: "General ledger accounting spreadsheet",
    author: "Bgibbs (WMF)",
    license: "CC BY-SA 4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:General_ledger_example.jpg",
  },
  mortarion: {
    src: "./assets/memes/mortarion.jpg",
    label: "actual death's-head moth",
    alt: "Death's-Head Hawkmoth (Acherontia atropos)",
    author: "Wikimedia Commons contributor",
    license: "CC BY-SA 4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/Category:Acherontia_atropos",
  },
  angron: {
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/Sally_Lightfoot_crab_(4202519454).jpg?width=500",
    label: "actual angry red crab",
    alt: "Bright red Sally Lightfoot crab",
    author: "Peter Wilton",
    license: "CC BY 2.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Sally_Lightfoot_crab_(4202519454).jpg",
  },
  baneblade: {
    src: "./assets/memes/baneblade.jpg",
    label: "actual chunky tank",
    alt: "WWI British Mark IV tank",
    author: "Public domain archive",
    license: "Public domain",
    sourceUrl: "https://commons.wikimedia.org/wiki/Category:Mark_IV_tank",
  },
  castellan: {
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/Tin_toy_robot_(25405001885).jpg?width=500",
    label: "actual tall toy robot",
    alt: "Vintage tin toy robot",
    author: "Thomas Quine",
    license: "CC BY 2.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Tin_toy_robot_(25405001885).jpg",
  },
  stompa: {
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/Vuilnisemmer.jpg?width=500",
    label: "actual metal trash can",
    alt: "Galvanized iron trash can",
    author: "Rasbak",
    license: "CC BY-SA 3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Vuilnisemmer.jpg",
  },
  warlord: {
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/Cologne_Cathedral.jpg?width=500",
    fallbackSrc: "./assets/memes/warlord.jpg",
    label: "actual cathedral",
    alt: "Towering Gothic cathedral facade",
    author: "FJK71 / Tetraktys (fallback: Édouard Baldus)",
    license: "CC BY-SA 3.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Cologne_Cathedral.jpg",
  },
};

function escAttr(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

export function getMemeMeta(unitId) {
  const key = unitId === "marine" ? "intercessor" : unitId;
  return MEME_ART[key] || MEME_ART.cadian;
}

export function renderMemeHTML(unitId, side = "A") {
  const m = getMemeMeta(unitId);
  const flipCls = side === "B" ? " is-flipped" : "";
  const fbAttr = m.fallbackSrc ? ` data-fallback-src="${escAttr(m.fallbackSrc)}"` : "";
  return `<div class="meme-photo-wrap${flipCls}">
    <img class="portrait-img" src="${escAttr(m.src)}"${fbAttr} referrerpolicy="no-referrer" alt="${escAttr(m.alt)}" loading="eager" decoding="async" />
    <span class="meme-photo-tag font-mono-num">${escAttr(m.label)}</span>
  </div>`;
}
