"use strict";

/*
============================================================
 POKÉMON FIGHTER
 GAME.JS
 UNIVERSAL BATTLE ENGINE
============================================================

 FEATURES

 - Works with Pokémon loaded dynamically from PokéAPI
 - Uses exact Pokémon selected on Home
 - No hard-coded Gengar
 - Pokémon-specific attacks
 - Pokémon-specific move names
 - Fast P2 AI
 - Player and enemy always face each other
 - Jump
 - Move
 - Dodge
 - Block
 - Attack
 - Projectiles
 - Particles
 - VFX
 - Hit effects
 - Attack animation
 - Idle animation
 - Jump animation
 - Damage numbers
 - Combo
 - Screen shake
 - One requestAnimationFrame loop
============================================================
*/

/* ============================================================
   CONFIG
============================================================ */

const GAME = {
  width: 1200,
  height: 650,

  ground: 505,

  gravity: 1.18,
  jumpPower: -19,

  playerSpeed: 6.2,
  enemySpeed: 5.7,

  maxHP: 100,

  minDistance: 115,

  attackCooldown: 430,
  attackDuration: 270,
  attackHitFrame: 155,

  maxParticles: 140,
  maxProjectiles: 10,
  maxEffects: 30,
  maxFloatingTexts: 10,

  playerStartX: 300,
  enemyStartX: 900,
};

/* ============================================================
   TYPE MOVE DATA
============================================================ */

const TYPE_MOVES = {
  normal: {
    name: "Quick Attack",
    type: "normal",
    damage: 16,
    range: 260,
    projectile: true,
    color: "#f1f1df",
    speed: 14,
  },

  fire: {
    name: "Flamethrower",
    type: "fire",
    damage: 20,
    range: 270,
    projectile: true,
    color: "#ff6a22",
    speed: 12,
  },

  water: {
    name: "Water Pulse",
    type: "water",
    damage: 18,
    range: 280,
    projectile: true,
    color: "#42b9ff",
    speed: 13,
  },

  electric: {
    name: "Thunderbolt",
    type: "electric",
    damage: 20,
    range: 300,
    projectile: true,
    color: "#ffe34a",
    speed: 15,
  },

  grass: {
    name: "Vine Whip",
    type: "grass",
    damage: 18,
    range: 260,
    projectile: true,
    color: "#62db65",
    speed: 12,
  },

  ice: {
    name: "Ice Beam",
    type: "ice",
    damage: 21,
    range: 330,
    projectile: true,
    color: "#8eeaff",
    speed: 17,
  },

  fighting: {
    name: "Aura Strike",
    type: "fighting",
    damage: 22,
    range: 250,
    projectile: true,
    color: "#62b7ff",
    speed: 13,
  },

  poison: {
    name: "Poison Burst",
    type: "poison",
    damage: 18,
    range: 270,
    projectile: true,
    color: "#bd68e8",
    speed: 11,
  },

  ground: {
    name: "Earth Power",
    type: "ground",
    damage: 21,
    range: 260,
    projectile: true,
    color: "#c99b61",
    speed: 10,
  },

  flying: {
    name: "Air Slash",
    type: "flying",
    damage: 18,
    range: 290,
    projectile: true,
    color: "#b7e4ff",
    speed: 14,
  },

  psychic: {
    name: "Psychic",
    type: "psychic",
    damage: 22,
    range: 310,
    projectile: true,
    color: "#ff78d5",
    speed: 12,
  },

  bug: {
    name: "Bug Buzz",
    type: "bug",
    damage: 18,
    range: 290,
    projectile: true,
    color: "#a9d63d",
    speed: 13,
  },

  rock: {
    name: "Rock Throw",
    type: "rock",
    damage: 21,
    range: 290,
    projectile: true,
    color: "#b9a27d",
    speed: 9,
  },

  ghost: {
    name: "Shadow Ball",
    type: "ghost",
    damage: 21,
    range: 310,
    projectile: true,
    color: "#a75bea",
    speed: 11,
  },

  dragon: {
    name: "Dragon Pulse",
    type: "dragon",
    damage: 23,
    range: 320,
    projectile: true,
    color: "#7786ff",
    speed: 13,
  },

  dark: {
    name: "Dark Pulse",
    type: "dark",
    damage: 22,
    range: 300,
    projectile: true,
    color: "#77667c",
    speed: 12,
  },

  steel: {
    name: "Metal Burst",
    type: "steel",
    damage: 21,
    range: 260,
    projectile: true,
    color: "#b8c8d8",
    speed: 12,
  },

  fairy: {
    name: "Fairy Wind",
    type: "fairy",
    damage: 20,
    range: 290,
    projectile: true,
    color: "#ff9dd7",
    speed: 12,
  },
};

/* ============================================================
   TYPE EFFECTIVENESS

   The standard Pokémon type chart — attacker type -> defender
   type -> damage multiplier (2 = super effective, 0.5 = not very
   effective, 0 = no effect). Anything not listed for a given
   attacking type is a normal (1x) hit. Applied in hitTarget() to
   whatever move actually lands, using the move's type and the
   target's own Pokémon type(s) — a move can be resisted by one of
   a dual-type Pokémon's types and be super effective against the
   other; both multipliers apply.
============================================================ */

const TYPE_EFFECTIVENESS = {
  normal: { rock: 0.5, ghost: 0, steel: 0.5 },
  fire: {
    fire: 0.5,
    water: 0.5,
    grass: 2,
    ice: 2,
    bug: 2,
    rock: 0.5,
    dragon: 0.5,
    steel: 2,
  },
  water: { fire: 2, water: 0.5, grass: 0.5, ground: 2, rock: 2, dragon: 0.5 },
  electric: {
    water: 2,
    electric: 0.5,
    grass: 0.5,
    ground: 0,
    flying: 2,
    dragon: 0.5,
  },
  grass: {
    fire: 0.5,
    water: 2,
    grass: 0.5,
    poison: 0.5,
    ground: 2,
    flying: 0.5,
    bug: 0.5,
    rock: 2,
    dragon: 0.5,
    steel: 0.5,
  },
  ice: {
    fire: 0.5,
    water: 0.5,
    grass: 2,
    ice: 0.5,
    ground: 2,
    flying: 2,
    dragon: 2,
    steel: 0.5,
  },
  fighting: {
    normal: 2,
    ice: 2,
    poison: 0.5,
    flying: 0.5,
    psychic: 0.5,
    bug: 0.5,
    rock: 2,
    ghost: 0,
    dark: 2,
    steel: 2,
    fairy: 0.5,
  },
  poison: {
    grass: 2,
    poison: 0.5,
    ground: 0.5,
    rock: 0.5,
    ghost: 0.5,
    steel: 0,
    fairy: 2,
  },
  ground: {
    fire: 2,
    electric: 2,
    grass: 0.5,
    poison: 2,
    flying: 0,
    bug: 0.5,
    rock: 2,
    steel: 2,
  },
  flying: {
    electric: 0.5,
    grass: 2,
    fighting: 2,
    bug: 2,
    rock: 0.5,
    steel: 0.5,
  },
  psychic: { fighting: 2, poison: 2, psychic: 0.5, dark: 0, steel: 0.5 },
  bug: {
    fire: 0.5,
    grass: 2,
    fighting: 0.5,
    poison: 0.5,
    flying: 0.5,
    psychic: 2,
    ghost: 0.5,
    dark: 2,
    steel: 0.5,
    fairy: 0.5,
  },
  rock: {
    fire: 2,
    ice: 2,
    fighting: 0.5,
    ground: 0.5,
    flying: 2,
    bug: 2,
    steel: 0.5,
  },
  ghost: { normal: 0, psychic: 2, ghost: 2, dark: 0.5 },
  dragon: { dragon: 2, steel: 0.5, fairy: 0 },
  dark: { fighting: 0.5, psychic: 2, ghost: 2, dark: 0.5, fairy: 0.5 },
  steel: {
    fire: 0.5,
    water: 0.5,
    electric: 0.5,
    ice: 2,
    rock: 2,
    steel: 0.5,
    fairy: 2,
  },
  fairy: { fire: 0.5, fighting: 2, poison: 0.5, dragon: 2, dark: 2, steel: 0.5 },
};

/* Every type a Pokémon has, lower-cased ("fire", "flying", ...),
   from either a normalized `{ types: [...] }` array or the raw
   PokéAPI shape (`{ type: { name } }` entries). */
function getPokemonTypes(pokemon) {
  if (!pokemon || !Array.isArray(pokemon.types)) {
    return ["normal"];
  }

  const list = pokemon.types
    .map(function (t) {
      if (t && t.type && t.type.name) return t.type.name;
      if (t && t.name) return t.name;
      if (typeof t === "string") return t;
      return null;
    })
    .filter(Boolean);

  return list.length ? list : ["normal"];
}

/* Combined multiplier of `moveType` against every type the
   defending Pokémon has — 4x/quadruple weaknesses and 0x immunities
   both fall out of this naturally since each of the defender's
   types is looked up and multiplied together. */
function typeEffectivenessMultiplier(moveType, defenderPokemon) {
  const chart = TYPE_EFFECTIVENESS[moveType];

  if (!chart) return 1;

  return getPokemonTypes(defenderPokemon).reduce(function (mult, defType) {
    const factor = chart[defType];

    return typeof factor === "number" ? mult * factor : mult;
  }, 1);
}

/* ============================================================
   LEGENDARY / MYTHICAL POKÉMON

   A curated set of species that hit noticeably harder and shrug
   off noticeably more damage than an ordinary Pokémon — Mew,
   Mewtwo, the box legendaries, etc. There's no separate "max HP"
   number anywhere in this engine (every fighter's health bar is
   just a 0-100 gauge), so the way to make one of these feel like
   it has way more effective HP is to have it simply take less
   damage per hit; scaling its outgoing damage up the same way
   makes it hit as hard as it survives. Both numbers apply in
   hitTarget() below, using whichever side (attacker/defender) the
   Pokémon is on for that hit.
============================================================ */

const LEGENDARY_DAMAGE_TAKEN_MULT = 0.55; // takes ~45% less damage
const LEGENDARY_DAMAGE_DEALT_MULT = 1.65; // deals ~65% more damage

const LEGENDARY_POKEMON = new Set(
  [
    "mew",
    "mewtwo",
    "articuno",
    "zapdos",
    "moltres",
    "raikou",
    "entei",
    "suicune",
    "lugia",
    "ho-oh",
    "celebi",
    "regirock",
    "regice",
    "registeel",
    "latias",
    "latios",
    "kyogre",
    "groudon",
    "rayquaza",
    "jirachi",
    "deoxys",
    "uxie",
    "mesprit",
    "azelf",
    "dialga",
    "palkia",
    "giratina",
    "giratina-altered",
    "giratina-origin",
    "heatran",
    "regigigas",
    "cresselia",
    "phione",
    "manaphy",
    "darkrai",
    "shaymin",
    "shaymin-land",
    "shaymin-sky",
    "arceus",
    "victini",
    "cobalion",
    "terrakion",
    "virizion",
    "tornadus",
    "thundurus",
    "landorus",
    "reshiram",
    "zekrom",
    "kyurem",
    "keldeo",
    "meloetta",
    "genesect",
    "xerneas",
    "yveltal",
    "zygarde",
    "diancie",
    "hoopa",
    "volcanion",
    "type-null",
    "silvally",
    "tapu-koko",
    "tapu-lele",
    "tapu-bulu",
    "tapu-fini",
    "cosmog",
    "cosmoem",
    "solgaleo",
    "lunala",
    "necrozma",
    "magearna",
    "marshadow",
    "zeraora",
    "meltan",
    "melmetal",
    "zacian",
    "zamazenta",
    "eternatus",
    "kubfu",
    "urshifu",
    "zarude",
    "regieleki",
    "regidrago",
    "glastrier",
    "spectrier",
    "calyrex",
    "enamorus",
    "wo-chien",
    "chien-pao",
    "ting-lu",
    "chi-yu",
    "koraidon",
    "miraidon",
    "ogerpon",
    "terapagos",
    "pecharunt",
  ].map(cleanPokemonName),
);

/* PokéAPI default-form names carry a form suffix (landorus-incarnate,
   deoxys-normal, keldeo-ordinary, zygarde-50 …). Strip it so those
   still count as legendary. Species whose real name contains a hyphen
   are matched whole first. */
function isLegendaryPokemon(pokemon) {
  if (!pokemon || !pokemon.name) return false;

  const full = cleanPokemonName(pokemon.name);

  if (LEGENDARY_POKEMON.has(full)) return true;

  const raw = String(pokemon.name).toLowerCase();

  // Hyphenated species: ho-oh, type-null, tapu-*, wo-chien, ...
  const parts = raw.split("-");

  for (let n = parts.length - 1; n >= 1; n--) {
    if (LEGENDARY_POKEMON.has(cleanPokemonName(parts.slice(0, n).join("-")))) {
      return true;
    }
  }

  return false;
}

/* ============================================================
   POKÉMON MOVE NAMES
============================================================ */

const POKEMON_MOVE_NAMES = {
  pikachu: "Thunderbolt",
  raichu: "Thunderbolt",

  charizard: "Flamethrower",
  charmeleon: "Flamethrower",
  charmander: "Ember",

  squirtle: "Water Pulse",
  wartortle: "Water Pulse",
  blastoise: "Hydro Pump",

  bulbasaur: "Vine Whip",
  ivysaur: "Vine Whip",
  venusaur: "Solar Beam",

  gengar: "Shadow Ball",

  mewtwo: "Psystrike",
  mew: "Psychic",

  lucario: "Aura Sphere",

  greninja: "Water Shuriken",

  gyarados: "Hydro Pump",

  dragonite: "Dragon Pulse",

  garchomp: "Dragon Claw",

  eevee: "Swift",

  jolteon: "Thunderbolt",

  flareon: "Flamethrower",

  vaporeon: "Water Pulse",

  sylveon: "Fairy Wind",

  cinderace: "Pyro Ball",

  incineroar: "Darkest Lariat",

  dragapult: "Shadow Ball",

  annihilape: "Rage Fist",
};

/* ============================================================
   ARTWORK ORIENTATION OVERRIDES
============================================================

Most official-artwork sprites face LEFT by default, which is
what the mirroring math in drawPokemonImage() assumes.

A handful of Pokémon are drawn in action poses that face
RIGHT instead (e.g. Blaziken's kicking pose). List those
here so they get mirrored the opposite way.

Add more names to this list as you spot them facing the
wrong way in-battle.
============================================================ */

const ARTWORK_FACES_RIGHT = new Set(["blaziken"]);

/* Per-Pokémon fixes saved by the player: press [ to flip your Pokémon's
   direction, ] to flip the opponent's (remembered on this device). */
const FACING_OVERRIDES = (() => {
  try {
    return JSON.parse(localStorage.getItem("pf-facing") || "{}");
  } catch (e) {
    return {};
  }
})();

function getArtworkNaturalFacing(pokemon) {
  const name = cleanPokemonName(pokemon && pokemon.name);

  /*
  1  = artwork naturally faces RIGHT
  -1 = artwork naturally faces LEFT (default)
  */

  if (Object.prototype.hasOwnProperty.call(FACING_OVERRIDES, name)) {
    return FACING_OVERRIDES[name] > 0 ? 1 : -1;
  }

  return ARTWORK_FACES_RIGHT.has(name) ? 1 : -1;
}

/* ============================================================
   MOVE TYPE OVERRIDES
============================================================ */

const MOVE_TYPE_OVERRIDE = {
  Thunderbolt: "electric",
  Flamethrower: "fire",
  Ember: "fire",

  HydroPump: "water",
  "Hydro Pump": "water",

  "Water Pulse": "water",
  "Water Shuriken": "water",

  "Vine Whip": "grass",
  "Solar Beam": "grass",

  "Shadow Ball": "ghost",

  Psystrike: "psychic",
  Psychic: "psychic",

  "Aura Sphere": "fighting",

  "Dragon Pulse": "dragon",
  "Dragon Claw": "dragon",

  Swift: "normal",

  "Fairy Wind": "fairy",

  "Pyro Ball": "fire",

  "Darkest Lariat": "dark",

  "Rage Fist": "ghost",
};

/* ============================================================
   STATE
============================================================ */

let playerPokemon = {
  id: 25,
  name: "pikachu",
  types: [],
};

let enemyPokemon = {
  id: 6,
  name: "charizard",
  types: [],
};

let playerMove = null;
let enemyMove = null;

/*
TEAM BATTLE STATE (6v6)

playerTeam / enemyTeam hold up to 6 normalized Pokémon each.
playerTeam[playerTeamIndex] / enemyTeam[enemyTeamIndex] is always
the Pokémon currently loaded into playerPokemon / enemyPokemon.
A single-Pokémon battle is just a team of length 1, so all the
old 1v1 code paths keep working unchanged.
*/

let playerTeam = [];
let enemyTeam = [];
let playerTeamIndex = 0;
let enemyTeamIndex = 0;

let canvas = null;
let ctx = null;

let gameRunning = false;
let animationId = null;
let lastTime = 0;

let battleEnded = false;
let screenShake = 0;

/* Set while a fainted Pokémon's KO pause (see beginKoPause) is
   running — both fighters are frozen (no movement, no attacks)
   until it clears. Local/AI and 2-player battles only; online
   battles are server-authoritative and don't run update() at
   all, so this has no effect there. */
let koPause = null;

let playerImage = null;
let enemyImage = null;

const imageCache = new Map();

const keys = Object.create(null);

/* Local 2-player mode: when true, the arrow-key side is driven by a
   second human on the same keyboard instead of the AI. */
let twoPlayerMode = false;

let particles = [];
let projectiles = [];
let effects = [];
let floatingTexts = [];

/* ============================================================
   FIGHTER CREATOR
============================================================ */

function createFighter(x, facing) {
  return {
    x: x,
    y: GAME.ground,

    vx: 0,
    vy: 0,

    hp: GAME.maxHP,

    /*
    IMPORTANT

    1 = face RIGHT
    -1 = face LEFT
    */

    facing: facing,

    jumping: false,

    attacking: false,
    blocking: false,
    dodging: false,
    invulnerable: false,

    attackTimer: 0,
    attackCooldown: 0,
    attackHit: false,

    hitTimer: 0,

    dodgeTimer: 0,

    combo: 0,
    comboTimer: 0,

    animationTime: 0,

    hitFlash: 0,

    aiThink: 0,
    aiAttackDelay: 0,
    aiBlockTimer: 0,

    /* Brief invulnerability window after a team switch-in. */
    swapTimer: 0,

    /* Cooldown that blocks switching again right after a switch. */
    switchLock: 0,
  };
}

/* ============================================================
   FIGHTERS
============================================================ */

const player = createFighter(GAME.playerStartX, 1);

const enemy = createFighter(GAME.enemyStartX, -1);

/* ============================================================
   UTILITIES
============================================================ */

/* ============================================================
   REAL-WORLD SIZE SCALE

   PokéAPI reports height in decimeters. We scale each Pokémon's
   on-screen size against a "reference" height so a Diglett looks
   tiny and an Onix looks enormous — always relative to whoever
   it's fighting, so the pair reads correctly no matter who else
   is on screen.
============================================================ */

const SIZE_REFERENCE_HEIGHT = 12; // ~1.2m, a roughly "average" Pokémon

function getSizeScale(pokemon) {
  const h =
    pokemon && typeof pokemon.height === "number" && pokemon.height > 0
      ? pokemon.height
      : SIZE_REFERENCE_HEIGHT;

  /* Square-root curve keeps huge height gaps (Wailord vs Joltik)
     dramatic but still playable — a straight linear scale would
     make tiny Pokémon nearly invisible and giants fill the screen. */

  const scale = Math.sqrt(h / SIZE_REFERENCE_HEIGHT);

  return clamp(scale, 0.52, 1.95);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function capitalize(value) {
  if (!value) {
    return "";
  }

  return (
    String(value).charAt(0).toUpperCase() + String(value).slice(1).toLowerCase()
  );
}

function cleanPokemonName(name) {
  return String(name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function formatPokemonName(name) {
  if (!name) {
    return "Pokémon";
  }

  return String(name)
    .split("-")
    .map(function (part) {
      return capitalize(part);
    })
    .join(" ");
}

/* Lowercase-hyphenated version of a display name, for the
   "trainer-pokemon" tag — same rule app.js's trainerNameSlug uses,
   duplicated here since game.js can't call an app.js function. */
function slugifyName(name) {
  const slug = String(name || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return slug || "trainer";
}

/* Online battles only: "trainer-pokemon" (e.g. "alex-charizard").
   Trainer names come from window.onlineTrainerNames — set by
   app.js's connectToMatch straight from the Firestore room doc it
   just used for matchmaking, NOT from the match server, since
   there's no guarantee the server passes an unrecognized "trainer"
   field on each Pokémon through unchanged. Falls back to the plain
   "Charizard" formatting for local/AI battles, or if the names
   genuinely aren't available yet (e.g. right at connection). */
/* Just the Pokémon's own name, in every mode including online —
   trainer names appear once, prominently, in the "TRAINER BATTLE!
   X VS Y" banner (see onlineBattleBannerText) instead of being
   prefixed onto every single name tag during the fight, which read
   as cluttered ("arman-jellicentmale" over the sprite, etc). */
function fighterLabel(pokemon) {
  return formatPokemonName(pokemon && pokemon.name);
}

/* ============================================================
   NORMALIZE POKÉMON
============================================================ */

function normalizePokemon(value) {
  if (!value) {
    return null;
  }

  if (typeof value === "number") {
    return {
      id: value,
      name: "pokemon-" + value,
      types: [],
    };
  }

  if (typeof value === "string") {
    return {
      id: null,
      name: value,
      types: [],
    };
  }

  if (typeof value === "object") {
    return {
      id: Number(value.id) || null,

      name: value.name || "pokemon",

      types: Array.isArray(value.types) ? value.types : [],

      moves: Array.isArray(value.moves) ? value.moves : [],

      stats: Array.isArray(value.stats) ? value.stats : [],

      sprites: value.sprites || null,

      /* Real-world height in decimeters, straight from PokéAPI.
         Used to draw each Pokémon at its size relative to its
         opponent instead of everyone being the same size. */
      height: Number(value.height) || null,

      /* Weight in hectograms (PokéAPI) — used by the Heavy Ball. */
      weight: Number(value.weight) || null,

      /* The Poké Ball this Pokémon was caught in (an id from app.js's
         BALL_TYPES). Online teams carry it so BOTH trainers see each
         Pokémon come out of the right ball. */
      ballId:
        typeof value.ballId === "string"
          ? value.ballId
          : typeof value.ball === "string"
            ? value.ball
            : null,

      /* A real, PokéAPI-derived signature move (fetched by
         app.js's resolveBattleMove), when available. getMove()
         prefers this over the generic type-based fallback so
         every Pokémon — not just the ~30 in POKEMON_MOVE_NAMES —
         fights with its own real attack. */
      realMove: value.realMove || null,

      /* Online battles only: the slugified trainer name this
         Pokémon belongs to (e.g. "alex"), sent alongside the team
         so both players can see whose Pokémon is whose. Absent
         for local/AI battles. */
      trainer: typeof value.trainer === "string" ? value.trainer : null,

      /* Damage carried over from a previous battle (app.js seeds
         this from the captured Pokémon's saved HP). The various
         team-init spots below only fall back to a full heal when
         this ISN'T already a number, so a captured Pokémon that
         went into a fight banged up stays banged up until it's
         actually healed with a Berry/Potion. */
      hp: typeof value.hp === "number" ? value.hp : null,

      /* Local/AI and 2-player battles only: up to 4 real moves
         (app.js's resolveLearnableMoves/getActiveMoves), bindable
         to hotkeys 1-4. Not sent over the online match protocol, so
         this is always null for an online opponent's Pokémon —
         online battles keep using the single realMove above until
         the match server itself understands multiple move slots. */
      moveSlots: Array.isArray(value.moveSlots) ? value.moveSlots : null,
    };
  }

  return null;
}

/* ============================================================
   GET POKÉMON TYPE
============================================================ */

function getPokemonType(pokemon) {
  if (pokemon && Array.isArray(pokemon.types) && pokemon.types.length) {
    const first = pokemon.types[0];

    if (first && first.type && first.type.name) {
      return first.type.name;
    }

    if (first && first.name) {
      return first.name;
    }
  }

  return "normal";
}

/* ============================================================
   GET MOVE
============================================================ */

function getMove(pokemon) {
  /*
  Prefer a real move fetched from PokéAPI (app.js's
  resolveBattleMove) — this is what makes every Pokémon use its
  own signature attack instead of a shared generic type move.
  */

  if (pokemon && pokemon.realMove) {
    return { ...pokemon.realMove };
  }

  const name = cleanPokemonName(pokemon && pokemon.name);

  const overrideName = POKEMON_MOVE_NAMES[name];

  if (overrideName) {
    const normalizedOverride = overrideName.toLowerCase();

    const moveKey = Object.keys(TYPE_MOVES).find(function (key) {
      return TYPE_MOVES[key].name.toLowerCase() === normalizedOverride;
    });

    if (moveKey) {
      return {
        ...TYPE_MOVES[moveKey],
      };
    }

    const type = MOVE_TYPE_OVERRIDE[overrideName] || getPokemonType(pokemon);

    return {
      ...(TYPE_MOVES[type] || TYPE_MOVES.normal),

      name: overrideName,
      type: type,
    };
  }

  const type = getPokemonType(pokemon);

  return {
    ...(TYPE_MOVES[type] || TYPE_MOVES.normal),
  };
}

/* ============================================================
   CREATE CANVAS
============================================================ */

function createCanvas() {
  const container = document.getElementById("game-container");

  if (!container) {
    console.error("#game-container not found.");

    return false;
  }

  container.style.position = "absolute";
  container.style.inset = "0";
  container.style.width = "100%";
  container.style.height = "100%";
  container.style.overflow = "hidden";

  if (canvas && canvas.parentElement === container) {
    return true;
  }

  canvas = document.createElement("canvas");

  canvas.id = "pokemon-battle-canvas";

  canvas.width = GAME.width;
  canvas.height = GAME.height;

  canvas.style.position = "absolute";
  canvas.style.left = "0";
  canvas.style.top = "0";

  canvas.style.width = "100%";
  canvas.style.height = "100%";

  canvas.style.display = "block";

  canvas.style.zIndex = "1";

  canvas.style.pointerEvents = "none";

  container.appendChild(canvas);

  ctx = canvas.getContext("2d", {
    alpha: false,
    desynchronized: true,
  });

  if (!ctx) {
    return false;
  }

  return true;
}

/* ============================================================
   IMAGE LOADER
============================================================ */

function loadPokemonImage(pokemon) {
  if (!pokemon) {
    return Promise.resolve(null);
  }

  const id = Number(pokemon.id);

  if (!id) {
    return Promise.resolve(null);
  }

  if (imageCache.has(id)) {
    return imageCache.get(id);
  }

  const promise = new Promise(function (resolve) {
    const image = new Image();

    image.crossOrigin = "anonymous";

    let fallbackUsed = false;

    image.onload = function () {
      resolve(image);
    };

    image.onerror = function () {
      if (!fallbackUsed) {
        fallbackUsed = true;

        image.src =
          "https://raw.githubusercontent.com/" +
          "PokeAPI/sprites/master/sprites/pokemon/" +
          id +
          ".png";

        return;
      }

      resolve(null);
    };

    image.src =
      "https://raw.githubusercontent.com/" +
      "PokeAPI/sprites/master/sprites/pokemon/" +
      "other/official-artwork/" +
      id +
      ".png";
  });

  imageCache.set(id, promise);

  return promise;
}

/* ============================================================
   FORCE LANDSCAPE FOR BATTLE
   If the real viewport is narrower than it is tall when a battle
   is open, visually rotate #battlefield-page 90° with a plain CSS
   transform so the battle renders in landscape.

   This intentionally avoids the native Fullscreen / Screen-
   Orientation-Lock APIs. Those behave inconsistently across
   devices, and on some Android builds (confirmed: MIUI/Redmi
   phones, whose system-level "Game Turbo" overlay intercepts
   fullscreen requests from the browser) calling them can crash
   the page outright instead of just failing gracefully. A CSS
   transform can't trigger any of that — it's just paint, so it
   works identically (and safely) on every device, including ones
   where the Fullscreen API would have been risky or unsupported.

   Which way is "up" after a 90° turn depends on which side of the
   phone the person naturally rotates toward, and we have no safe
   way to detect that — so BOTH rotation directions are supported.
   A small flip button (only shown while rotated) lets the player
   switch sides if the first guess renders upside-down for them,
   and the choice is remembered for next time.
============================================================ */

let battleOrientationResizeHandler = null;

const BATTLE_LANDSCAPE_DIRECTION_KEY = "pf_battle_landscape_direction";

function isPortraitViewport() {
  return window.innerWidth < window.innerHeight;
}

function getBattleLandscapeDirection() {
  try {
    return localStorage.getItem(BATTLE_LANDSCAPE_DIRECTION_KEY) === "left"
      ? "left"
      : "right";
  } catch (e) {
    return "right";
  }
}

function setBattleLandscapeDirection(direction) {
  try {
    localStorage.setItem(BATTLE_LANDSCAPE_DIRECTION_KEY, direction);
  } catch (e) {
    /* Private browsing / storage disabled — the choice just won't
       persist across sessions, which is fine. */
  }
}

function applyBattleOrientation() {
  const battlefield = document.getElementById("battlefield-page");

  if (!battlefield) {
    return;
  }

  const flipBtn = document.getElementById("battle-flip-orientation");

  if (isPortraitViewport()) {
    const direction = getBattleLandscapeDirection();

    battlefield.style.width = "100dvh";
    battlefield.style.height = "100dvw";
    battlefield.style.transformOrigin = "left top";

    if (direction === "right") {
      battlefield.style.top = "0";
      battlefield.style.left = "100%";
      battlefield.style.right = "auto";
      battlefield.style.bottom = "auto";
      battlefield.style.transform = "rotate(90deg)";
    } else {
      battlefield.style.top = "100%";
      battlefield.style.left = "0";
      battlefield.style.right = "auto";
      battlefield.style.bottom = "auto";
      battlefield.style.transform = "rotate(-90deg)";
    }

    battlefield.classList.add("force-landscape-rotate");

    if (flipBtn) {
      flipBtn.classList.remove("hidden");
    }
  } else {
    battlefield.style.top = "0";
    battlefield.style.left = "0";
    battlefield.style.right = "";
    battlefield.style.bottom = "";
    battlefield.style.width = "100dvw";
    battlefield.style.height = "100dvh";
    battlefield.style.transform = "";
    battlefield.style.transformOrigin = "";

    battlefield.classList.remove("force-landscape-rotate");

    if (flipBtn) {
      flipBtn.classList.add("hidden");
    }
  }
}

function flipBattleLandscapeDirection() {
  const next = getBattleLandscapeDirection() === "right" ? "left" : "right";

  setBattleLandscapeDirection(next);

  applyBattleOrientation();
}

function enterBattleLandscape() {
  try {
    applyBattleOrientation();

    battleOrientationResizeHandler = applyBattleOrientation;

    window.addEventListener("resize", battleOrientationResizeHandler);

    const flipBtn = document.getElementById("battle-flip-orientation");

    if (flipBtn && !flipBtn.dataset.wired) {
      flipBtn.dataset.wired = "1";

      flipBtn.onclick = flipBattleLandscapeDirection;
    }
  } catch (e) {
    /* Landscape is a nice-to-have — never let it block a battle
       from starting. */
  }
}

function exitBattleLandscape() {
  try {
    if (battleOrientationResizeHandler) {
      window.removeEventListener("resize", battleOrientationResizeHandler);

      battleOrientationResizeHandler = null;
    }

    const battlefield = document.getElementById("battlefield-page");

    if (battlefield) {
      battlefield.style.top = "0";
      battlefield.style.left = "0";
      battlefield.style.right = "";
      battlefield.style.bottom = "";
      battlefield.style.width = "100dvw";
      battlefield.style.height = "100dvh";
      battlefield.style.transform = "";
      battlefield.style.transformOrigin = "";

      battlefield.classList.remove("force-landscape-rotate");
    }

    const flipBtn = document.getElementById("battle-flip-orientation");

    if (flipBtn) {
      flipBtn.classList.add("hidden");
    }
  } catch (e) {
    /* Ignore — worst case the rotated layout lingers until the
       next battle resets it. */
  }
}

/* ============================================================
   INITIALIZE GAME
============================================================ */

/* ============================================================
   INITIALIZE TEAM (6v6) BATTLE
============================================================ */

async function initTeamBattleEngine(
  homePlayerTeam,
  homeOpponentTeam,
  isTwoPlayer,
) {
  twoPlayerMode = Boolean(isTwoPlayer);
  if (window.Arena3D) Arena3D.load();
  perfHintOnce();

  const battlefield = document.getElementById("battlefield-page");

  if (!battlefield) {
    console.error("Battlefield missing.");

    return;
  }

  const normalizedPlayerTeam = (
    Array.isArray(homePlayerTeam) ? homePlayerTeam : [homePlayerTeam]
  )
    .map(normalizePokemon)
    .filter(Boolean);

  const normalizedEnemyTeam = (
    Array.isArray(homeOpponentTeam) ? homeOpponentTeam : [homeOpponentTeam]
  )
    .map(normalizePokemon)
    .filter(Boolean);

  if (!normalizedPlayerTeam.length || !normalizedEnemyTeam.length) {
    /* Not enough data for a team battle — fall back to 1v1. */

    return initGameEngine(normalizedPlayerTeam[0], normalizedEnemyTeam[0]);
  }

  normalizedPlayerTeam.forEach(function (p) {
    p.fainted = false;
    p.hp = typeof p.hp === "number" ? clamp(p.hp, 1, GAME.maxHP) : GAME.maxHP;
  });

  normalizedEnemyTeam.forEach(function (p) {
    p.fainted = false;
    p.hp = GAME.maxHP;
  });

  playerTeam = normalizedPlayerTeam;
  enemyTeam = normalizedEnemyTeam;

  playerTeamIndex = 0;
  enemyTeamIndex = 0;

  playerPokemon = playerTeam[0];
  enemyPokemon = enemyTeam[0];

  /*
  Show battlefield.
  */

  battlefield.classList.remove("hidden");

  battlefield.style.display = "block";

  battlefield.style.visibility = "visible";

  battlefield.style.opacity = "1";

  battlefield.style.position = "fixed";

  battlefield.style.inset = "0";

  battlefield.style.width = "100dvw";

  battlefield.style.height = "100dvh";

  enterBattleLandscape();

  if (!createCanvas()) {
    return;
  }

  /*
  Moves are derived per active Pokémon from the type-based
  table (fast and offline-safe) rather than pre-fetched from
  PokéAPI for all 12 Pokémon up front.
  */

  playerMove = getMove(playerPokemon);

  enemyMove = getMove(enemyPokemon);

  resetBattle();

  /* resetBattle()/resetFighter() always sets the fighter's live hp
     to a full GAME.maxHP — right for the enemy (never persisted),
     but for the player this needs to reflect whatever carried-over
     damage playerPokemon.hp already has, so an unhealed Pokémon
     doesn't quietly start every fight at full anyway. Falls back to
     full HP if .hp isn't a number for any reason — never leave a
     fighter starting at hp 0/null, which would read as an instant
     faint. */
  player.hp =
    typeof playerPokemon.hp === "number" ? playerPokemon.hp : GAME.maxHP;
  enemy.hp =
    typeof enemyPokemon.hp === "number" ? enemyPokemon.hp : GAME.maxHP;

  playerImage = null;
  enemyImage = null;

  loadPokemonImage(playerPokemon).then(function (image) {
    playerImage = image;
  });

  loadPokemonImage(enemyPokemon).then(function (image) {
    enemyImage = image;
  });

  updatePokemonLabels();
  updateHealthBars();
  updateTeamPips();

  window.removeEventListener("keydown", handleKeyDown);

  window.removeEventListener("keyup", handleKeyUp);

  window.addEventListener("keydown", handleKeyDown);

  window.addEventListener("keyup", handleKeyUp);

  if (animationId) {
    cancelAnimationFrame(animationId);
  }

  gameRunning = true;
  battleEnded = false;

  lastTime = performance.now();

  draw();

  animationId = requestAnimationFrame(gameLoop);

  updateTranscript(
    (playerTeam.length > 1 || enemyTeam.length > 1
      ? playerTeam.length + "v" + enemyTeam.length + " BATTLE! "
      : "BATTLE! ") +
      formatPokemonName(playerPokemon.name) +
      " VS " +
      formatPokemonName(enemyPokemon.name),
  );

}

/* ============================================================
   INITIALIZE GAME (single 1v1 — also used as the team fallback)
============================================================ */

async function initGameEngine(
  homePlayer,
  homeOpponent,
  homePlayerMove,
  homeEnemyMove,
) {
  const battlefield = document.getElementById("battlefield-page");

  if (!battlefield) {
    console.error("Battlefield missing.");

    return;
  }

  const normalizedPlayer = normalizePokemon(homePlayer);

  const normalizedEnemy = normalizePokemon(homeOpponent);

  if (normalizedPlayer) {
    playerPokemon = normalizedPlayer;
  }

  if (normalizedEnemy) {
    enemyPokemon = normalizedEnemy;
  }

  /*
  Restore saved Pokémon if necessary.
  */

  if (!normalizedPlayer || !normalizedEnemy) {
    readSavedPokemon();
  }

  playerPokemon.fainted = false;
  enemyPokemon.fainted = false;

  playerTeam = [playerPokemon];
  enemyTeam = [enemyPokemon];

  playerTeamIndex = 0;
  enemyTeamIndex = 0;

  /*
  Show battlefield.
  */

  battlefield.classList.remove("hidden");

  battlefield.style.display = "block";

  battlefield.style.visibility = "visible";

  battlefield.style.opacity = "1";

  battlefield.style.position = "fixed";

  battlefield.style.inset = "0";

  battlefield.style.width = "100dvw";

  battlefield.style.height = "100dvh";

  enterBattleLandscape();

  /*
  Canvas.
  */

  if (!createCanvas()) {
    return;
  }

  /*
  Moves.

  If real move data was fetched from PokéAPI (passed in from
  app.js), use it. Otherwise fall back to the built-in
  type-based move table so battles always work even offline.
  */

  playerMove = homePlayerMove || getMove(playerPokemon);

  enemyMove = homeEnemyMove || getMove(enemyPokemon);

  /*
  Reset.
  */

  resetBattle();

  /* Same reasoning as initTeamBattleEngine — resetFighter()
     always sets the fighter's live hp back to full, so sync the
     player's carried-over damage (if any) back in afterward.
     Falls back to full HP if .hp isn't a number for any reason. */
  player.hp =
    typeof playerPokemon.hp === "number" ? playerPokemon.hp : GAME.maxHP;
  enemy.hp =
    typeof enemyPokemon.hp === "number" ? enemyPokemon.hp : GAME.maxHP;

  /*
  Load images.
  */

  playerImage = null;
  enemyImage = null;

  loadPokemonImage(playerPokemon).then(function (image) {
    playerImage = image;
  });

  loadPokemonImage(enemyPokemon).then(function (image) {
    enemyImage = image;
  });

  /*
  UI.
  */

  updatePokemonLabels();
  updateHealthBars();

  /*
  Keyboard.
  */

  window.removeEventListener("keydown", handleKeyDown);

  window.removeEventListener("keyup", handleKeyUp);

  window.addEventListener("keydown", handleKeyDown);

  window.addEventListener("keyup", handleKeyUp);

  /*
  One loop only.
  */

  if (animationId) {
    cancelAnimationFrame(animationId);
  }

  gameRunning = true;
  battleEnded = false;

  lastTime = performance.now();

  draw();

  animationId = requestAnimationFrame(gameLoop);

  updateTranscript(
    formatPokemonName(playerPokemon.name) +
      " uses " +
      playerMove.name +
      " • " +
      formatPokemonName(enemyPokemon.name) +
      " is ready!",
  );

}

/* ============================================================
   SAVED POKÉMON
============================================================ */

function readSavedPokemon() {
  try {
    const p1 = localStorage.getItem("pokemonP1");

    const p2 = localStorage.getItem("pokemonP2");

    if (p1) {
      const parsed = JSON.parse(p1);

      const normalized = normalizePokemon(parsed);

      if (normalized) {
        playerPokemon = normalized;
      }
    }

    if (p2) {
      const parsed = JSON.parse(p2);

      const normalized = normalizePokemon(parsed);

      if (normalized) {
        enemyPokemon = normalized;
      }
    }
  } catch (error) {
    console.warn("Could not read saved Pokémon.");
  }
}

/* ============================================================
   RESET BATTLE
============================================================ */

function resetBattle() {
  resetFighter(player, GAME.playerStartX, 1);

  resetFighter(enemy, GAME.enemyStartX, -1);

  /* True AI battles (not 2-player, not online) are against a wild
     Pokémon that's already standing there rather than something
     coming out of anyone's Poké Ball — only the player's own side
     gets the "sent out" treatment there. 2-player and online
     matches are trainer vs. trainer, so both sides still get it. */
  const isAiOnly = !twoPlayerMode && !onlineBattleActive;

  /* Opening send-out — both Pokémon pop in from their Poké Balls
     at the start of the match too, not just on a mid-battle swap
     (except the AI opponent above). */
  player.swapTimer = SEND_OUT_MS;
  player.swapTimerMax = SEND_OUT_MS;
  player.invulnerable = true;

  if (!isAiOnly) {
    enemy.swapTimer = SEND_OUT_MS;
    enemy.swapTimerMax = SEND_OUT_MS;
    enemy.invulnerable = true;
  }

  particles.length = 0;
  projectiles.length = 0;
  effects.length = 0;
  floatingTexts.length = 0;

  screenShake = 0;

  koPause = null;

  battleEnded = false;

  spawnPokeballEffect(player.x, player.y, ballIdFor(true, playerPokemon));

  if (!isAiOnly) {
    spawnPokeballEffect(enemy.x, enemy.y, ballIdFor(false, enemyPokemon));
  }
}

/* ============================================================
   RESET FIGHTER
============================================================ */

function resetFighter(fighter, x, facing) {
  fighter.x = x;
  fighter.y = GAME.ground;

  fighter.vx = 0;
  fighter.vy = 0;

  fighter.hp = GAME.maxHP;

  fighter.facing = facing;

  fighter.jumping = false;

  fighter.attacking = false;
  fighter.blocking = false;
  fighter.dodging = false;
  fighter.invulnerable = false;

  fighter.attackTimer = 0;
  fighter.attackCooldown = 0;
  fighter.attackHit = false;

  fighter.hitTimer = 0;

  fighter.dodgeTimer = 0;

  fighter.combo = 0;
  fighter.comboTimer = 0;

  fighter.animationTime = 0;

  fighter.hitFlash = 0;

  fighter.aiThink = 100;
  fighter.aiAttackDelay = 0;
  fighter.aiBlockTimer = 0;

  fighter.swapTimer = 0;
  fighter.swapTimerMax = 0;

  /* Online-only interpolation history (see pushOnlinePositionSample /
     interpolateOnlinePosition) — clear it so a new battle renders at
     its real starting position instead of blending against stale
     timestamps from a previous online match. */
  fighter.posBuffer = null;
}

/* ============================================================
   MAIN LOOP
============================================================ */

function gameLoop(time) {
  if (!gameRunning) {
    return;
  }

  let dt = (time - lastTime) / 16.6667;

  dt = clamp(dt, 0.5, 1.7);

  perfTick(time - lastTime);
  lastTime = time;

  update(dt);
  draw();

  animationId = requestAnimationFrame(gameLoop);
}

/* ============================================================
   UPDATE
============================================================ */

function update(dt) {
  if (koPause) {
    koPause.timer -= 16.6667 * dt;

    /* Cosmetic-only systems keep animating during the pause
       (impact particles, floating damage numbers, screen shake)
       so it doesn't feel like the whole screen locked up — but no
       fighter moves, attacks, or takes any action. */
    updateParticles(dt);
    updateEffects(dt);
    updateFloatingTexts(dt);
    updateScreenShake(dt);

    if (koPause.timer <= 0) {
      const finishedTarget = koPause.target;
      const finishedAttacker = koPause.attacker;

      koPause = null;

      completeFaintSwap(finishedTarget, finishedAttacker);
    }

    return;
  }

  updatePlayer(dt);

  if (twoPlayerMode) {
    updatePlayer2(dt);
  } else {
    updateEnemyAI(dt);
  }

  if (player.switchLock > 0) {
    player.switchLock -= 16.6667 * dt;
  }

  if (enemy.switchLock > 0) {
    enemy.switchLock -= 16.6667 * dt;
  }

  updatePhysics(player, enemy, dt);

  updatePhysics(enemy, player, dt);

  updateAttack(player, enemy, dt);

  updateAttack(enemy, player, dt);

  updateProjectiles(dt);

  updateParticles(dt);

  updateEffects(dt);

  updateFloatingTexts(dt);

  separateFighters();

  /*
  IMPORTANT:
  Update facing AFTER movement/separation.
  This guarantees both Pokémon look at each other.
  */

  updateFacing();

  updateScreenShake(dt);
}

/* ============================================================
   PLAYER
============================================================ */

function updatePlayer(dt) {
  player.animationTime += dt;

  if (player.hitTimer > 0) {
    return;
  }

  if (player.attacking || player.blocking || player.dodging) {
    return;
  }

  let moving = false;

  if (keys["a"]) {
    player.x -= GAME.playerSpeed * dt;

    moving = true;
  }

  if (keys["d"]) {
    player.x += GAME.playerSpeed * dt;

    moving = true;
  }

  player.vx = moving ? player.vx * 0.85 : 0;
}

/* ============================================================
   PLAYER 2 (local multiplayer — same keyboard, arrow keys)
============================================================ */

function updatePlayer2(dt) {
  enemy.animationTime += dt;

  if (enemy.hitTimer > 0) {
    return;
  }

  if (enemy.attacking || enemy.blocking || enemy.dodging) {
    return;
  }

  let moving = false;

  if (keys["arrowleft"]) {
    enemy.x -= GAME.enemySpeed * dt;

    moving = true;
  }

  if (keys["arrowright"]) {
    enemy.x += GAME.enemySpeed * dt;

    moving = true;
  }

  enemy.vx = moving ? enemy.vx * 0.85 : 0;
}

/* ============================================================
   ENEMY AI
============================================================ */

/* Difficulty tuning, set from Settings (window.AI_DIFFICULTY, one
   of "easy" | "normal" | "hard"). Scales the enemy's reaction time,
   block chance, dodge chance, and jump frequency relative to the
   normal-mode baseline used throughout updateEnemyAI(). */

const AI_DIFFICULTY_TUNING = {
  easy: { reaction: 1.6, block: 0.4, dodge: 0.5, jump: 0.6 },
  normal: { reaction: 1, block: 1, dodge: 1, jump: 1 },
  hard: { reaction: 0.55, block: 1.8, dodge: 1.7, jump: 1.3 },
};

function getAiTuning() {
  const key =
    window.AI_DIFFICULTY && AI_DIFFICULTY_TUNING[window.AI_DIFFICULTY]
      ? window.AI_DIFFICULTY
      : "normal";

  return AI_DIFFICULTY_TUNING[key];
}

function updateEnemyAI(dt) {
  enemy.animationTime += dt;

  if (enemy.hp <= 0) {
    return;
  }

  if (enemy.hitTimer > 0) {
    return;
  }

  if (enemy.attacking) {
    return;
  }

  if (enemy.dodging) {
    return;
  }

  const tuning = getAiTuning();

  const dx = player.x - enemy.x;

  const distance = Math.abs(dx);

  /*
  Enemy immediately faces player.
  */

  enemy.facing = dx >= 0 ? 1 : -1;

  /*
  Block when player attacks nearby.
  */

  if (
    player.attacking &&
    distance < 250 &&
    Math.random() < 0.025 * tuning.block
  ) {
    enemy.blocking = true;

    enemy.aiBlockTimer = 180;
  }

  if (enemy.aiBlockTimer > 0) {
    enemy.aiBlockTimer -= 16.666 * dt;

    if (enemy.aiBlockTimer <= 0) {
      enemy.blocking = false;
    }

    return;
  }

  /*
  Attack.
  */

  const attackRange = enemyMove && enemyMove.range ? enemyMove.range : 220;

  if (distance <= attackRange && enemy.attackCooldown <= 0) {
    enemy.aiAttackDelay -= 16.666 * dt;

    if (enemy.aiAttackDelay <= 0) {
      attackWithRandomMoveSlot(enemy, enemyPokemon);

      enemy.aiAttackDelay = (80 + Math.random() * 90) * tuning.reaction;
    }

    return;
  }

  /*
  Approach player.
  */

  if (distance > 155) {
    const speed = GAME.enemySpeed * dt;

    enemy.x += enemy.facing * speed;

    return;
  }

  /*
  Back away if extremely close.
  */

  if (distance < 130) {
    enemy.x -= enemy.facing * 1.5 * dt;
  }

  /*
  Jump.
  */

  if (!enemy.jumping && Math.random() < 0.006 * tuning.jump) {
    jump(enemy);
  }

  /*
  Dodge incoming projectile.
  */

  if (
    projectiles.some(function (p) {
      return p.target === enemy && Math.abs(p.x - enemy.x) < 190;
    })
  ) {
    if (Math.random() < 0.25 * tuning.dodge) {
      dodge(enemy);
    }
  }
}

/* ============================================================
   PHYSICS
============================================================ */

function updatePhysics(fighter, opponent, dt) {
  /*
  Jump.
  */

  if (fighter.jumping) {
    fighter.vy += GAME.gravity * dt;

    fighter.y += fighter.vy * dt;

    if (fighter.y >= GAME.ground) {
      fighter.y = GAME.ground;

      fighter.vy = 0;

      fighter.jumping = false;

      createLandingEffect(fighter);
    }
  }

  /*
  Dodge.
  */

  if (fighter.dodging) {
    fighter.x += fighter.facing * 11 * dt;

    fighter.dodgeTimer -= 16.666 * dt;

    if (fighter.dodgeTimer <= 0) {
      fighter.dodging = false;
      fighter.invulnerable = false;
    }
  }

  /*
  Switch-in grace period (6v6 team battles).
  */

  if (fighter.swapTimer > 0) {
    fighter.swapTimer -= 16.666 * dt;

    if (fighter.swapTimer <= 0) {
      fighter.swapTimer = 0;
      fighter.invulnerable = false;
    }
  }

  /*
  Attack cooldown.
  */

  if (fighter.attackCooldown > 0) {
    fighter.attackCooldown -= 16.666 * dt;

    if (fighter.attackCooldown < 0) {
      fighter.attackCooldown = 0;
    }
  }

  /*
  Hit timer.
  */

  if (fighter.hitTimer > 0) {
    fighter.hitTimer -= 16.666 * dt;

    if (fighter.hitTimer < 0) {
      fighter.hitTimer = 0;
    }
  }

  /*
  Combo.
  */

  if (fighter.comboTimer > 0) {
    fighter.comboTimer -= 16.666 * dt;
  } else {
    fighter.combo = 0;
  }

  /*
  Hit flash.
  */

  if (fighter.hitFlash > 0) {
    fighter.hitFlash -= dt;
  }

  /*
  Arena bounds.
  */

  fighter.x = clamp(fighter.x, 90, GAME.width - 90);
}

/* ============================================================
   FACE EACH OTHER
============================================================ */

function updateFacing() {
  /*
  ============================================================
  PLAYER
  ============================================================

  If enemy is to the RIGHT:
      player faces RIGHT

  If enemy is to the LEFT:
      player faces LEFT
  */

  if (!player.dodging && Math.abs(enemy.x - player.x) > 4) {
    player.facing = enemy.x > player.x ? 1 : -1;
  }

  /*
  ============================================================
  ENEMY
  ============================================================

  If player is to the RIGHT:
      enemy faces RIGHT

  If player is to the LEFT:
      enemy faces LEFT
  */

  if (!enemy.dodging && Math.abs(player.x - enemy.x) > 4) {
    enemy.facing = player.x > enemy.x ? 1 : -1;
  }
}

/* ============================================================
   SEPARATE FIGHTERS
============================================================ */

function separateFighters() {
  const dx = enemy.x - player.x;

  const distance = Math.abs(dx);

  if (distance >= GAME.minDistance) {
    return;
  }

  const push = (GAME.minDistance - distance) / 2;

  if (dx >= 0) {
    player.x -= push;
    enemy.x += push;
  } else {
    player.x += push;
    enemy.x -= push;
  }

  player.x = clamp(player.x, 90, GAME.width - 90);

  enemy.x = clamp(enemy.x, 90, GAME.width - 90);
}

/* ============================================================
   JUMP
============================================================ */

function jump(fighter) {
  if (
    fighter.jumping ||
    fighter.attacking ||
    fighter.hitTimer > 0 ||
    fighter.dodging
  ) {
    return;
  }

  fighter.jumping = true;

  fighter.vy = GAME.jumpPower;

  createJumpEffect(fighter);
}

/* ============================================================
   DODGE
============================================================ */

function dodge(fighter) {
  if (fighter.dodging || fighter.attacking || fighter.hitTimer > 0) {
    return;
  }

  fighter.dodging = true;

  fighter.invulnerable = true;

  fighter.dodgeTimer = 220;

  fighter.x += fighter.facing * 60;

  createDashEffect(fighter);
}

/* ============================================================
   START ATTACK
============================================================ */

function startAttack(fighter) {
  if (
    fighter.attacking ||
    fighter.blocking ||
    fighter.dodging ||
    fighter.hitTimer > 0 ||
    fighter.attackCooldown > 0 ||
    fighter.hp <= 0
  ) {
    return;
  }

  fighter.attacking = true;

  fighter.attackTimer = GAME.attackDuration;

  fighter.attackCooldown = GAME.attackCooldown;

  fighter.attackHit = false;

  const move = fighter === player ? playerMove : enemyMove;

  createAttackChargeEffect(fighter, move);
}

/* ============================================================
   UPDATE ATTACK
============================================================ */

function updateAttack(attacker, target, dt) {
  if (!attacker.attacking) {
    return;
  }

  attacker.attackTimer -= 16.666 * dt;

  /*
  Hit once.
  */

  if (attacker.attackTimer <= GAME.attackHitFrame && !attacker.attackHit) {
    attacker.attackHit = true;

    performAttack(attacker, target);
  }

  /*
  Finish.
  */

  if (attacker.attackTimer <= 0) {
    attacker.attacking = false;
    attacker.attackHit = false;
  }
}

/* ============================================================
   PERFORM ATTACK
============================================================ */

function performAttack(attacker, target) {
  const move = attacker === player ? playerMove : enemyMove;

  updateTranscript(
    formatPokemonName(
      attacker === player ? playerPokemon.name : enemyPokemon.name,
    ) +
      " used " +
      move.name +
      "!",
  );

  /*
  Projectile.
  */

  if (move.projectile) {
    createProjectile(attacker, target, move);

    return;
  }

  /*
  Melee.
  */

  const distance = Math.abs(attacker.x - target.x);

  if (distance <= move.range && Math.abs(attacker.y - target.y) < 160) {
    hitTarget(attacker, target, move);
  } else {
    showText(
      attacker.x + attacker.facing * 70,
      attacker.y - 190,
      "MISS",
      "#b6c9d8",
    );
  }
}

/* ============================================================
   CREATE PROJECTILE
============================================================ */

function createProjectile(attacker, target, move) {
  if (projectiles.length >= GAME.maxProjectiles) {
    return;
  }

  const startX = attacker.x + attacker.facing * 60;

  const startY = attacker.y - 120;

  const targetX = target.x;

  const targetY = target.y - 115;

  const dx = targetX - startX;

  const dy = targetY - startY;

  const distance = Math.hypot(dx, dy) || 1;

  const speed = move.speed || 12;

  projectiles.push({
    x: startX,
    y: startY,

    vx: (dx / distance) * speed,

    vy: (dy / distance) * speed,

    attacker: attacker,
    target: target,

    move: move,

    life: 1000,

    radius: move.type === "dragon" ? 17 : 13,
  });

  addEffect({
    type: "burst",

    x: startX,
    y: startY,

    color: move.color,

    life: 150,
    maxLife: 150,

    radius: 30,
  });
}

/* ============================================================
   UPDATE PROJECTILES
============================================================ */

function updateProjectiles(dt) {
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const projectile = projectiles[i];

    projectile.x += projectile.vx * dt;

    projectile.y += projectile.vy * dt;

    projectile.life -= 16.666 * dt;

    /*
    Trail.
    */

    if (particles.length < GAME.maxParticles) {
      addParticle(
        projectile.x,
        projectile.y,
        projectile.move.color,
        -projectile.vx * 0.04,
        -projectile.vy * 0.04,
        140,
        2,
      );
    }

    const target = projectile.target;

    const distance = Math.hypot(
      projectile.x - target.x,

      projectile.y - (target.y - 115),
    );

    if (distance < 50 && target.hp > 0) {
      if (target.invulnerable) {
        showText(target.x, target.y - 190, "DODGE!", "#62e7ff");

        createBurst(target.x, target.y - 115, "#62e7ff", 10);
      } else {
        hitTarget(projectile.attacker, target, projectile.move);
      }

      createImpactEffect(projectile.x, projectile.y, projectile.move);

      projectiles.splice(i, 1);

      continue;
    }

    if (
      projectile.life <= 0 ||
      projectile.x < -100 ||
      projectile.x > GAME.width + 100 ||
      projectile.y < -100 ||
      projectile.y > GAME.height + 100
    ) {
      projectiles.splice(i, 1);
    }
  }
}

/* ============================================================
   HIT TARGET
============================================================ */

function hitTarget(attacker, target, move) {
  if (target.hp <= 0 || target.invulnerable) {
    return;
  }

  const attackerPokemon = attacker === player ? playerPokemon : enemyPokemon;
  const defenderPokemon = target === player ? playerPokemon : enemyPokemon;

  const effectiveness = typeEffectivenessMultiplier(move.type, defenderPokemon);

  /* Immune: no damage, no knockback, no flash, no combo. */
  if (effectiveness === 0) {
    showText(target.x, target.y - 205, "NO EFFECT...", "#9aa7b8");

    return;
  }

  let damage = Math.round((move.damage || 15) * effectiveness);

  if (effectiveness > 0) {
    damage = Math.max(1, damage);
  }

  /*
  Legendary/Mythical Pokémon hit harder and shrug off more damage —
  see LEGENDARY_POKEMON above. Applied after type effectiveness so a
  legendary is still resisted/weak-to types normally, just from a
  much tougher/harder-hitting baseline.
  */

  if (damage > 0 && isLegendaryPokemon(attackerPokemon)) {
    damage = Math.round(damage * LEGENDARY_DAMAGE_DEALT_MULT);
  }

  if (damage > 0 && isLegendaryPokemon(defenderPokemon)) {
    damage = Math.max(1, Math.round(damage * LEGENDARY_DAMAGE_TAKEN_MULT));
  }

  /*
  Blocking.
  */

  if (target.blocking && damage > 0) {
    damage = Math.max(3, Math.round(damage * 0.25));
  }

  target.hp = clamp(target.hp - damage, 0, GAME.maxHP);

  target.hitTimer = target.blocking ? 90 : 180;

  target.hitFlash = 8;

  /*
  Knockback.
  */

  if (!target.blocking) {
    target.x += attacker.facing * 22;
  } else {
    target.x += attacker.facing * 7;
  }

  /*
  Combo.
  */

  attacker.combo += 1;

  attacker.comboTimer = 850;

  /*
  VFX.
  */

  screenShake = target.blocking ? 3 : 7;

  createImpactEffect(target.x - target.facing * 10, target.y - 115, move);

  createBurst(
    target.x,
    target.y - 115,
    target.blocking ? "#62e4ff" : move.color,
    target.blocking ? 8 : 14,
  );

  showText(target.x, target.y - 180, "-" + damage, "#ffffff");

  if (effectiveness === 0) {
    showText(target.x, target.y - 205, "NO EFFECT...", "#9aa7b8");
  } else if (effectiveness > 1) {
    showText(target.x, target.y - 205, "SUPER EFFECTIVE!", "#ffd43b");
  } else if (effectiveness < 1) {
    showText(target.x, target.y - 205, "NOT VERY EFFECTIVE...", "#9aa7b8");
  }

  if (target.blocking) {
    showText(target.x, target.y - 215, "BLOCK!", "#5de4ff");
  }

  if (attacker.combo >= 2) {
    showText(
      attacker.x,
      attacker.y - 235,
      attacker.combo + " HIT COMBO",
      "#ffd43b",
    );
  }

  updateHealthBars();

  /*
  KO — send in the next team member, or end the battle if that
  was the last one standing.
  */

  if (target.hp <= 0) {
    beginKoPause(target, attacker);
  }
}

/* ============================================================
   KO PAUSE — a beat where nobody can act after a Pokémon faints

   Real Pokémon games don't instantly swap the fainted Pokémon out;
   there's a pause where the KO'd Pokémon is "taken out" of the
   fight and neither side can act, then the next one is sent in.
   This freezes the whole match (both fighters — attacker included,
   so the winner can't get free hits during the pause) for
   KO_PAUSE_MS before handing off to completeFaintSwap, which does
   the actual team-switch/battle-end logic that used to run
   immediately on faint.
============================================================ */

const KO_PAUSE_MS = 2000;

function beginKoPause(target, attacker) {
  const isPlayerSide = target === player;

  const team = isPlayerSide ? playerTeam : enemyTeam;
  const currentIndex = isPlayerSide ? playerTeamIndex : enemyTeamIndex;

  if (team[currentIndex]) {
    team[currentIndex].fainted = true;
    team[currentIndex].hp = 0;
  }

  showText(
    target.x,
    target.y - 250,
    formatPokemonName(team[currentIndex] ? team[currentIndex].name : "") +
      " FAINTED!",
    "#ff6d6d",
  );

  updateHealthBars();
  updateTeamPips();

  if (typeof sfxKnockout === "function") {
    sfxKnockout();
  }

  koPause = {
    target: target,
    attacker: attacker,
    timer: KO_PAUSE_MS,
  };
}

/* ============================================================
   TEAM SWITCH ON FAINT (6v6) — runs after the KO pause above ends
============================================================ */

function completeFaintSwap(target, attacker) {
  const isPlayerSide = target === player;

  const team = isPlayerSide ? playerTeam : enemyTeam;
  const currentIndex = isPlayerSide ? playerTeamIndex : enemyTeamIndex;

  let nextIndex = -1;

  for (let i = 0; i < team.length; i++) {
    if (i === currentIndex) {
      continue;
    }

    if (team[i] && !team[i].fainted) {
      nextIndex = i;

      break;
    }
  }

  if (nextIndex === -1) {
    /* Whole team is down — the match is over. */

    finishBattle(attacker);

    return;
  }

  /*
  Send out the next Pokémon in the same fighter slot, fully
  healed, with a brief grace period so it isn't hit the instant
  it appears.
  */

  const startX = isPlayerSide ? GAME.playerStartX : GAME.enemyStartX;

  const facing = isPlayerSide ? 1 : -1;

  resetFighter(target, startX, facing);

  /* Honor whatever HP that team member already had (it may have
     been switched out earlier while still healthy); a Pokémon
     that's never been sent out yet starts at full health. */

  target.hp =
    typeof team[nextIndex].hp === "number" ? team[nextIndex].hp : GAME.maxHP;

  target.invulnerable = true;

  target.swapTimer = SEND_OUT_MS;
  target.swapTimerMax = SEND_OUT_MS;

  spawnPokeballEffect(
    target.x,
    target.y,
    ballIdFor(isPlayerSide, team[nextIndex]),
  );

  if (isPlayerSide) {
    playerTeamIndex = nextIndex;

    playerPokemon = team[nextIndex];

    playerMove = getMove(playerPokemon);

    loadPokemonImage(playerPokemon).then(function (image) {
      playerImage = image;
    });
  } else {
    enemyTeamIndex = nextIndex;

    enemyPokemon = team[nextIndex];

    enemyMove = getMove(enemyPokemon);

    loadPokemonImage(enemyPokemon).then(function (image) {
      enemyImage = image;
    });
  }

  showText(
    target.x,
    target.y - 300,
    "GO! " + formatPokemonName(team[nextIndex].name).toUpperCase(),
    isPlayerSide ? "#8ee6b0" : "#ff9b6a",
  );

  updatePokemonLabels();
  updateHealthBars();
  updateTeamPips();
}

/* ============================================================
   VOLUNTARY SWITCH (change Pokémon mid-fight)

   Unlike completeFaintSwap's forced swap, this can happen any time the
   active fighter isn't mid-action, and it preserves each bench
   Pokémon's own HP — recalling a Pokémon and sending it back out
   later doesn't magically heal it.
============================================================ */

function switchToIndex(isPlayerSide, newIndex) {
  if (!gameRunning || battleEnded) {
    return;
  }

  const fighter = isPlayerSide ? player : enemy;
  const team = isPlayerSide ? playerTeam : enemyTeam;
  const currentIndex = isPlayerSide ? playerTeamIndex : enemyTeamIndex;

  if (
    newIndex === currentIndex ||
    !team[newIndex] ||
    team[newIndex].fainted ||
    fighter.hp <= 0 ||
    fighter.switchLock > 0 ||
    fighter.attacking ||
    fighter.dodging ||
    fighter.hitTimer > 0
  ) {
    return;
  }

  if (team[currentIndex]) {
    team[currentIndex].hp = fighter.hp;
  }

  const startX = isPlayerSide ? GAME.playerStartX : GAME.enemyStartX;
  const facing = isPlayerSide ? 1 : -1;

  resetFighter(fighter, startX, facing);

  fighter.hp =
    typeof team[newIndex].hp === "number" ? team[newIndex].hp : GAME.maxHP;

  fighter.invulnerable = true;
  fighter.swapTimer = SEND_OUT_MS;
  fighter.swapTimerMax = SEND_OUT_MS;
  fighter.switchLock = 1400;

  spawnPokeballEffect(
    fighter.x,
    fighter.y,
    ballIdFor(isPlayerSide, team[newIndex]),
  );

  if (isPlayerSide) {
    playerTeamIndex = newIndex;
    playerPokemon = team[newIndex];
    playerMove = getMove(playerPokemon);

    loadPokemonImage(playerPokemon).then(function (image) {
      playerImage = image;
    });
  } else {
    enemyTeamIndex = newIndex;
    enemyPokemon = team[newIndex];
    enemyMove = getMove(enemyPokemon);

    loadPokemonImage(enemyPokemon).then(function (image) {
      enemyImage = image;
    });
  }

  showText(
    fighter.x,
    fighter.y - 300,
    "GO! " + formatPokemonName(team[newIndex].name).toUpperCase(),
    isPlayerSide ? "#8ee6b0" : "#ff9b6a",
  );

  updatePokemonLabels();
  updateHealthBars();
  updateTeamPips();
}

/*
Cycle to the next non-fainted bench Pokémon (used by the
keyboard shortcut — Tab for P1, Enter for P2).
*/

function cycleSwitch(isPlayerSide) {
  const team = isPlayerSide ? playerTeam : enemyTeam;
  const currentIndex = isPlayerSide ? playerTeamIndex : enemyTeamIndex;

  if (!team || team.length <= 1) {
    return;
  }

  for (let step = 1; step <= team.length; step++) {
    const idx = (currentIndex + step) % team.length;

    if (team[idx] && !team[idx].fainted) {
      switchToIndex(isPlayerSide, idx);
      return;
    }
  }
}

/* ============================================================
   PARTICLES
============================================================ */

function addParticle(x, y, color, vx, vy, life, size) {
  if (particles.length >= GAME.maxParticles) {
    return;
  }

  particles.push({
    x: x,
    y: y,

    vx: vx,
    vy: vy,

    life: life,
    maxLife: life,

    size: size,

    color: color,
  });
}

/* ============================================================
   BURST
============================================================ */

function createBurst(x, y, color, amount) {
  amount = Math.min(amount, GAME.maxParticles - particles.length);

  for (let i = 0; i < amount; i++) {
    const angle = Math.random() * Math.PI * 2;

    const speed = 2 + Math.random() * 5;

    addParticle(
      x,
      y,
      color,
      Math.cos(angle) * speed,
      Math.sin(angle) * speed,
      260 + Math.random() * 180,
      2 + Math.random() * 3,
    );
  }
}

/* ============================================================
   JUMP EFFECT
============================================================ */

function createJumpEffect(fighter) {
  createBurst(fighter.x, GAME.ground, "#8de8ff", 7);

  addEffect({
    type: "ring",

    x: fighter.x,
    y: GAME.ground,

    color: "#8de8ff",

    life: 220,
    maxLife: 220,

    radius: 15,
  });
}

/* ============================================================
   LAND EFFECT
============================================================ */

function createLandingEffect(fighter) {
  createBurst(fighter.x, GAME.ground, "#8de8ff", 6);

  addEffect({
    type: "ring",

    x: fighter.x,
    y: GAME.ground,

    color: "#8de8ff",

    life: 230,
    maxLife: 230,

    radius: 20,
  });
}

/* ============================================================
   DASH EFFECT
============================================================ */

function createDashEffect(fighter) {
  const color = fighter === player ? "#ffe04a" : "#ff6d9b";

  createBurst(fighter.x - fighter.facing * 35, fighter.y - 100, color, 8);

  addEffect({
    type: "dash",

    x: fighter.x,
    y: fighter.y - 110,

    color: color,

    life: 180,
    maxLife: 180,

    radius: 80,
  });
}

/* ============================================================
   ATTACK CHARGE EFFECT
============================================================ */

function createAttackChargeEffect(fighter, move) {
  addEffect({
    type: "charge",

    x: fighter.x + fighter.facing * 55,

    y: fighter.y - 120,

    color: move.color,

    life: 220,
    maxLife: 220,

    radius: 25,
  });
}

/* ============================================================
   IMPACT EFFECT
============================================================ */

function createImpactEffect(x, y, move) {
  addEffect({
    type: "impact",
    x: x,
    y: y,
    color: move.color,
    life: 220,
    maxLife: 220,
    radius: 20,
  });
  const n = Math.min(PERF.level === 0 ? 14 : 4, GAME.maxParticles - particles.length);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = 3 + Math.random() * 7;
    addParticle(
      x,
      y,
      i % 3 === 0 ? "#ffffff" : move.color,
      Math.cos(a) * s,
      Math.sin(a) * s - 1,
      220 + Math.random() * 220,
      2 + Math.random() * 3.5,
    );
  }
}

/* Poké Ball send-out/recall animation — see the "pokeball" branch
   in drawEffects for what it actually draws. Called whenever a
   Pokémon enters or leaves the field (voluntary switch, a forced
   swap after a KO, or an online team-index change). */
/* The ball a Pokémon is sent out of. Your own Pokémon always come
   out of the ball they were CAUGHT in (a Great Ball catch opens as a
   Great Ball, etc.). Wild/CPU Pokémon and online opponents use the
   plain default animation; in local 2-player both trainers' captured
   Pokémon use their own balls. Returns null for "default". */
function ballIdFor(isPlayerSide, pokemon) {
  if (!pokemon) return null;

  const local =
    typeof window.getCaughtBallId === "function"
      ? window.getCaughtBallId(pokemon.name)
      : null;

  /* ONLINE: each trainer's team carries the ball every Pokémon was
     caught in (the opponent's arrives via the match server). Your own
     Pokémon fall back to your local catch record. */
  if (onlineBattleActive) {
    return pokemon.ballId || (isPlayerSide ? local : null);
  }

  /* Wild/CPU Pokémon aren't thrown from a ball. */
  if (!isPlayerSide && !twoPlayerMode) return null;

  return local;
}

const ballSpriteCache = {};

function ballSpriteFor(ballId) {
  if (!ballId || typeof window.getBallVisual !== "function") return null;

  if (!ballSpriteCache[ballId]) {
    const visual = window.getBallVisual(ballId);

    const img = new Image();

    img.crossOrigin = "anonymous";
    img.src = visual.url;

    ballSpriteCache[ballId] = { img: img, color: visual.color };
  }

  return ballSpriteCache[ballId];
}

/* How long a thrown-ball send-out lasts (ball flight + burst + the
   Pokémon appearing). */
const SEND_OUT_MS = 900;

/* Starts loading the artwork for these ball ids so the first
   send-out of a Pokémon caught in them is never plain. Called by
   app.js at startup and whenever something new is caught. */
window.preloadBallSprites = function (ids) {
  (ids || []).forEach(function (id) {
    ballSpriteFor(id);
  });
};

function spawnPokeballEffect(x, y, ballId) {
  if (typeof sfxPokeball === "function") {
    sfxPokeball();
  }

  ballSpriteFor(ballId);

  addEffect({
    type: "pokeball",

    ballId: ballId || null,

    /* The ball is thrown in from the edge of the screen on this
       Pokémon's side. */
    fromX: x < GAME.width / 2 ? -60 : GAME.width + 60,
    fromY: GAME.ground - 230,

    x: x,
    y: y - 110,

    life: SEND_OUT_MS,
    maxLife: SEND_OUT_MS,
  });
}

/* ============================================================
   PARTICLE UPDATE
============================================================ */

function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];

    p.x += p.vx * dt;

    p.y += p.vy * dt;

    p.vy += 0.16 * dt;

    p.life -= 16.666 * dt;

    if (p.life <= 0) {
      particles.splice(i, 1);
    }
  }
}

/* ============================================================
   EFFECTS
============================================================ */

function addEffect(effect) {
  if (effects.length >= GAME.maxEffects) {
    return;
  }

  effects.push(effect);
}

function updateEffects(dt) {
  for (let i = effects.length - 1; i >= 0; i--) {
    const effect = effects[i];

    /* A send-out from a special ball waits (up to ~1.5s) for that
       ball's artwork to finish loading instead of playing the whole
       animation with the plain fallback ball. */
    if (effect.ballId && effect.type === "pokeball") {
      const s = ballSpriteCache[effect.ballId];

      if (s && !s.img.complete && (effect.waited || 0) < 1500) {
        effect.waited = (effect.waited || 0) + 16.666 * dt;

        continue;
      }
    }

    effect.life -= 16.666 * dt;

    if (effect.life <= 0) {
      effects.splice(i, 1);
    }
  }
}

/* ============================================================
   FLOATING TEXT
============================================================ */

function showText(x, y, text, color) {
  if (floatingTexts.length >= GAME.maxFloatingTexts) {
    floatingTexts.shift();
  }

  floatingTexts.push({
    x: x,
    y: y,

    text: text,
    color: color,

    life: 750,
    maxLife: 750,
  });
}

function updateFloatingTexts(dt) {
  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    const item = floatingTexts[i];

    item.y -= 0.75 * dt;

    item.life -= 16.666 * dt;

    if (item.life <= 0) {
      floatingTexts.splice(i, 1);
    }
  }
}

/* ============================================================
   SCREEN SHAKE
============================================================ */

function updateScreenShake(dt) {
  if (screenShake <= 0) {
    return;
  }

  screenShake -= 0.7 * dt;

  if (screenShake < 0) {
    screenShake = 0;
  }
}

/* ============================================================
   DRAW
============================================================ */

function draw() {
  if (!ctx || !canvas) {
    return;
  }

  ctx.clearRect(0, 0, GAME.width, GAME.height);


  ctx.save();

  if (screenShake > 0) {
    ctx.translate(
      (Math.random() - 0.5) * screenShake,

      (Math.random() - 0.5) * screenShake,
    );
  }

  drawBackground();

  drawArena();

  drawFighters();

  if (PERF.level < 1) drawAtmosphere();

  drawProjectiles();

  drawParticles();

  drawEffects();

  drawFloatingTexts();

  ctx.restore();

  if (PERF.level < 2) drawBloom();
}

/* ============================================================
   BACKGROUND
============================================================ */

function drawBackground() {
  if (window.Arena3D && Arena3D.draw(ctx, arenaThemeName())) {
    return;
  }
  const t = performance.now() * 0.001;

  /*
  Sky gradient.
  */

  const gradient = ctx.createLinearGradient(0, 0, 0, GAME.height);

  gradient.addColorStop(0, "#050d1c");

  gradient.addColorStop(0.42, "#0d2540");

  gradient.addColorStop(0.72, "#164060");

  gradient.addColorStop(1, "#06131f");

  ctx.fillStyle = gradient;

  ctx.fillRect(0, 0, GAME.width, GAME.height);

  /*
  Aurora-style glow bands.
  */

  ctx.save();

  ctx.globalAlpha = 0.16;

  const auroraA = ctx.createRadialGradient(
    GAME.width * 0.22,
    90,
    20,
    GAME.width * 0.22,
    90,
    340,
  );

  auroraA.addColorStop(0, "#7d45ff");
  auroraA.addColorStop(1, "rgba(125,69,255,0)");

  ctx.fillStyle = auroraA;
  ctx.fillRect(0, 0, GAME.width, GAME.height * 0.6);

  const auroraB = ctx.createRadialGradient(
    GAME.width * 0.8,
    60,
    20,
    GAME.width * 0.8,
    60,
    380,
  );

  auroraB.addColorStop(0, "#21b5ff");
  auroraB.addColorStop(1, "rgba(33,181,255,0)");

  ctx.fillStyle = auroraB;
  ctx.fillRect(0, 0, GAME.width, GAME.height * 0.6);

  ctx.restore();

  /*
  Twinkling stars.
  */

  for (let i = 0; i < 40; i++) {
    const x = 20 + ((i * 173) % (GAME.width - 40));

    const y = 20 + ((i * 71) % 230);

    const twinkle = 0.35 + 0.35 * Math.sin(t * 1.6 + i * 12.9);

    ctx.fillStyle = "rgba(180,225,255," + clamp(twinkle, 0.1, 0.85) + ")";

    ctx.fillRect(x, y, i % 5 === 0 ? 2.4 : 1.6, i % 5 === 0 ? 2.4 : 1.6);
  }

  /*
  Distant mountain / skyline silhouette.
  */

  ctx.save();

  ctx.fillStyle = "#0a1f34";

  ctx.beginPath();

  ctx.moveTo(0, GAME.ground - 78);

  const peaks = 9;

  for (let i = 0; i <= peaks; i++) {
    const x = (GAME.width / peaks) * i;

    const peakHeight = 40 + ((i * 53) % 70);

    ctx.lineTo(x, GAME.ground - 78 - peakHeight);
  }

  ctx.lineTo(GAME.width, GAME.ground - 78);

  ctx.closePath();

  ctx.fill();

  ctx.restore();

  /*
  Floodlight beams sweeping from the top corners.
  */

  ctx.save();

  ctx.globalAlpha = 0.1;

  drawFloodlight(70, -20, Math.sin(t * 0.35) * 0.12 + 0.55);

  drawFloodlight(GAME.width - 70, -20, Math.sin(t * 0.35 + 2) * 0.12 - 0.55);

  ctx.restore();
}

/* ============================================================
   FLOODLIGHT BEAM
============================================================ */

function drawFloodlight(x, y, angle) {
  const length = 620;

  const spread = 0.32;

  ctx.save();

  ctx.translate(x, y);

  ctx.rotate(Math.PI / 2 + angle);

  const beam = ctx.createLinearGradient(0, 0, length, 0);

  beam.addColorStop(0, "rgba(150,220,255,.9)");

  beam.addColorStop(1, "rgba(150,220,255,0)");

  ctx.fillStyle = beam;

  ctx.beginPath();

  ctx.moveTo(0, 0);

  ctx.lineTo(length, -Math.tan(spread) * length);

  ctx.lineTo(length, Math.tan(spread) * length);

  ctx.closePath();

  ctx.fill();

  ctx.restore();
}

/* ============================================================
   ARENA
============================================================ */

function drawArena() {
  if (window.Arena3D && Arena3D.active) {
    return;
  }
  const t = performance.now() * 0.001;

  /*
  Back wall / stand riser.
  */

  ctx.fillStyle = "#0b2638";

  ctx.fillRect(0, GAME.ground - 80, GAME.width, 80);

  /*
  Crowd stands: rows of small glowing dots receding upward.
  */

  ctx.save();

  const rows = 4;

  for (let r = 0; r < rows; r++) {
    const rowY = GAME.ground - 74 + r * 15;

    const count = 46 - r * 4;

    const spacing = GAME.width / count;

    ctx.globalAlpha = 0.5 - r * 0.09;

    for (let i = 0; i < count; i++) {
      const flicker = 0.5 + 0.5 * Math.sin(t * 3 + i * 7.3 + r * 4);

      const hue = (i + r) % 5 === 0 ? "#ffcf6b" : "#6fb8ff";

      ctx.fillStyle = hue;

      ctx.globalAlpha *= 1;

      ctx.fillRect(
        i * spacing + (r % 2 === 0 ? 0 : spacing / 2),
        rowY,
        3,
        3 + flicker * 1.5,
      );
    }
  }

  ctx.restore();

  /*
  Floor gradient.
  */

  const floor = ctx.createLinearGradient(0, GAME.ground, 0, GAME.height);

  floor.addColorStop(0, "#1a5570");

  floor.addColorStop(0.4, "#123f56");

  floor.addColorStop(1, "#05111c");

  ctx.fillStyle = floor;

  ctx.fillRect(0, GAME.ground, GAME.width, GAME.height - GAME.ground);

  /*
  Perspective floor tiles converging toward the horizon line.
  */

  ctx.save();

  ctx.strokeStyle = "rgba(103,225,255,.14)";

  ctx.lineWidth = 1;

  const vanishX = GAME.width / 2;

  for (let i = -10; i <= 10; i++) {
    ctx.beginPath();

    ctx.moveTo(vanishX + i * 60, GAME.ground);

    ctx.lineTo(vanishX + i * 340, GAME.height);

    ctx.stroke();
  }

  for (let i = 1; i <= 6; i++) {
    const y = GAME.ground + (GAME.height - GAME.ground) * (i / 6.5) * (i / 6.5);

    ctx.beginPath();

    ctx.moveTo(0, y);

    ctx.lineTo(GAME.width, y);

    ctx.stroke();
  }

  ctx.restore();

  /*
  Glowing horizon line.
  */

  ctx.fillStyle = "#64e2ff";

  ctx.fillRect(0, GAME.ground, GAME.width, 4);

  ctx.save();

  ctx.globalAlpha = 0.5;

  ctx.fillStyle = "#64e2ff";

  ctx.fillRect(0, GAME.ground - 3, GAME.width, 3);

  ctx.restore();

  /*
  Center battle circle with slowly rotating energy rings.
  */

  const cx = GAME.width / 2;

  const cy = GAME.ground + 30;

  ctx.save();

  ctx.strokeStyle = "rgba(103,225,255,.5)";

  ctx.lineWidth = 3;

  ctx.beginPath();

  ctx.ellipse(cx, cy, 490, 90, 0, 0, Math.PI * 2);

  ctx.stroke();

  ctx.save();

  ctx.translate(cx, cy);

  ctx.rotate(t * 0.15);

  ctx.strokeStyle = "rgba(125,200,255,.55)";

  ctx.lineWidth = 2;

  ctx.setLineDash([14, 10]);

  ctx.beginPath();

  ctx.ellipse(0, 0, 80, 20, 0, 0, Math.PI * 2);

  ctx.stroke();

  ctx.restore();

  ctx.setLineDash([]);

  ctx.strokeStyle = "rgba(100,225,255,.35)";

  ctx.lineWidth = 2;

  ctx.beginPath();

  ctx.ellipse(cx, cy, 250, 48, 0, 0, Math.PI * 2);

  ctx.stroke();

  ctx.restore();

  /*
  Center divider.
  */

  ctx.fillStyle = "rgba(100,225,255,.18)";

  ctx.fillRect(cx - 2, GAME.ground - 30, 4, 80);

  /*
  Vignette.
  */

  ctx.save();

  const vignette = ctx.createRadialGradient(
    cx,
    GAME.ground - 40,
    GAME.height * 0.25,
    cx,
    GAME.ground - 40,
    GAME.height * 0.95,
  );

  vignette.addColorStop(0, "rgba(0,0,0,0)");

  vignette.addColorStop(1, "rgba(0,4,10,.55)");

  ctx.fillStyle = vignette;

  ctx.fillRect(0, 0, GAME.width, GAME.height);

  ctx.restore();
}

/* ============================================================
   DRAW FIGHTERS
============================================================ */

function drawFighters() {
  drawReflection(player, playerPokemon, playerImage);
  drawReflection(enemy, enemyPokemon, enemyImage);
  drawFighter(player, playerPokemon, playerImage);
  drawFighter(enemy, enemyPokemon, enemyImage);
}

/* Soft contact shadow + faint mirrored reflection on the wet arena
   floor. The shadow shrinks and fades as the fighter jumps. */
function drawReflection(fighter, pokemon, image) {
  const appear = sendOutAppear(fighter);
  if (appear < 0.05) return;
  const sizeScale = getSizeScale(pokemon);
  const air = clamp((GAME.ground - fighter.y) / 380, 0, 1);

  ctx.save();
  ctx.translate(fighter.x, GAME.ground + 7);
  ctx.scale(1, 0.25);
  const R = 80 * sizeScale * (1 - air * 0.45);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
  g.addColorStop(0, "rgba(0,0,0," + 0.6 * (1 - air * 0.5) * appear + ")");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, 6.2832);
  ctx.fill();
  ctx.restore();

  if (!image || !image.complete || image.naturalWidth <= 0) return;
  if (PERF.level >= 1) return;
  /* grass / sand do not mirror; only the glossy stadium floor does */
  if (window.Arena3D && Arena3D.active && Arena3D.theme !== "stadium") return;
  const size = 245 * sizeScale;
  const naturalFacing = getArtworkNaturalFacing(pokemon);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, GAME.ground + 4, GAME.width, GAME.height - GAME.ground);
  ctx.clip();
  ctx.globalAlpha = 0.17 * appear * (1 - air * 0.6);
  ctx.translate(fighter.x, 2 * GAME.ground - fighter.y);
  ctx.scale(naturalFacing * fighter.facing, -0.55);
  ctx.drawImage(image, -size / 2, -size + 15, size, size);
  ctx.restore();
}

/* Drifting light motes + a soft horizon glow, drawn in front of the
   fighters for depth. Fully time-based, so no extra state is kept. */
function drawAtmosphere() {
  const t = performance.now() * 0.001;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const hg = ctx.createLinearGradient(0, GAME.ground - 90, 0, GAME.ground + 60);
  hg.addColorStop(0, "rgba(100,226,255,0)");
  hg.addColorStop(0.6, "rgba(100,226,255,0.10)");
  hg.addColorStop(1, "rgba(100,226,255,0)");
  ctx.fillStyle = hg;
  ctx.fillRect(0, GAME.ground - 90, GAME.width, 150);
  for (let i = 0; i < 14; i++) {
    const x = ((i * 211 + t * (8 + (i % 7) * 3)) % (GAME.width + 40)) - 20;
    const y = GAME.ground - 20 - ((i * 97) % 380) + Math.sin(t * 0.8 + i) * 14;
    const a = 0.25 + 0.25 * Math.sin(t * 1.7 + i * 3.1);
    ctx.fillStyle =
      i % 5 === 0 ? "rgba(255,210,120," + a + ")" : "rgba(150,225,255," + a + ")";
    ctx.beginPath();
    ctx.arc(x, y, 1.2 + (i % 4) * 0.7, 0, 6.2832);
    ctx.fill();
  }
  ctx.restore();
}

/* Cheap bloom: shrink the finished frame, then stretch it back over
   itself with additive-ish blending. Works on every browser (no
   ctx.filter) and costs one tiny offscreen copy per frame. */
let bloomCanvas = null;
let bloomCtx = null;
let bloomFrame = 0;
const BLOOM_ENABLED = false;

function drawBloom() {
  if (!BLOOM_ENABLED) {
    return;
  }
  if (!bloomCanvas) {
    bloomCanvas = document.createElement("canvas");
    bloomCanvas.width = 160;
    bloomCanvas.height = Math.round((160 * GAME.height) / GAME.width);
    bloomCtx = bloomCanvas.getContext("2d");
    bloomCtx.imageSmoothingEnabled = true;
    bloomCtx.imageSmoothingQuality = "high";
  }
  /* refresh the small glow picture only every 3rd frame */
  if (bloomFrame++ % 3 === 0) {
    bloomCtx.clearRect(0, 0, bloomCanvas.width, bloomCanvas.height);
    bloomCtx.drawImage(canvas, 0, 0, bloomCanvas.width, bloomCanvas.height);
  }
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.globalAlpha = 0.2;
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(bloomCanvas, 0, 0, GAME.width, GAME.height);
  ctx.restore();
}

/* ============================================================
   DRAW FIGHTER
============================================================ */

/* 0 while a thrown ball is still in flight, rising to 1 as the ball
   bursts open and the Pokémon appears (1 when not sending out). */
function sendOutAppear(fighter) {
  if (!(fighter.swapTimer > 0 && fighter.swapTimerMax > 0)) return 1;

  const progress = 1 - fighter.swapTimer / fighter.swapTimerMax;

  return Math.max(0, Math.min(1, (progress - 0.68) / 0.3));
}

function drawFighter(fighter, pokemon, image) {
  const sizeScale = getSizeScale(pokemon);

  const appearNow = sendOutAppear(fighter);

  /*
  Shadow. Scaled with the Pokémon so bigger fighters cast a
  bigger shadow and tiny ones cast a small one.
  */

  ctx.save();

  ctx.globalAlpha = appearNow;

  ctx.fillStyle = "rgba(0,0,0,0)"; /* soft shadow drawn in drawReflection() */

  ctx.beginPath();

  ctx.ellipse(
    fighter.x,
    GAME.ground + 7,

    (fighter.jumping ? 40 : 65) * sizeScale,

    (fighter.jumping ? 8 : 16) * sizeScale,

    0,
    0,
    Math.PI * 2,
  );

  ctx.fill();

  ctx.restore();

  /*
  Fighter transform.
  */

  ctx.save();

  ctx.translate(fighter.x, fighter.y);

  /*
  Idle animation.
  */

  const idleBounce =
    !fighter.jumping &&
    !fighter.attacking &&
    !fighter.hitTimer &&
    !fighter.dodging
      ? Math.sin(fighter.animationTime * 0.08) * 6
      : 0;

  /* Gentle side-to-side sway so idle Pokémon never look frozen,
     even between bounces. */
  const idleSway =
    !fighter.jumping &&
    !fighter.attacking &&
    !fighter.hitTimer &&
    !fighter.dodging
      ? Math.sin(fighter.animationTime * 0.035) * 3
      : 0;

  const jumpBounce = fighter.jumping
    ? Math.sin(fighter.animationTime * 0.2) * 2
    : 0;

  ctx.translate(idleSway, idleBounce + jumpBounce);

  /*
  Dodge.
  */

  if (fighter.dodging) {
    ctx.globalAlpha = 0.5;
  }

  /*
  Hit animation.
  */

  if (fighter.hitTimer > 0) {
    ctx.translate(Math.sin(fighter.hitTimer * 0.35) * 7, 0);
  }

  /*
  Send-out pop-in — grows from small/transparent to full size while
  the Poké Ball effect (see spawnPokeballEffect) plays at its feet,
  instead of just instantly appearing at full size.
  */

  if (fighter.swapTimer > 0 && fighter.swapTimerMax > 0) {
    const progress = 1 - fighter.swapTimer / fighter.swapTimerMax;

    /* Stays hidden while the ball is thrown and lands (first ~70% of
       the ball's flight+landing), then pops out as it bursts open. */
    const appear = Math.max(0, Math.min(1, (progress - 0.68) / 0.3));

    const swapScale = 0.2 + 0.8 * appear;

    ctx.globalAlpha *= appear;

    ctx.scale(swapScale, swapScale);
  }

  /*
  Pokémon image.
  */

  if (image && image.complete && image.naturalWidth > 0) {
    drawPokemonImage(fighter, image, pokemon);
  } else {
    drawFallbackPokemon(fighter);
  }

  /*
  Shield.
  */

  if (fighter.blocking) {
    drawShield(fighter);
  }

  /*
  Melee attack.
  */

  if (fighter.attacking) {
    const move = fighter === player ? playerMove : enemyMove;

    if (!move.projectile) {
      drawMeleeAttack(fighter, move);
    }
  }

  /*
  Hit flash removed — it read as a persistent gray/white smudge
  behind the Pokémon during any fast exchange of hits (each new hit
  re-triggers it before the previous one finishes fading), and in
  online battles it had no decay mechanism at all, so it could get
  stuck on for the rest of the match. fighter.hitFlash is still
  tracked (set on hit, decremented in updatePhysics) in case it's
  used for something else later, but nothing draws it anymore.
  */

  ctx.restore();

  if (appearNow > 0.5) {
    drawName(fighter, pokemon, sizeScale);
  }
}

/* ============================================================
   DRAW POKÉMON IMAGE
============================================================ */

/*
IMPORTANT ORIENTATION FIX

Most official Pokémon artwork is drawn facing toward the
LEFT side of the image, but not all of it — some Pokémon
(see ARTWORK_FACES_RIGHT above) are drawn in action poses
that face RIGHT instead.

getArtworkNaturalFacing() looks up which way this
particular Pokémon's artwork naturally faces, and we only
mirror it when that natural facing doesn't already match
the direction the fighter needs to face.

This makes:

PLAYER  --->    <---  ENEMY
============================================================
*/

function drawPokemonImage(fighter, image, pokemon) {
  /* Real-world size relative to the opponent, instead of every
     Pokémon rendering at the same fixed size. */
  const size = 245 * getSizeScale(pokemon);

  ctx.save();

  /*
  Breathing animation — a slow, subtle squash/stretch so even a
  fully idle Pokémon still reads as "alive" up close, layered on
  top of the whole-body idle bob/sway applied in drawFighter().
  */

  if (
    !fighter.jumping &&
    !fighter.attacking &&
    !fighter.hitTimer &&
    !fighter.dodging
  ) {
    const breathe = 1 + Math.sin(fighter.animationTime * 0.06) * 0.02;

    ctx.scale(1, breathe);
  }

  /*
  ============================================================
  FACE EACH OTHER
  ============================================================

  naturalFacing = which way the artwork already faces
  fighter.facing = which way the fighter needs to face

  Mirror only when they disagree.
  */

  const naturalFacing = getArtworkNaturalFacing(pokemon);

  ctx.scale(naturalFacing * fighter.facing, 1);

  /*
  Jump animation.
  */

  if (fighter.jumping) {
    ctx.rotate(fighter.facing * -0.045);

    ctx.scale(0.97, 1.03);
  }

  /*
  Dodge animation.
  */

  if (fighter.dodging) {
    ctx.scale(1.12, 0.88);
  }

  /*
  Attack animation.

  Move forward in the direction
  the Pokémon is facing.
  */

  if (fighter.attacking) {
    const progress = 1 - fighter.attackTimer / GAME.attackDuration;

    const attackProgress = clamp(progress, 0, 1);

    const attackMove = Math.sin(attackProgress * Math.PI) * 18;

    ctx.translate(attackMove, 0);

    ctx.rotate(Math.sin(attackProgress * Math.PI) * 0.035);
  }

  /*
  Attack / hit glow.
  */

  if (fighter.attacking || fighter.hitTimer > 0) {
    const glowRgb = fighter === player ? "255,225,74" : "255,102,136";
    const glowY = -size * 0.5 + 15;
    const halo = ctx.createRadialGradient(0, glowY, size * 0.12, 0, glowY, size * 0.62);
    halo.addColorStop(0, "rgba(" + glowRgb + ",0.5)");
    halo.addColorStop(1, "rgba(" + glowRgb + ",0)");
    ctx.fillStyle = halo;
    ctx.fillRect(-size * 0.7, glowY - size * 0.7, size * 1.4, size * 1.4);
  }

  /*
  Draw artwork.
  */

  ctx.drawImage(image, -size / 2, -size + 15, size, size);

  ctx.shadowBlur = 0;

  ctx.restore();
}

/* ============================================================
   FALLBACK POKÉMON
============================================================ */

function drawFallbackPokemon(fighter) {
  const color = fighter === player ? "#ffd43b" : "#ef476f";

  ctx.save();

  /*
  Also make fallback face the
  same direction as the real
  Pokémon.
  */

  ctx.scale(fighter.facing, 1);

  ctx.fillStyle = color;

  ctx.beginPath();

  ctx.ellipse(0, -90, 58, 72, 0, 0, Math.PI * 2);

  ctx.fill();

  ctx.beginPath();

  ctx.arc(0, -165, 50, 0, Math.PI * 2);

  ctx.fill();

  ctx.fillStyle = "#111827";

  ctx.beginPath();

  ctx.arc(-17, -170, 7, 0, Math.PI * 2);

  ctx.arc(17, -170, 7, 0, Math.PI * 2);

  ctx.fill();

  ctx.restore();
}

/* ============================================================
   NAME
============================================================ */

function drawName(fighter, pokemon, sizeScale) {
  ctx.save();

  ctx.textAlign = "center";

  ctx.font = "bold 19px Arial";

  ctx.fillStyle = "#ffffff";

  ctx.strokeStyle = "#06111d";

  ctx.lineWidth = 5;

  /* Nametag floats above the sprite's actual (scaled) height so it
     doesn't overlap a giant Pokémon or hover too far above a tiny one. */
  const scale = typeof sizeScale === "number" ? sizeScale : 1;

  const nameY = fighter.y - 245 * scale - 20;

  const label = fighterLabel(pokemon);

  ctx.strokeText(label, fighter.x, nameY);

  ctx.fillText(label, fighter.x, nameY);

  ctx.restore();
}

/* ============================================================
   SHIELD
============================================================ */

function drawShield(fighter) {
  ctx.save();

  ctx.strokeStyle = "#5de4ff";

  ctx.lineWidth = 6;

  ctx.globalAlpha = 0.75;

  ctx.beginPath();

  if (fighter.facing === 1) {
    ctx.arc(50, -110, 78, -Math.PI / 2, Math.PI / 2);
  } else {
    ctx.arc(-50, -110, 78, Math.PI / 2, Math.PI * 1.5);
  }

  ctx.stroke();

  ctx.restore();
}

/* ============================================================
   MELEE ATTACK
============================================================ */

function drawMeleeAttack(fighter, move) {
  const progress = 1 - fighter.attackTimer / GAME.attackDuration;

  if (progress < 0.2) {
    return;
  }

  const alpha = clamp(Math.sin(progress * Math.PI), 0, 1);

  ctx.save();

  ctx.globalAlpha = alpha;

  ctx.strokeStyle = move.color;

  ctx.lineWidth = 10;

  ctx.beginPath();

  if (fighter.facing === 1) {
    ctx.arc(70, -110, 85, -1.15, 1.15);
  } else {
    ctx.arc(-70, -110, 85, Math.PI - 1.15, Math.PI + 1.15);
  }

  ctx.stroke();

  ctx.restore();
}

/* ============================================================
   DRAW PROJECTILES
============================================================ */

function drawProjectiles() {
  for (let i = 0; i < projectiles.length; i++) {
    const p = projectiles[i];

    ctx.save();

    ctx.globalAlpha = 0.3;
    ctx.fillStyle = p.move.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius * 1.9, 0, 6.2832);
    ctx.fill();
    ctx.globalAlpha = 1;

    if (p.move.type === "electric") {
      drawLightningOrb(p.x, p.y, p.radius);
    } else if (p.move.type === "water") {
      drawWaterOrb(p.x, p.y, p.radius);
    } else if (p.move.type === "fire") {
      drawFireball(p.x, p.y, p.radius);
    } else if (p.move.type === "ghost") {
      drawGhostBall(p.x, p.y, p.radius);
    } else {
      drawGenericOrb(p.x, p.y, p.radius, p.move.color);
    }

    ctx.restore();
  }
}

/* ============================================================
   ELECTRIC PROJECTILE
============================================================ */

function drawLightningOrb(x, y, radius) {
  ctx.fillStyle = "#ffe14a";

  ctx.beginPath();

  ctx.arc(x, y, radius, 0, Math.PI * 2);

  ctx.fill();

  ctx.strokeStyle = "#fff9a6";

  ctx.lineWidth = 3;

  ctx.beginPath();

  ctx.moveTo(x - radius, y);

  ctx.lineTo(x - 3, y - radius);

  ctx.lineTo(x + 2, y + 3);

  ctx.lineTo(x + radius, y - 4);

  ctx.stroke();
}

/* ============================================================
   WATER PROJECTILE
============================================================ */

function drawWaterOrb(x, y, radius) {
  ctx.fillStyle = "#42b9ff";

  ctx.beginPath();

  ctx.arc(x, y, radius, 0, Math.PI * 2);

  ctx.fill();

  ctx.globalAlpha = 0.45;

  ctx.fillStyle = "#d5f6ff";

  ctx.beginPath();

  ctx.arc(x - 4, y - 4, radius * 0.45, 0, Math.PI * 2);

  ctx.fill();
}

/* ============================================================
   FIRE PROJECTILE
============================================================ */

function drawFireball(x, y, radius) {
  ctx.fillStyle = "#ff6a22";

  ctx.beginPath();

  ctx.arc(x, y, radius, 0, Math.PI * 2);

  ctx.fill();

  ctx.fillStyle = "#fff2a3";

  ctx.beginPath();

  ctx.arc(x - 3, y - 3, radius * 0.45, 0, Math.PI * 2);

  ctx.fill();
}

/* ============================================================
   GHOST PROJECTILE
============================================================ */

function drawGhostBall(x, y, radius) {
  ctx.fillStyle = "#a75bea";

  ctx.beginPath();

  ctx.arc(x, y, radius, 0, Math.PI * 2);

  ctx.fill();

  ctx.globalAlpha = 0.55;

  ctx.strokeStyle = "#e1b5ff";

  ctx.lineWidth = 3;

  ctx.stroke();
}

/* ============================================================
   GENERIC PROJECTILE
============================================================ */

function drawGenericOrb(x, y, radius, color) {
  ctx.fillStyle = color;

  ctx.beginPath();

  ctx.arc(x, y, radius, 0, Math.PI * 2);

  ctx.fill();

  ctx.globalAlpha = 0.35;

  ctx.fillStyle = "#ffffff";

  ctx.beginPath();

  ctx.arc(x - 4, y - 4, radius * 0.4, 0, Math.PI * 2);

  ctx.fill();
}

/* ============================================================
   PARTICLE DRAW
============================================================ */

function drawParticles() {
  if (!particles.length) {
    return;
  }
  if (PERF.level >= 1) {
    /* standard / lite: the original cheap square particles */
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size);
    }
    ctx.globalAlpha = 1;
    return;
  }
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    const k = clamp(p.life / p.maxLife, 0, 1);
    const r = Math.max(0.6, p.size * (0.4 + 0.6 * k));
    ctx.fillStyle = p.color;
    ctx.globalAlpha = k;
    ctx.beginPath();
    ctx.arc(p.x + p.size / 2, p.y + p.size / 2, r, 0, 6.2832);
    ctx.fill();
  }
  ctx.restore();
}

/* ============================================================
   EFFECT DRAW
============================================================ */

function drawEffects() {
  for (let i = 0; i < effects.length; i++) {
    const effect = effects[i];

    const progress = 1 - effect.life / effect.maxLife;

    const alpha = 1 - progress;

    ctx.save();

    ctx.globalAlpha = alpha;

    ctx.strokeStyle = effect.color;

    ctx.fillStyle = effect.color;

    if (effect.type === "ring") {
      const radius = effect.radius + progress * 70;

      ctx.lineWidth = 4;

      ctx.beginPath();

      ctx.arc(effect.x, effect.y, radius, 0, Math.PI * 2);

      ctx.stroke();
    } else if (effect.type === "burst") {
      const radius = effect.radius * (1 + progress);

      ctx.lineWidth = 3;

      ctx.beginPath();

      ctx.arc(effect.x, effect.y, radius, 0, Math.PI * 2);

      ctx.stroke();
    } else if (effect.type === "impact") {
      const radius = effect.radius + progress * 55;

      ctx.lineWidth = 8 * (1 - progress);

      ctx.beginPath();

      ctx.arc(effect.x, effect.y, radius, 0, Math.PI * 2);

      ctx.stroke();

      for (let r = 0; r < 6; r++) {
        const angle = (r * Math.PI) / 3;

        const x1 = effect.x + Math.cos(angle) * radius;

        const y1 = effect.y + Math.sin(angle) * radius;

        const x2 = effect.x + Math.cos(angle) * (radius + 25);

        const y2 = effect.y + Math.sin(angle) * (radius + 25);

        ctx.beginPath();

        ctx.moveTo(x1, y1);

        ctx.lineTo(x2, y2);

        ctx.stroke();
      }
    } else if (effect.type === "charge") {
      const radius = effect.radius + Math.sin(progress * Math.PI) * 20;

      ctx.lineWidth = 4;

      ctx.beginPath();

      ctx.arc(effect.x, effect.y, radius, 0, Math.PI * 2);

      ctx.stroke();
    } else if (effect.type === "dash") {
      ctx.lineWidth = 5;

      ctx.beginPath();

      ctx.arc(
        effect.x,
        effect.y,
        effect.radius * (1 - progress),
        0,
        Math.PI * 2,
      );

      ctx.stroke();
    } else if (effect.type === "pokeball") {
      /* THROWN-BALL SEND-OUT. The trainer throws the ball from their
         side of the screen in an arc; it lands where the Pokémon will
         stand, shakes, and bursts open (with a flash in that ball's
         own color) as the Pokémon appears. The ball is drawn with the
         real artwork of the ball type the Pokémon was CAUGHT in (see
         ballIdFor); wild/online Pokémon use the plain default ball. */

      const sprite = effect.ballId ? ballSpriteCache[effect.ballId] : null;

      const half = 26;

      const fromX = effect.fromX;
      const fromY = effect.fromY;

      const dir = effect.fromX < effect.x ? 1 : -1;

      const FLIGHT = 0.5;

      const drawBall = function (spin, alpha) {
        ctx.save();

        ctx.globalAlpha = alpha;
        ctx.rotate(spin);

        if (sprite && sprite.img.complete && sprite.img.naturalWidth > 0) {
          ctx.drawImage(sprite.img, -half, -half, half * 2, half * 2);
        } else {
          const r = 17;
          const lidColor = sprite && sprite.color ? sprite.color : "#ee4b4b";

          ctx.fillStyle = "#f4f4f4";
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.fill();

          ctx.save();
          ctx.beginPath();
          ctx.rect(-r - 1, -r - 1, r * 2 + 2, r + 1);
          ctx.clip();
          ctx.fillStyle = lidColor;
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          ctx.strokeStyle = "#181818";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(-r, 0);
          ctx.lineTo(r, 0);
          ctx.stroke();

          ctx.fillStyle = "#181818";
          ctx.beginPath();
          ctx.arc(0, 0, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#f4f4f4";
          ctx.beginPath();
          ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      };

      /* Position along the throw arc for flight fraction u (0..1). */
      const arcPos = function (u) {
        return {
          x: fromX + (effect.x - fromX) * u,
          y:
            fromY +
            (effect.y - fromY) * u -
            4 * 150 * u * (1 - u),
        };
      };

      if (progress < FLIGHT) {
        const u = progress / FLIGHT;

        /* A short fading trail behind the ball. */
        for (let k = 3; k >= 1; k--) {
          const uu = Math.max(0, u - k * 0.05);
          const tp = arcPos(uu);

          ctx.save();
          ctx.translate(tp.x, tp.y);
          drawBall(uu * Math.PI * 5 * dir, 0.16 * (4 - k));
          ctx.restore();
        }

        const p = arcPos(u);

        ctx.save();
        ctx.translate(p.x, p.y);
        drawBall(u * Math.PI * 5 * dir, 1);
        ctx.restore();
      } else {
        /* Landed: wobble, then fade as it bursts open. */
        const t = (progress - FLIGHT) / (1 - FLIGHT);

        const wobble = Math.sin(t * Math.PI * 7) * 0.35 * (1 - t);
        const ballAlpha = t < 0.45 ? 1 : Math.max(0, 1 - (t - 0.45) / 0.3);

        if (ballAlpha > 0) {
          ctx.save();
          ctx.translate(effect.x, effect.y - Math.sin(t * Math.PI) * 6);
          drawBall(wobble, ballAlpha);
          ctx.restore();
        }

        /* The "opens" burst. */
        if (t > 0.4 && t < 0.95) {
          const flashT = (t - 0.4) / 0.55;

          ctx.save();

          ctx.globalAlpha = (1 - flashT) * 0.85;
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(effect.x, effect.y, 12 + flashT * 64, 0, Math.PI * 2);
          ctx.fill();

          const ring = sprite && sprite.color ? sprite.color : "#ff6b6b";

          ctx.globalAlpha = (1 - flashT) * 0.8;
          ctx.strokeStyle = ring;
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.arc(effect.x, effect.y, 20 + flashT * 90, 0, Math.PI * 2);
          ctx.stroke();

          ctx.restore();
        }
      }
    }

    ctx.restore();
  }
}

/* ============================================================
   FLOATING TEXT DRAW
============================================================ */

function drawFloatingTexts() {
  for (let i = 0; i < floatingTexts.length; i++) {
    const item = floatingTexts[i];
    ctx.save();
    const k = clamp(item.life / item.maxLife, 0, 1);
    ctx.globalAlpha = k;
    ctx.textAlign = "center";
    ctx.font = "900 23px Arial";
    ctx.fillStyle = item.color;
    ctx.strokeStyle = "#06111d";
    ctx.lineWidth = 5;
    if (PERF.level === 0) {
      /* High: text pops in big and settles */
      const age = 1 - k;
      const pop = age < 0.18 ? 1 + (1 - age / 0.18) * 0.55 : 1;
      ctx.translate(item.x, item.y);
      ctx.scale(pop, pop);
      ctx.strokeText(item.text, 0, 0);
      ctx.fillText(item.text, 0, 0);
    } else {
      ctx.strokeText(item.text, item.x, item.y);
      ctx.fillText(item.text, item.x, item.y);
    }
    ctx.restore();
  }
}

/* ============================================================
   MOVE SLOTS (hotkeys 1-4)

   playerPokemon.moveSlots / enemyPokemon.moveSlots (see
   normalizePokemon) hold up to 4 real moves for a Pokémon whose
   trainer has actually caught it — app.js resolves and keeps this
   current as XP is earned. Read fresh at the moment of each attack
   rather than cached in a separate variable, so it's always in
   sync with whichever Pokémon is currently active (no extra
   bookkeeping needed at every switch/faint/online-update site that
   already juggles playerMove/enemyMove).
============================================================ */

/* Attacks with a specific move slot (hotkey 1-4) if the fighter's
   Pokémon has a resolved moveset, otherwise just attacks with
   whatever its single move already is — always safe to call even
   for a Pokémon with no moveSlots (online opponents, wild AI, a
   move set that hasn't finished resolving yet). */
function attackWithMoveSlot(fighter, pokemon, slotIndex) {
  const slots =
    pokemon && Array.isArray(pokemon.moveSlots) && pokemon.moveSlots.length
      ? pokemon.moveSlots
      : null;

  if (slots) {
    const chosen = slots[slotIndex] || slots[slots.length - 1];

    if (fighter === player) {
      playerMove = chosen;
    } else {
      enemyMove = chosen;
    }
  }

  startAttack(fighter);
}

/* AI and local Player 2 don't have individually-bound hotkeys for
   each move — instead they pick a random known move each time they
   attack, so a Pokémon with a real moveset still visibly shows off
   more than one move over the course of a fight. */
function attackWithRandomMoveSlot(fighter, pokemon) {
  const slots =
    pokemon && Array.isArray(pokemon.moveSlots) && pokemon.moveSlots.length
      ? pokemon.moveSlots
      : null;

  if (slots) {
    const chosen = slots[Math.floor(Math.random() * slots.length)];

    if (fighter === player) {
      playerMove = chosen;
    } else {
      enemyMove = chosen;
    }
  }

  startAttack(fighter);
}

/* ============================================================
   KEY DOWN
============================================================ */

/* True when the key event belongs to something the player is typing
   into (a text box, search field, room code, …) or the battlefield
   isn't even on screen. In both cases the game's hotkeys (W A S D,
   1-6, arrows, /, Enter…) must stay out of the way — otherwise they
   swallow those letters and digits everywhere on the page. */
function gameKeysShouldIgnore(e) {
  const t = e && e.target;

  if (
    t &&
    (t.isContentEditable ||
      (t.tagName &&
        ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName.toUpperCase())))
  ) {
    return true;
  }

  const battlefield = document.getElementById("battlefield-page");

  return !!(battlefield && battlefield.classList.contains("hidden"));
}

window.gameKeysShouldIgnore = gameKeysShouldIgnore;

function handleKeyDown(e) {
  if (gameKeysShouldIgnore(e)) return;

  const key = e.key.toLowerCase();

  keys[key] = true;

  if (
    [
      "w",
      "a",
      "s",
      "d",
      "q",
      "shift",
      "tab",
      "enter",
      "arrowup",
      "arrowdown",
      "arrowleft",
      "arrowright",
      "/",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
    ].includes(key)
  ) {
    e.preventDefault();
  }

  /*
  Block is handled per-side below via e.code, since P1 uses the
  left Shift key and P2 (local multiplayer) uses the right one.
  */

  if (key === "shift" && e.code !== "ShiftRight") {
    player.blocking = true;
  }

  if (twoPlayerMode && e.code === "ShiftRight") {
    enemy.blocking = true;
  }

  if (e.repeat) {
    return;
  }

  if (key === "w") {
    jump(player);
  }

  if (key === "s") {
    /* Plain attack — picks a random known move if this Pokémon has
       a resolved moveset (same treatment as AI/Player 2, and what
       the mobile touch-attack button uses, since there's no room
       for 4 separate touch buttons), so there's still visible move
       variety without needing to reach for a specific hotkey. */
    attackWithRandomMoveSlot(player, playerPokemon);
  }

  /* Move hotkeys — 1/2/3/4 pick from Player 1's active Pokémon's
     real moveset (if it has one resolved) and attack immediately,
     same as pressing "s" but with a specific move instead of
     whichever one is currently selected. */

  if (key === "1" || key === "2" || key === "3" || key === "4") {
    attackWithMoveSlot(player, playerPokemon, Number(key) - 1);
  }

  /* 5 = throw a Poké Ball at the wild opponent (1-player, 1v1
     only); 6 = switch which ball type is thrown. */
  if (key === "5") {
    throwPokeballHotkey();
  }

  if (key === "6" && !twoPlayerMode && !onlineBattleActive) {
    if (typeof window.cycleBallInBattle === "function") {
      window.cycleBallInBattle();
      updateBallHint();
    }
  }

  if (key === "q") {
    dodge(player);
  }

  /* Switch active Pokémon mid-fight. Tab always switches P1's
     team; Enter switches P2's team when local 2-player is on. */

  if (key === "tab") {
    cycleSwitch(true);
  }

  if (key === "enter" && twoPlayerMode) {
    cycleSwitch(false);
  }

  /* Local 2-player controls (arrow keys / slash), only live
     when a second human has taken over the enemy side. */

  if (twoPlayerMode) {
    if (key === "arrowup") {
      jump(enemy);
    }

    if (key === "arrowdown") {
      attackWithRandomMoveSlot(enemy, enemyPokemon);
    }

    if (key === "/") {
      dodge(enemy);
    }
  }
}

/* ============================================================
   POKÉ BALL HOTKEY (5)

   Throws the selected ball at the opponent (works in any 1-player battle). Lower enemy HP and
   better balls raise the chance; if it breaks free the fight goes
   on and you can throw again (after a short delay). A catch ends
   the battle as a win.
============================================================ */

let lastBallThrowAt = 0;

function throwPokeballHotkey() {
  if (battleEnded || !gameRunning) return;

  if (twoPlayerMode || onlineBattleActive) {
    return;
  }

  if (typeof window.throwBallInBattle !== "function") return;

  const now = performance.now();

  if (now - lastBallThrowAt < 1200) return;

  lastBallThrowAt = now;

  const hpFraction = enemy.hp / GAME.maxHP;

  const result = window.throwBallInBattle(enemyPokemon, hpFraction);

  if (result === "caught") {
    showText(enemy.x, enemy.y - 205, "GOTCHA!", "#ffd43b");
    createBurst(enemy.x, enemy.y - 80, "#ffd43b", 24);

    if (enemyTeam.length > 1) {
      /* Team battle: the caught Pokémon leaves the field like a KO
         and the next one is sent in (or the battle ends if it was
         the last). */
      beginKoPause(enemy, player);
    } else {
      finishBattle(player);
    }
  } else if (result === "escaped") {
    showText(enemy.x, enemy.y - 205, "BROKE FREE!", "#ff8787");
  } else if (result === "no-balls") {
    showText(player.x, player.y - 205, "NO BALLS!", "#ff8787");
  } else if (result === "skip") {
    showText(enemy.x, enemy.y - 205, "ALREADY CAUGHT", "#9aa7b8");
  }

  updateBallHint();
}

function updateBallHint() {
  const el = document.getElementById("ball-hotkey-hint");

  if (!el) return;

  if (
    twoPlayerMode ||
    onlineBattleActive ||
    typeof window.getActiveBallLabel !== "function"
  ) {
    el.classList.add("hidden");
    return;
  }

  el.innerHTML =
    "<span><b>5</b>Throw " +
    window.getActiveBallLabel() +
    "</span><span><b>6</b>Change ball</span>";

  el.classList.remove("hidden");
}

/* ============================================================
   KEY UP
============================================================ */

function handleKeyUp(e) {
  const key = e.key.toLowerCase();

  keys[key] = false;

  if (key === "shift" && e.code !== "ShiftRight") {
    player.blocking = false;
  }

  if (twoPlayerMode && e.code === "ShiftRight") {
    enemy.blocking = false;
  }
}

/* ============================================================
   HEALTH BARS
============================================================ */

function updateHealthBars() {
  const p1 = document.getElementById("p1-hp");

  const p2 = document.getElementById("p2-hp");

  if (p1) {
    p1.style.width = clamp(player.hp, 0, 100) + "%";
  }

  if (p2) {
    p2.style.width = clamp(enemy.hp, 0, 100) + "%";
  }
}

/* ============================================================
   TEAM PIPS (6v6 roster status)
============================================================ */

function updateTeamPips() {
  renderTeamPips("p1-team-pips", playerTeam, playerTeamIndex);
  renderTeamPips("p2-team-pips", enemyTeam, enemyTeamIndex);
}

function renderTeamPips(elementId, team, currentIndex) {
  const el = document.getElementById(elementId);

  if (!el) {
    return;
  }

  if (!team || team.length <= 1) {
    el.innerHTML = "";

    return;
  }

  const isPlayerSide = elementId === "p1-team-pips";

  /* Enemy pips only become switchable when a human (not the AI)
     is controlling that side. */
  const clickable = isPlayerSide || twoPlayerMode;

  let html = "";

  for (let i = 0; i < team.length; i++) {
    const fainted = team[i] && team[i].fainted;

    const isCurrent = i === currentIndex && !fainted;

    let cls = "pip";

    if (fainted) {
      cls += " pip-fainted";
    } else if (isCurrent) {
      cls += " pip-current";
    } else {
      cls += " pip-alive";

      if (clickable) {
        cls += " pip-clickable";
      }
    }

    const title = team[i] ? fighterLabel(team[i]) : "";

    html +=
      '<span class="' +
      cls +
      '" data-index="' +
      i +
      '" title="' +
      title +
      '"></span>';
  }

  el.innerHTML = html;

  if (clickable) {
    el.querySelectorAll(".pip-clickable").forEach(function (pip) {
      pip.onclick = function () {
        switchToIndex(isPlayerSide, Number(pip.dataset.index));
      };
    });
  }
}

/* ============================================================
   POKÉMON LABELS
============================================================ */

function getBattleTrainerNames() {
  const online = window.onlineTrainerNames;

  if (onlineBattleActive && online) {
    return {
      player: online.mine || "Trainer",
      enemy: online.opponent || "Trainer",
    };
  }

  const mine =
    typeof window.getMyTrainerName === "function"
      ? window.getMyTrainerName()
      : "Trainer";

  return {
    player: mine,
    enemy: twoPlayerMode ? "Player 2" : "CPU",
  };
}

function updatePokemonLabels() {
  const p1 = document.getElementById("p1-label");

  const p2 = document.getElementById("p2-label");

  /* A quick visual tell for a Legendary/Mythical Pokémon — it hits
     harder and shrugs off more damage (see LEGENDARY_POKEMON), so
     it's worth being obvious about which one you're facing. */
  const playerBadge = isLegendaryPokemon(playerPokemon) ? "✨ " : "";
  const enemyBadge = isLegendaryPokemon(enemyPokemon) ? "✨ " : "";

  if (p1) {
    p1.textContent = playerBadge + fighterLabel(playerPokemon);
  }

  if (p2) {
    p2.textContent = enemyBadge + fighterLabel(enemyPokemon);
  }

  /*
  Trainer names under each Pokémon label. Online matches use the
  names from matchmaking; local/AI and 2-player matches use this
  device's trainer name vs "CPU" / "Player 2".
  */

  const trainerNames = getBattleTrainerNames();

  const p1Trainer = document.getElementById("p1-trainer");

  const p2Trainer = document.getElementById("p2-trainer");

  if (p1Trainer) {
    p1Trainer.textContent = trainerNames.player;
  }

  if (p2Trainer) {
    p2Trainer.textContent = trainerNames.enemy;
  }

  /*
  Home-compatible labels.
  */

  const playerName = document.getElementById("player-name");

  const enemyName = document.getElementById("enemy-name");

  if (playerName) {
    playerName.textContent = playerBadge + fighterLabel(playerPokemon);
  }

  updateTeamPips();

  if (enemyName) {
    enemyName.textContent = enemyBadge + fighterLabel(enemyPokemon);
  }

  /*
  Move-slot hotkey hint (1-4).
  */

  updateBallHint();

  const movesHint = document.getElementById("move-hotkeys-hint");

  if (movesHint) {
    const slots =
      playerPokemon &&
      Array.isArray(playerPokemon.moveSlots) &&
      playerPokemon.moveSlots.length
        ? playerPokemon.moveSlots
        : null;

    if (slots) {
      movesHint.innerHTML = slots
        .map(function (m, i) {
          return "<span><b>" + (i + 1) + "</b>" + m.name + "</span>";
        })
        .join("");

      movesHint.classList.remove("hidden");
    } else {
      movesHint.innerHTML = "";
      movesHint.classList.add("hidden");
    }

    /* Same moves as tappable buttons for touch screens. */
    const touchMoves = document.getElementById("touch-moves");

    if (touchMoves) {
      if (slots) {
        touchMoves.innerHTML = slots
          .map(function (m, i) {
            return (
              '<button type="button" class="touch-move-btn" data-slot="' +
              (i + 1) +
              '"><b>' +
              (i + 1) +
              "</b>" +
              m.name +
              "</button>"
            );
          })
          .join("");

        touchMoves.classList.remove("hidden");
      } else {
        touchMoves.innerHTML = "";
        touchMoves.classList.add("hidden");
      }
    }
  }

  /*
  Type labels.
  */

  const playerType = document.getElementById("player-type");

  const enemyType = document.getElementById("enemy-type");

  if (playerType) {
    playerType.textContent = getPokemonType(playerPokemon).toUpperCase();
  }

  if (enemyType) {
    enemyType.textContent = getPokemonType(enemyPokemon).toUpperCase();
  }

  /*
  Controls — or, in an online match, the trainer-vs-trainer banner
  instead (there's no local "AI" side to describe, and re-showing
  the banner here keeps it visible after a mid-match Pokémon
  switch instead of it getting stomped by control hints that don't
  apply to a server-driven match anyway).
  */

  if (onlineBattleActive) {
    updateTranscript(onlineBattleBannerText());
    return;
  }

  const p1Text =
    formatPokemonName(playerPokemon.name) +
    ": W Jump • A/D Move • S " +
    playerMove.name +
    " • Q Dodge • Shift Block • Tab Switch";

  const p2Text = twoPlayerMode
    ? formatPokemonName(enemyPokemon.name) +
      ": ↑ Jump • ←/→ Move • ↓ " +
      enemyMove.name +
      " • / Dodge • RShift Block • Enter Switch"
    : formatPokemonName(enemyPokemon.name) + ": AI";

  updateTranscript(p1Text + " | " + p2Text);
}

/* ============================================================
   TRANSCRIPT
============================================================ */

function updateTranscript(text) {
  const element = document.getElementById("controls-transcript");

  if (element) {
    element.textContent = text;
  }
}

/* ============================================================
   FINISH BATTLE
============================================================ */

function finishBattle(winner) {
  if (battleEnded) {
    return;
  }

  battleEnded = true;

  gameRunning = false;

  if (animationId) {
    cancelAnimationFrame(animationId);

    animationId = null;
  }

  const playerWon = winner === player;

  /* Sync the currently-active Pokémon's live battle hp back into
     the team-data object one last time — switching/fainting
     already keep this in sync for anyone who left the field
     mid-battle, but whichever Pokémon is still in when the match
     itself ends never gets that sync otherwise, and app.js reads
     playerTeam right after this to persist the damage. */
  if (playerTeam[playerTeamIndex]) {
    playerTeam[playerTeamIndex].hp = player.hp;
  }

  if (enemyTeam[enemyTeamIndex]) {
    enemyTeam[enemyTeamIndex].hp = enemy.hp;
  }

  const isTeamBattle = playerTeam.length > 1 || enemyTeam.length > 1;

  const bannerText = isTeamBattle
    ? playerWon
      ? "YOU WIN THE BATTLE!"
      : formatPokemonName(enemyPokemon.name).toUpperCase() + "'S TEAM WINS!"
    : formatPokemonName(
        winner === player ? playerPokemon.name : enemyPokemon.name,
      ) + " WINS!";

  createBurst(GAME.width / 2, 210, "#ffd43b", 20);

  showText(GAME.width / 2, 170, bannerText, "#ffd43b");

  updateTranscript("🏆 " + bannerText);

  draw();

  setTimeout(function () {
    exitBattleLandscape();

    if (typeof window.showHomeScreen === "function") {
      /* Hides battlefield/roster/league and shows home in one place
         — see showHomeScreen in app.js for why this replaced hiding
         just this one screen directly. */
      window.showHomeScreen();
    } else {
      const battlefield = document.getElementById("battlefield-page");
      const home = document.getElementById("home-page");

      if (battlefield) {
        battlefield.classList.add("hidden");
      }

      if (home) {
        home.classList.remove("hidden");
      }
    }

    /*
    Let app.js know how the battle ended (used to capture the
    opponent's Pokémon on a win). Defined outside game.js so
    game.js has no direct dependency on the capture feature.
    */

    if (typeof window.onBattleFinished === "function") {
      window.onBattleFinished(
        playerWon,
        enemyPokemon,
        playerPokemon,
        enemyTeam,
        playerTeam,
      );
    }
  }, 1800);
}

/* ============================================================
   STOP GAME
============================================================ */

function stopGame() {
  gameRunning = false;

  if (animationId) {
    cancelAnimationFrame(animationId);

    animationId = null;
  }

  window.removeEventListener("keydown", handleKeyDown);

  window.removeEventListener("keyup", handleKeyUp);
}

/* ============================================================
   PUBLIC API
============================================================ */

window.PokemonBattle = {
  start: function (homePlayer, homeOpponent, homePlayerMove, homeEnemyMove) {
    initGameEngine(homePlayer, homeOpponent, homePlayerMove, homeEnemyMove);
  },

  startTeam: function (homePlayerTeam, homeOpponentTeam, isTwoPlayer) {
    initTeamBattleEngine(homePlayerTeam, homeOpponentTeam, isTwoPlayer);
  },

  restart: function () {
    /* Full rematch — everyone's back in, nobody's fainted. */

    playerTeam.forEach(function (p) {
      p.fainted = false;
      p.hp = GAME.maxHP;
    });

    enemyTeam.forEach(function (p) {
      p.fainted = false;
      p.hp = GAME.maxHP;
    });

    player.switchLock = 0;
    enemy.switchLock = 0;

    playerTeamIndex = 0;
    enemyTeamIndex = 0;

    playerPokemon = playerTeam[0] || playerPokemon;
    enemyPokemon = enemyTeam[0] || enemyPokemon;

    resetBattle();

    updatePokemonLabels();
    updateTeamPips();

    /*
    Keep whatever moves are already active (which may be
    real API-fetched moves) instead of recomputing the
    type-based fallback on every rematch.
    */

    playerMove = getMove(playerPokemon);

    enemyMove = getMove(enemyPokemon);

    gameRunning = true;

    battleEnded = false;

    lastTime = performance.now();

    if (animationId) {
      cancelAnimationFrame(animationId);
    }

    animationId = requestAnimationFrame(gameLoop);
  },

  stop: function () {
    stopGame();
  },

  getPokemon: function () {
    return {
      player: playerPokemon,

      enemy: enemyPokemon,
    };
  },

  attack: function () {
    startAttack(player);
  },

  jump: function () {
    jump(player);
  },

  dodge: function () {
    dodge(player);
  },

  block: function (value) {
    player.blocking = Boolean(value);
  },
};

/* ============================================================
   GLOBAL SELECTION API
============================================================ */

window.setBattlePokemon = function (p1, p2) {
  const first = normalizePokemon(p1);

  const second = normalizePokemon(p2);

  if (first) {
    playerPokemon = first;
  }

  if (second) {
    enemyPokemon = second;
  }

  playerMove = getMove(playerPokemon);

  enemyMove = getMove(enemyPokemon);

  updatePokemonLabels();

  try {
    localStorage.setItem("pokemonP1", JSON.stringify(playerPokemon));

    localStorage.setItem("pokemonP2", JSON.stringify(enemyPokemon));
  } catch (error) {
    console.warn("Could not save battle Pokémon.");
  }
};

/* ============================================================
   EXPOSE TYPE MOVE VISUALS
============================================================

app.js fetches each fighter's real moves from PokéAPI and
needs sane projectile/color/range/speed defaults per type
to render them. Expose the existing table read-only.
============================================================ */

window.TYPE_MOVES = TYPE_MOVES;

/* ============================================================
   ONLINE BATTLE — RENDERING BRIDGE

   For an online match, a dedicated server (see the match server's
   own src/battle-sim.js — an independent port of the physics/
   combat rules above) runs the ACTUAL simulation. This client
   never runs its own physics for an online match — it only paints
   whatever state the server sends, using the exact same rendering
   code (draw(), health bars, particles, etc.) local battles use,
   so an online battle looks and feels the same. Keyboard input is
   sent to the server (see app.js) instead of being applied here.
============================================================ */

let onlineBattleActive = false;
let onlineMySide = null; // "a" or "b" — which snapshot side is "me"

async function startOnlineBattleEngine(myTeamData, opponentTeamData, mySide) {
  if (window.Arena3D) Arena3D.load();
  perfHintOnce();
  const battlefield = document.getElementById("battlefield-page");
  const home = document.getElementById("home-page");

  if (!battlefield) {
    console.error("Battlefield missing.");
    return;
  }

  const normalizedPlayerTeam = (
    Array.isArray(myTeamData) ? myTeamData : [myTeamData]
  )
    .map(normalizePokemon)
    .filter(Boolean);

  const normalizedEnemyTeam = (
    Array.isArray(opponentTeamData) ? opponentTeamData : [opponentTeamData]
  )
    .map(normalizePokemon)
    .filter(Boolean);

  if (!normalizedPlayerTeam.length || !normalizedEnemyTeam.length) {
    console.error("Online battle: missing team data.");
    return;
  }

  normalizedPlayerTeam.forEach(function (p) {
    p.fainted = false;
    p.hp = GAME.maxHP;
  });

  normalizedEnemyTeam.forEach(function (p) {
    p.fainted = false;
    p.hp = GAME.maxHP;
  });

  onlineBattleActive = true;
  onlineMySide = mySide;
  twoPlayerMode = false;

  playerTeam = normalizedPlayerTeam;
  enemyTeam = normalizedEnemyTeam;

  playerTeamIndex = 0;
  enemyTeamIndex = 0;

  playerPokemon = playerTeam[0];
  enemyPokemon = enemyTeam[0];

  /* Remembered so the Home screen can show who you actually just
     fought online, instead of an unrelated freshly-rerolled wild
     Pokémon — see loadFighters() in app.js, which reads this once
     and then clears it. Written here (battle start) rather than at
     the end so it's captured even if the player leaves mid-match
     via the Home button, which reloads the page. */
  try {
    localStorage.setItem(
      "pf_last_online_matchup",
      JSON.stringify({
        mine: { name: playerPokemon.name, id: playerPokemon.id },
        opponent: { name: enemyPokemon.name, id: enemyPokemon.id },
        opponentTrainer:
          (window.onlineTrainerNames && window.onlineTrainerNames.opponent) ||
          null,
      }),
    );
  } catch (e) {
    /* Non-fatal — Home just falls back to a random wild opponent. */
  }

  battlefield.classList.remove("hidden");
  battlefield.style.display = "block";
  battlefield.style.visibility = "visible";
  battlefield.style.opacity = "1";
  battlefield.style.position = "fixed";
  battlefield.style.inset = "0";
  battlefield.style.width = "100dvw";
  battlefield.style.height = "100dvh";

  if (home) {
    home.classList.add("hidden");
  }

  if (window.showVsIntro) {
    const names = window.onlineTrainerNames;

    window.showVsIntro(
      (names && names.mine) || "You",
      (names && names.opponent) || "Trainer",
    );
  }

  enterBattleLandscape();

  if (!createCanvas()) {
    return;
  }

  playerMove = getMove(playerPokemon);
  enemyMove = getMove(enemyPokemon);

  resetBattle();

  playerImage = null;
  enemyImage = null;

  loadPokemonImage(playerPokemon).then(function (image) {
    playerImage = image;
  });

  loadPokemonImage(enemyPokemon).then(function (image) {
    enemyImage = image;
  });

  updatePokemonLabels();
  updateHealthBars();
  updateTeamPips();

  /* Online input goes through app.js -> WebSocket, never straight
     to the local fighter objects — make sure the local keyboard
     handlers (from a previous local battle this session) aren't
     also still attached and fighting for control. */
  window.removeEventListener("keydown", handleKeyDown);
  window.removeEventListener("keyup", handleKeyUp);

  if (animationId) {
    cancelAnimationFrame(animationId);
  }

  gameRunning = true;
  battleEnded = false;

  lastTime = performance.now();

  draw();

  animationId = requestAnimationFrame(onlineRenderLoop);

  updateTranscript(onlineBattleBannerText());
}

/* "ALEX VS LUCIA" when both sides' trainer names made it through
   the match server (see buildOnlineTeamPayload/normalizePokemon),
   falling back to the old "trainer-pokemon VS trainer-pokemon"
   phrasing if either side is missing one for any reason. */
function onlineBattleBannerText() {
  const names = window.onlineTrainerNames;
  const myTrainer = names && names.mine;
  const oppTrainer = names && names.opponent;

  if (myTrainer && oppTrainer) {
    return (
      "TRAINER BATTLE! " +
      myTrainer.toUpperCase() +
      " VS " +
      oppTrainer.toUpperCase()
    );
  }

  return (
    "ONLINE BATTLE! " + fighterLabel(playerPokemon) + " VS " + fighterLabel(enemyPokemon)
  );
}

function onlineRenderLoop(time) {
  if (!gameRunning || !onlineBattleActive) {
    return;
  }

  let dt = (time - lastTime) / 16.6667;
  dt = clamp(dt, 0.5, 1.7);
  perfTick(time - lastTime);
  lastTime = time;

  /* Render fighters and projectiles at their interpolated position
     between two real, known server updates — see
     interpolateOnlinePosition for why this (not a chase-the-target
     filter) is what actually matches offline's smoothness. */
  interpolateOnlinePosition(player);
  interpolateOnlinePosition(enemy);

  for (let i = 0; i < projectiles.length; i++) {
    interpolateOnlinePosition(projectiles[i]);
  }

  /* Cosmetic-only systems keep running locally for smoothness
     (hit sparks, floating damage numbers, screen shake) — none of
     these affect who wins, so there's nothing to referee here. */
  updateParticles(dt);
  updateEffects(dt);
  updateFloatingTexts(dt);
  updateScreenShake(dt);

  /* The send-out/recall pop-in animation (see drawFighter's
     swapScale) is purely cosmetic too, so it's timed locally the
     same way rather than needing the server to track it. */
  if (player.swapTimer > 0) {
    player.swapTimer = Math.max(0, player.swapTimer - 16.6667 * dt);
  }

  if (enemy.swapTimer > 0) {
    enemy.swapTimer = Math.max(0, enemy.swapTimer - 16.6667 * dt);
  }

  draw();

  animationId = requestAnimationFrame(onlineRenderLoop);
}

/* How far in the past to render, in ms. The server only broadcasts
   a position ~30 times/sec (~33ms apart); rendering a bit behind
   the very latest arrival guarantees there are always two REAL
   samples on either side of the moment we're drawing, so motion
   between them is genuinely continuous and constant-speed — not an
   approximation. 70ms comfortably covers one tick's worth of normal
   network jitter without adding a delay a player would consciously
   register as lag. */
const ONLINE_RENDER_DELAY_MS = 70;

/* Push a new timestamped sample into an entity's position history,
   trimming old samples we'll never need again. Called for fighters
   in applyOnlineFighterSnapshot and for projectiles in
   applyOnlineProjectilesSnapshot. */
function pushOnlinePositionSample(entity, x, y) {
  if (!entity.posBuffer) {
    entity.posBuffer = [];
  }

  const now = performance.now();

  entity.posBuffer.push({ t: now, x: x, y: y });

  /* Half a second of history is far more than we ever need to
     interpolate — keep the buffer small. */
  while (
    entity.posBuffer.length > 2 &&
    now - entity.posBuffer[0].t > 500
  ) {
    entity.posBuffer.shift();
  }

  if (entity.posBuffer.length === 1) {
    /* First sample ever for this entity — nothing to interpolate
       between yet, so appear at the real position immediately
       instead of waiting out the render delay. */
    entity.x = x;
    entity.y = y;
  }
}

/* Finds the two real samples bracketing "now minus the render
   delay" and linearly blends between them. This is the standard
   entity-interpolation technique used by most real-time multiplayer
   games — it trades a small, constant, barely-perceptible delay for
   motion that's genuinely smooth (constant velocity between two
   known truths) rather than the wobble you get from continuously
   chasing a moving target. */
function interpolateOnlinePosition(entity) {
  const buf = entity.posBuffer;

  if (!buf || !buf.length) {
    return;
  }

  const renderTime = performance.now() - ONLINE_RENDER_DELAY_MS;

  if (renderTime <= buf[0].t) {
    entity.x = buf[0].x;
    entity.y = buf[0].y;
    return;
  }

  const last = buf[buf.length - 1];

  if (renderTime >= last.t) {
    /* No newer data yet (a hiccup, or we've caught up to the very
       latest sample) — hold at the last known real position rather
       than guessing where it might be next. */
    entity.x = last.x;
    entity.y = last.y;
    return;
  }

  for (let i = 0; i < buf.length - 1; i++) {
    const a = buf[i];
    const b = buf[i + 1];

    if (a.t <= renderTime && renderTime <= b.t) {
      const span = b.t - a.t || 1;
      const t = clamp((renderTime - a.t) / span, 0, 1);

      entity.x = a.x + (b.x - a.x) * t;
      entity.y = a.y + (b.y - a.y) * t;
      return;
    }
  }
}

function applyOnlineSnapshot(snapshot) {
  if (!onlineBattleActive || !snapshot || battleEnded) {
    return;
  }

  const otherSide = onlineMySide === "a" ? "b" : "a";

  applyOnlineFighterSnapshot(
    player,
    playerTeam,
    snapshot.fighters[onlineMySide],
    true,
  );

  applyOnlineFighterSnapshot(
    enemy,
    enemyTeam,
    snapshot.fighters[otherSide],
    false,
  );

  applyOnlineProjectilesSnapshot(snapshot.projectiles);

  /* Hit events from the server: the same damage numbers and
     effectiveness callouts a CPU battle shows. */
  (snapshot.events || []).forEach(function (ev) {
    const targetIsMe = ev.target === onlineMySide;
    const victim = targetIsMe ? player : enemy;

    if (ev.eff === 0) {
      showText(victim.x, victim.y - 205, "NO EFFECT...", "#9aa7b8");
      return;
    }

    showText(victim.x, victim.y - 180, "-" + ev.damage, "#ffffff");

    if (ev.eff > 1) {
      showText(victim.x, victim.y - 205, "SUPER EFFECTIVE!", "#ffd43b");
    } else if (ev.eff < 1) {
      showText(victim.x, victim.y - 205, "NOT VERY EFFECTIVE...", "#9aa7b8");
    }

    if (ev.blocked) {
      showText(victim.x, victim.y - 215, "BLOCK!", "#5de4ff");
    }
  });

  updateHealthBars();
}

/* The match server's world x-axis is tied to a fixed side letter
   ("a" always spawns on the left of the arena, "b" always on the
   right) — the same for both connected players. The HUD cards are
   always personalized ("YOU" in the top-left card, no matter which
   side you actually are), so side "b" players used to see their
   own name in the top-left card while their actual sprite — and
   its floating name tag — sat on the right of the screen, with the
   opponent's sprite on the left instead. Mirroring the x-axis (and
   facing) for side "b" makes the arena match the HUD for every
   viewer: your own Pokémon renders on the left and the opponent on
   the right, same as a local battle, regardless of which side the
   server assigned you. */
function mirrorOnlineX(x) {
  return onlineMySide === "b" ? GAME.width - x : x;
}

function mirrorOnlineFacing(facing) {
  return onlineMySide === "b" ? -facing : facing;
}

/* Like fighters, projectiles were being wiped and fully rebuilt from
   the server's list every single snapshot (~30/sec), so they
   teleported between positions with zero gliding at all — the
   fighter smoothing fix didn't touch this. Instead, match each
   incoming server projectile to an existing client-side one (by
   side + type + closest position, since the server doesn't send
   stable per-projectile ids) and glide toward the new position the
   same way fighters do, rather than replacing it outright. */
function applyOnlineProjectilesSnapshot(list) {
  const incoming = list || [];
  const matchedExisting = new Set();
  const next = [];

  incoming.forEach(function (p) {
    const mx = mirrorOnlineX(p.x);

    let best = null;
    let bestDist = Infinity;

    for (let i = 0; i < projectiles.length; i++) {
      const existing = projectiles[i];

      if (
        matchedExisting.has(existing) ||
        existing.side !== p.side ||
        existing.move.type !== p.type
      ) {
        continue;
      }

      /* Compare against its last known real position (not the
         currently-rendered/interpolated one, which lags slightly
         behind by design) so matching stays accurate. */
      const lastSample =
        existing.posBuffer && existing.posBuffer[existing.posBuffer.length - 1];

      const refX = lastSample ? lastSample.x : existing.x;
      const refY = lastSample ? lastSample.y : existing.y;

      const dist = Math.hypot(refX - mx, refY - p.y);

      if (dist < bestDist) {
        best = existing;
        bestDist = dist;
      }
    }

    const radius = p.type === "dragon" ? 17 : 13;

    if (best) {
      matchedExisting.add(best);

      best.move.color = p.color;

      pushOnlinePositionSample(best, mx, p.y);

      next.push(best);
    } else {
      /* Newly spawned projectile — appear instantly at its actual
         position rather than gliding in from nowhere. */
      const fresh = {
        x: mx,
        y: p.y,
        vx: 0,
        vy: 0,
        side: p.side,
        move: { color: p.color, type: p.type },
        radius: radius,
      };

      pushOnlinePositionSample(fresh, mx, p.y);

      next.push(fresh);
    }
  });

  projectiles.length = 0;

  next.forEach(function (p) {
    projectiles.push(p);
  });
}

function applyOnlineFighterSnapshot(fighter, team, data, isPlayerSide) {
  if (!data) {
    return;
  }

  const prevTeamIndex = isPlayerSide ? playerTeamIndex : enemyTeamIndex;
  const wasAttacking = fighter.attacking;

  /* The server only ticks ~30 times/sec and broadcasts a snapshot
     each time, but the browser renders up to 60fps. Feed each real
     position into a short history buffer and let
     interpolateOnlinePosition (called every render frame from
     onlineRenderLoop) blend between two known points — see that
     function for why this reads as smooth instead of the wobble a
     simple chase-the-target filter produces. */
  pushOnlinePositionSample(fighter, mirrorOnlineX(data.x), data.y);

  fighter.facing = mirrorOnlineFacing(data.facing);
  fighter.hp = data.hp;
  fighter.jumping = data.jumping;
  fighter.attacking = data.attacking;
  fighter.blocking = data.blocking;
  fighter.dodging = data.dodging;
  fighter.invulnerable = data.invulnerable;
  fighter.combo = data.combo;

  if (data.hitFlash && !fighter.hitFlash) {
    fighter.hitFlash = 8;

    const attackerMove = isPlayerSide ? enemyMove : playerMove;

    screenShake = fighter.blocking ? 3 : 7;

    createImpactEffect(
      fighter.x - fighter.facing * 10,
      fighter.y - 115,
      attackerMove,
    );

    createBurst(
      fighter.x,
      fighter.y - 115,
      fighter.blocking ? "#62e4ff" : attackerMove.color,
      fighter.blocking ? 8 : 14,
    );
  }

  if (!data.attacking && wasAttacking) {
    fighter.attackTimer = 0;
    fighter.attackHit = false;
  }

  (data.fainted || []).forEach(function (isFainted, i) {
    if (team[i]) {
      team[i].fainted = !!isFainted;
    }
  });

  if (data.teamIndex !== prevTeamIndex && team[data.teamIndex]) {
    fighter.swapTimer = SEND_OUT_MS;
    fighter.swapTimerMax = SEND_OUT_MS;

    spawnPokeballEffect(
      fighter.x,
      fighter.y,
      ballIdFor(isPlayerSide, team[data.teamIndex]),
    );

    if (isPlayerSide) {
      playerTeamIndex = data.teamIndex;
      playerPokemon = team[data.teamIndex];
      playerMove = getMove(playerPokemon);

      loadPokemonImage(playerPokemon).then(function (image) {
        playerImage = image;
      });
    } else {
      enemyTeamIndex = data.teamIndex;
      enemyPokemon = team[data.teamIndex];
      enemyMove = getMove(enemyPokemon);

      loadPokemonImage(enemyPokemon).then(function (image) {
        enemyImage = image;
      });
    }

    updatePokemonLabels();
    updateTeamPips();
  }
}

function finishOnlineBattle(iWon) {
  if (battleEnded) {
    return;
  }

  battleEnded = true;
  gameRunning = false;
  onlineBattleActive = false;

  if (animationId) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }

  const bannerText = iWon ? "YOU WIN THE MATCH!" : "YOU LOSE";

  createBurst(GAME.width / 2, 210, iWon ? "#ffd43b" : "#ff5c5c", 20);
  showText(GAME.width / 2, 170, bannerText, iWon ? "#ffd43b" : "#ff5c5c");
  updateTranscript((iWon ? "🏆 " : "💀 ") + bannerText);

  draw();

  setTimeout(function () {
    stopOnlineBattleEngine();
  }, 1800);
}

function stopOnlineBattleEngine() {
  onlineBattleActive = false;
  onlineMySide = null;
  gameRunning = false;

  if (animationId) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }

  exitBattleLandscape();

  if (typeof window.showHomeScreen === "function") {
    window.showHomeScreen();
  } else {
    const battlefield = document.getElementById("battlefield-page");
    const home = document.getElementById("home-page");

    if (battlefield) {
      battlefield.classList.add("hidden");
    }

    if (home) {
      home.classList.remove("hidden");
    }
  }

  /* Refresh the home matchup (names, art, types, power) from the
     online match that just ended — see window.onOnlineBattleEnded
     in app.js. */
  if (typeof window.onOnlineBattleEnded === "function") {
    window.onOnlineBattleEnded();
  }
}

window.PokemonOnlineBattle = {
  start: startOnlineBattleEngine,
  applySnapshot: applyOnlineSnapshot,
  finish: finishOnlineBattle,
  stop: stopOnlineBattleEngine,
};

/* ============================================================
   STARTUP
============================================================ */

/* ============================================================
   ARENA BACKDROPS — pre-rendered in the same low-poly style as the
   Story Adventure battle stages (pine forest, lake, night stadium).
   They are plain pictures, so drawing one costs almost nothing.
     meadow  = Computer / local 2-player
     dusk    = Online (lake with sandbar)
     stadium = League (night arena)
============================================================ */
(function () {
  const A = (window.Arena3D = { ready: true, failed: false, loading: false, active: false, theme: "" });
  const SRC = {
    meadow: "data:image/jpeg;base64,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OwUUUYouFgopcUYouOwlFLijFFwsJRRiii4rBRRRQAUhFLRTFYbRTqTFArCUmKXFFArDaKdSYp3JsNxSU6jFArDaQinYpKZLQ2inUmKZLQ0ikp1IRQS0NxSU6jFO5LQwimEVIRSEU7k2IiKYRUpFNIqkwsREUwipiKYRVJisREUwipiKYRVpisREUwipSKaRVJhYiIphFSkU0iqTFYiIphFTFaYVqkxWIiKaVqUimkVSYWISKaRUxFNIqkxWIStIRUpFMIqkwsREU0ipSKaRVXFYiIppFTEU0iquFiIimkVKRSFadxWISKQipStIRVXCxDik21LikK07isRFabtqbFIRTuFiHFJipsU3FO4WI9tN21LikxTuKxHikxUhFJincLEeKTFSYpMU7hYjxRipMUmKdwsR4pMVJijFFwsR4pMVJto207hYixRipNtG2i4WIsUYqTbRtp3CxFijFSbaNpouFiLFG32qXaaTbRcViPbSbalx7UbadwsRYoxUuPajHtRcLEOPajbU22k2ii4WItvtRj2qXbRtouFiLHtRj2qXbSYouFiPbSbTUu2jHtRcLEWKMVLtpMUXHYj20bakxRii4WI9tG2pMUYouFiPbRtqTFGKLhYi20bal20baLhYi20bakx7UY9qVwsR7aNtSY9qMe1FwsR7atwajd22AkzbR/C3I/WoNtG2lJRlo0VFuLuma8XiKdceZFG/0JBqX/hJP+nX/wAif/WrD20baxeGov7JssTVX2jYfxHMc7IYx6ZJNZ9xqV3cgq8x2n+FeBVfbRtqo0acdkTKtUluxm2jbT9tGPatbmVhmKMU/HtRj2ouFhmKMU/HtRilcdhmKMVJto20XCxHijFSbTRtouFiPFGKl20baLhYj20Y9qk20baLhYSGWSCRZImZHXoVOK6rTPFKtiO+G1u0qjg/UVy22l21jVowqq0kbUq06TvFno8F9b3OPKnjfPZWBP5VYrzDbXU+GRcMkk0k0rRj5UVmJGe5xXm18GqceZSPSoYt1JcridQF9acOKgEzY7UolYnoK4Gmd6aRPmjNR7jRuNKw7kmaTd71HRRYLj9w9aQvgdKbSN0osK4eYfalEvqKjop2FcmDqe9LkeoqCiiw7mhRinUVJw2ExRilooCwYooooCwUUYpcUDsJRS4oxQFhKKXFGKAsJRRiigLBikxS0UCsJikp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7P7/APgHk0mkahECZLC6QDruhYY/Sq7280a7nidV9WUivZRe3Ixi4l4/2zThf3Abd5mT7qDT9rDzFyw7s8Uor2h7gS/623tpfQvCpx+lQPb6fL/rdJsHPdjDyfxp+0p9/wAA5Id/wPHqK9ZbRdDkJ3aREAeux2FV38K+HpAf9CuIj22Tk/zp80P5vzD2a6SX4/5Hl1Fekv4J0KTG2a/iPfG0j9eagf4f6axby9WlQdvMhz/Lr+lV7r2kg9k+jX3nntFdy/w4Jx5Os2rZ/voyf41Xf4cank+TdWMoHpNg/wAqfK3sHsZ9jjqK6aX4f6/GMrZCQf8ATORT/WqUvhPW4CQ+mXAI9Fz/ACo5JdhOlNdGY1FW5dLvof8AW2VynOPmiYf0qs6NGxV1KsOoIwaTTW5DTW42iiikIKKKKACiiigDr4fhrrsoJaOCMeryf4Vdj+GU4/4+NVs4vYfMf6V1DOz/AHmJ+pptR7ePSP4nRemvs/iYkfw70pD+/wBXkbjjy4+9WY/BnhyHbva9nx/tAZ+taVFS8Q+iQe0XSKK8eg+HYBhdJMnr5kzGraRaZBzDo9ijevl54plFT9Yqdw9rLp+SLY1B4xiKG3iHQBIgMUHU7s4/fEAdlAH8qqUVLrVHvJidWb6krXU7/emkP1Y1ESSSSck0UVDbe5Dbe4UUUUgCiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigABIIIOCKlW6nT7s0g+jGoqKabWwJtbFsandjP74kHswB/nQdQeQYlht5R0IeIHNVKKtVqi2ky1Vmuo94tMn5m0exdvXy8cVUk0Hw7OMNpJj9PLmYVYoqvrFTuP2suv5IzZfBnhybdsa9gz/tA4+lVpPh3pTn9xq8i8c+ZH3rboqliH1SDnXWKOZk+GU5/wCPfVbOX2Pyn+tUpvhrrsQBWOCQeqSf412dOV2T7rEfQ1X1iPWP4hem94/iNooorlMwooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiunfQ7Rs4Dpn+63T86gfw/Ec7JnH1ANdTwlRHQ8LURz9FbL+HpBnbOp+q4qB9Cu16eW3HZv8AGs3h6i+yQ6FRdDNoq42lXidYG/Ag/wAqga2mT70Mi/VSKzcJLdEOEluiKiiipJCiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKlW2mf7sMjfRSanXSrx+kDfiQP51ShJ7IpQk9kU6K0k0K7br5a8d2/wqdPD0hxunUfRc1osPUf2S1QqPoY1FdAnh+IY3zOfoAKnTQ7RcZDvj+83X8q0WEqMtYWowE92uPnicd8oQf504Xs4xuhRvUq/wDiKaTSVzLF1l9oSr1F1JRqHTfbyjntg/1p/wDaMA+95i/WM/4VXorVY+qt7FrFTRZF/aliPPQEf3jj+dSrPE+NsqNnphgc1RIBGCMio2t4m6xIf+AitFmMusSli5dUajIr43KGx6jNQtYWrDBt4vwUCs4WkI+6hX/dYilEDKAFnnGOnzmq+vwfxRH9ai94lttJs2OTAPwJH9ahbQrUjA8we4amj7Qv3bqT/gQB/pThLdr/AMtkbHZo+v5Gn9Zw73j+Ae2oveP4EbeH4c/LLIB74NQt4eOPluAT7pj+tXBdXYHKwMfxH+NOF9MDhrdceqyf/Wp8+El/TC+Hf9MzG8P3GflkiI9yR/SoW0W8UcIrewYVtjUCFy1tKD7FT/Wnf2jECAUlGe+wn+VHJhpbS/EPZ0Hsznm0u8U4MDfgQaha0nQZaCUD3Q11H9pW2SDIQR/eRh/MUq6havnFxHx6tin9WpP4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",
    dusk: "data:image/jpeg;base64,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RRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFAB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",
    stadium: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAQDAwQDAwQEBAQFBQQFBwsHBwYGBw4KCggLEA4RERAOEA8SFBoWEhMYEw8QFh8XGBsbHR0dERYgIh8cIhocHRz/2wBDAQUFBQcGBw0HBw0cEhASHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBwcHBz/wAARCAKKBLADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD43ooor2znCiiigAooooAKKKKACiiigAooooAKKKKACiiigDPvv9aP93+tZsvWtK+/1o/3f61myda4avxM1jsXtII3TDucf1rUrJ0n/Wy/QVrV00PgREtwooorUkKKKKACiiigAooooAKKKKACiiigAooooAKUAkgAZJ7Ulbmm6f5I82UfvD0B/h/+vTSE2P06wFsm+Qfvj/46Kv0UVRIUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABWVrF1tQQKeW5b6VpySLEjOxwqjJrl5pWnleRurHNJjRHRRRUlBRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFAGzo91uQwMeV5X6Vq1ysMrQSpIvVTmuojkWVFdTlWGRVIljqKKKYgooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKoajYC5TfGP3w/8AHhV+igDkiCCQRgjsaStzUtP84ebEP3g6gfxf/XrDqWikwooopDCiiigAooooAKKKKACiiigAooooAKKKKACqN+RuiHcZq9Wff/61PpWdb4Bx3K5qTT/+Pp/90/zFRmpNP/4+n/3T/MVyw+JFvY1KKKK7jMKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAz77/Wj/d/rWbJ3rSvv9aP93+tZslcNX4max2Lmk/62X6CtasjST+/kHquf1rXroofARLcKKKK2JCiiigAooooAKKKKACiiigAooooAKKK19M0/kTyrx1VT/OmA/TNP8vE0q/N/Cp7e9alFFUQFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUVHNKsETyN0UZoAzNZufuwKf9pv6VkU+WRpZGdzlmOTTKllIKKKKQwooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigArX0a5+9Ax/2l/rWRT4pGikV0OGU5FNCZ1dFRwyrPEki9GGakqiQooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACsvU9P8zM0S/N/Eo7+9alFAHI0Vr6np/JniXjqyj+dZFSWgooopAFFFFABRRRQAUUUUAFFFFABRRRQAVQv/wDWJ9Kv1n3x/fKPRc/rWVb4So7lc1Jp/wDx9P8A7p/mKjNSaf8A8fTf7h/mK56fxIp7GpRRRXaZhRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFAGfff60f7v9azpK0b7/Wj/d/rWdJXDV+JmsSxpP8Ax8v/ALh/mK2axtJ/4+X/ANw/zFbNdGH+AiW4UUUVsSFFFFABRRRQAUUUUAFFFFABRRWjp2nmdhLIP3Q6A/xf/WpgP0zTzIRNKvyfwqe/vW1RRVJEMKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKxtYutzCBei8t9fStS4mW3heRuw4Hqa5h3MjszHLMcmkxobRRRUlBRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAauj3W1jA3RuV+vpWzXJo5jdWU4ZTkV09vMtxCki9xyPQ1SJZLRRRTEFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAVi6np5jJmiX5P4lHb3raooYI5GitHUdPMDGWMfuj1A/h/8ArVnVJYUUUUgCiiigAooooAKKKKACiiigArOvv+Phf90fzNaNZ99/r1/3f6msq3wlR3K7VJp3/H03+4f5io2qTTv+Ppv9w/zFc9P4kU9jUooortMwooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigDPvv9aP8Ad/rWdJWjff60f7v9azpK4avxM1jsT6WcXZHqpFbVYmmf8fY/3TW3W+H+AiW4UUUVuSFFFFABRRRQAUUUUAFFFXLGxa7fJyIh1Pr7CgB2n2BuWDuMRA/99e1b4AAAAwB2oVQihVACjgAUtWlYhu4UUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUVDdzi2geTuOAPU0AZWsXO+UQqflTk/WsylJLEknJPJNJUlhRRRSAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigArT0e52SmFj8r8j61mUoJUgg4I5BpgzraKhtJxcwJJ3PBHoamqiAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigBCAQQRkHsawNQsDbMXQZiJ/wC+faugpGUOpVgCp4INDVwTOSoq5fWLWj5GTEeh9PY1TqCwooooAKKKKACiiigAooooAKzbw5uMegArSrNvP+Pk/QVlW+EqO5C1Sad/x9N/uH+YqM96k07/AI+m/wBw/wAxXPD4kU9jUooortMwooooAKKKKACiiigAooooAKKKKACiiigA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oooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAq1p9z9muVJPyN8rVVooA66iqOlXPnW+wn54+Pw7VeqyAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKAKd9YrdpkYEo6H19jXPujRuUcEMOCDXWVR1DTxdLvTAlH/j1JoaZz9FKylWKkYIOCDSVJQVlTHNxJ9a1ayH/ANdJ/vn+dYV9kVEa1Sad/wAfT/7p/mKjNSad/wAfT/7p/mKwh8aKexq0UUV3GYUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQBQvv9YP92s6XrWjff6wf7tZ0nWuGr8TNY7Dbf8A4+Yf98fzroq5yAhZ4iegYH9a6OtcNsyZgAScDk1vadpwtwJJBmU9B/dpmnacIgJpRl+qr6f/AF60660jJsKKKKYgooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKAAnAyelcze3Jurhn/hHCj2rV1a68qHyl+9J19hWFSY0FFFFSUFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQBYsrk2twr/wnhh7V0wORkdK5Gt3SbrzYfKb70fT3FUmSzRooopiCiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAz9R04XAMkYxKOo/vVgkEHB4NddWZqOnCUGaIYfqy+v/wBek0NMxKyX/wBdJ/vH+da1ZDENK5HQsTXNX2RpEaak07/j6f8A3D/MVGak03/j6b/cP8xWEPjRT2NWiiiu4zCiiigAooooAKKKKACiiigAooooAKKKKACiiigAorR19g+u6oykFTdSkEHgjeazqbVnYSd1cKtWWm3upO6WVncXLIMsII2cge+BVWvpX9jnUrLTfEviZ728t7ZXs4wpnkVATv7ZNcOY4uWEw068Y8zj0+Z0Yekq1VU27XPnC6tJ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oooAKKKKACiiigAooooAoX3+sH+7TrHT/OPnSj92Dwv97/61XksPtMwkk/1QHT+9V1wBwBgDtXFUXvMtPQhB2Mpx0NdNXMNXT1thupEwooorqICiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAa7iNGZjhVGTXL3ExuJnkb+I/kK1dYutqiBTy3LfSsakykFFFFSMKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKAJLeY28ySL/CfzFdQjiRFZTlWGRXJ1s6PdblMDHleV+lUhM1aKKKZIUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABWMp3knHXnFbNY0fQVz4joVEw9T0/wAnM0Q/dk8qP4f/AK1UdN/4+m/3D/MV1TAEEEZB6g1ifYPs120kf+qKnj+7yK54L30aX0JqKKK7SAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACrun2Jun3PkRL19/am2FkbuTnIjXqf6V0KIsaBEACjgAU0hNlG8UI6qoAULgAVnydTWjff6wf7tZ8lcdX4mVHYrtXT1zDV0qEsik9SM1phuopjqKKK6iAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKZLIsMbO33VGTT6yNZufuwKf8Aab+lDAzJpWnleRurHNR0UVBYUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABUkMrQSpIvVTmo6KAOrikWaNXX7rDIp9ZGjXP3oGP+0v8AWterRDCiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKxkrXclUYjqBWQvSufEdCogafp6h7h1YAqUIIP1FMbpUmm/8fTf7h/mKxp/GinsU9QsTavuTJibp7e1Uq6x0WRCjgFTwQa56/sjaScZMbdD/SuxolMqUUUUhhRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABVmytGu5doyEH3m9KbaWrXUoReB/E3oK6OGFLeMIgwo/WmkJsWKJIUCIMKO1PooqiShff6wf7tZ8laF9/rB/u1nyVw1fiZpHYrtXSRf6tPoK5xq6OL/AFafQVpht2KY+iiiuogKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKAI5pVgieRuijNcvJI0rs7HLMcmtLWLnc4gU8Ly31rLqWUgooopDCiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKAHRyNE6upwynIrqIZVniSRejDNcrWpo9ztcwMeG5X600Jm1RRRVEhRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQA2T/Vt9DWQvStd/uN9DWQvSuavuiog3SpNN/4+m/3D/MVG3SpNN/4+m/3D/MVlT+NFPY1aZLEkyFHGVPan0V3GZzV7aNaS7Tkofut61WrqpoUuIyjjKn9K5y7tWtZSjcj+FvUVLRSZBRRRSGFFFFABRRRQAUUUUAFFFFABRRRQAV2vww+H/wDwsjX7nSv7R+weTatc+b5Pm5w6LtxuX+/nOe1cVXX/AA68fXPw61u41S1s4rqSa2a2KSsVABZWzx/ufrWtHk517TbqZV/aezfsvi6G58VPhFJ8M7fTJxqv9oxXryIzfZ/J8sqFIH32znJ+m33rzSvRviR8Xb34kWNja3Wm29otpIZA0TsxYkYxzXnNViPZ+0fstiMN7X2a9t8X9dgooorA6D6f/wCGP/8Ail/7b/4TP/ly+2eT/Zn/AEz37d3nfhnH4V8wV9F/8Nc61/wjn9i/8I5p/lfZPsnmec+cbNmcetfOlePlCzFe0+vu+vu7ba9vludmLeH936v89/1CiiivYOM9x/Z2/Z2/4X5/wkn/ABUn9i/2L9m/5cftPneb5v8A00TbjyvfO7tjnI+O3wQf4K+NrDw0mtf2x9q09L83P2T7PsDSSJt273zjys5z3xjjm78Afj9q3wPk15NL0W01Nta+z7/tMjJ5XleZjG3180/kKs/GP4sXnxj8T2mvX2nW9hPb2SWQjt3LKyq8j5yeesh/KskqntNfhG2reZ5xb26W0YRBx3Pc1LRRXQZljT7X7df2trv2efKse7GduSBnH416545+A3/CF+Fr/XP+Eg+1/ZPL/cfY/L3bpFT73mHGN2enavIrG6Nje210qhmgkWQKehIOcfpXqHjL46ah4y8N3uiT6Ta28V1szLHIxZdrq/Q/7uKznz3XLselg3g1Rq/WF79vd33s+2m9tzxm+/1g/wB2s+WtC+/1g/3aoSVy1fiZwxK571798LvgknxD8KxauviEWjLIYHh+yebtICn728dQwPTvXgJ717b8MvjLffDvw42l22mW11HNN9pLyuykEoi44/3P1rfA8nO+fY5saqzp/uPi+X6nJeLvD/8AwiviXUtG+0fafsUpj87Zs38dduTjr61i1r+KNek8UeINQ1iaFIZL2TzGjQkhTjoM1kV0ytd2Kp83KubfqFdZ8NPBX/CxPG2l+Gvt32H7d5v+k+V5uzZE8n3dy5zsx1HWuTrpvh74zn+Hvi/TvEdtax3U9j5m2GViFbfGyHJHPR8/hXPifa+xn7H47O3rbTfTc1p8vMubbqehfGT9n6X4S6FYasNd/tSC6ufsrD7IIPLYozD/AJaMTkK3btXi9ewfFb9oDUvit4dttGvNHtLKKC7W7EkMjMSVR1xg9vnP5V4/XLlaxaw6WN+O77bdNtDSv7Pn/dbBRRRXoGJ9TfDz9jf/AIT3wToviT/hNfsX9pwCf7N/ZfmeXkkY3ecM9PQV8s19I+BP2wdb8CeENI8OW/hvTrmDTYRCs0kzhnAJOSB9a+bqype0u+fboVK2lgooorUk7L4a+A/+Fh67caX/AGh9h8m1a583yfNzh0Xbjcv9/Oc9qsfE34c/8K5vrC1/tP7f9riaTd5HlbcHGMbmzVH4feOrj4fazPqdtaRXUk1u1uUlYgAFlbPH+5+tT/ET4iXPxDvbK5ubKG1a1jMYWJiwbJznms/f5/I9JPB/Ummv3t/Pa/3bHGUUUVoeaFe0a98Af7E8F3HiP/hIfO8m1W5+z/YtucgHbu8w+vXFeL163rXx51HWvCU/h2TSLWOGa2W2MyyMWAAAzj8K1p8lnz/I5cQq/NH2O19dtjySiiisjqCvW/gt8FI/jBFrRGvNpcultDuU2XnCQSb8EHzFwR5Z4x6V5JXpvwi+M198Iv7Z+xaZbX39qeTv892XZ5e/GMevmH8q4sxWJeGl9Tdqmltu6vvptc1ocnOvabHPfEvwV/wrvxtqnhr7d9u+w+V/pPleVv3xJJ93c2Mb8dT0rk66b4heM5/iF4v1HxHc2sdrPfeXuhiYlV2RqgwTz0TP41zNb4b2vsYe2+Oyv621203IqcvM+XboFbPhDQP+Er8WaDoP2j7N/a1/BZefs3+V5sipu25Gcbs4yM46isatbwtr0nhbxPouuwwpNLpV7DepE5wrtG4cKSOx24rZ3toSj3X4zfsrN8I/Bb+JF8VjVAlxHA1udP8AI4fPzBvNboQOMfjXzfcTrbwtI3boPU19AfFj9qPV/ix4Ql8OXmgWNlBJNHMZoZXZgUOcYNfNOsXPmSiFT8qcn61lS51H95uU7X0M53MjszHLMcmm0UVQz2D4d/Av/hPvDUes/wBvfYt8rx+T9j8zG09d28fyryjULT7Bf3Vrv3+RK8W7GN20kZx+Fel+A/jfqHgPw+mj2+lWtzGkjyeZJIwOWPTivM766N9e3N0yhWnkaQqOgLEnH61nDn5nzbdD08Y8E8PS+rr37e9vvp30+4r0UUVoeYdH4C8Kf8Jv4s0/Qftf2P7Z5n7/AMvzNm2Nn+7kZztx1710nxW+FP8AwrH+yP8Aib/2h/aHm/8ALt5Xl7Nn+22c7/bpXL+CvFM3grxNY67Bbx3EtpvxFISFbcjJyR/vZrf+JfxTvPiX/Zf2vT4LT+z/ADdvlOW3b9mc59Ng/OumPsfYS5vjvpv5fLucs1X+sR5fgtrtvr8+xwNFFFcx1BXvum/s0f2h8KH8d/8ACUbNulzal9h+wZz5aM2zzPN77cZ29+leBV7bp/7SOqaf8Mn8DLodk1o2nS6d9qMrb9rqylsdMjdXmZmsa4w+pPXmXNtt13/TU6sK6N5e27ab7/I8Sooor0zlCvVfgB8GP+F5+Mb7w7/bf9j/AGXT3v8A7R9l+0btskabNu9Mf63Oc9unNeVV6V8EPjHffBHxXeeINP0y21Ga6sXsTFcOyqqtJG+7I75jA/Gpnzcr5dxrfUZ8cPhT/wAKa8eTeFv7X/tXy7eKf7V9m8jO8E42b26Y65rziu++MXxSvPjD40l8T32nwWE8kEcBggcsoCDAOTz3rgaIX5Vzbg99AoooqhHtHjv4A/8ACE+FNQ13/hIftf2Ty/3H2Ly926RU+95hxjdnp2rxevW/Gnx51Hxp4avtDn0i1t4rvZmWORiy7XV+h/3cV5JWdLnt7+56eavBOsvqKtG2u+9338rBRRRWh5h6h8LPg9/wsuw1C7/tn+z/ALJKsW37L5u7IznO9cVwPiHSv7B1/VdK87zvsF1Lbebt279jld2MnGcZxk12nw3+Lt78N7G+tbXTbe7W7kEhaV2UqQMY4ridd1V9d1vUtUkjWOS/uZLlkU5Cl2LED6Zroqey9lHl+LqctNVvbS5/h6bGfRRRXOdRr+FdD/4SbxRomief9n/tO9gs/O2b/L8yQJu25Gcbs4yM+ten/Gr4B/8ACn9L0u9/4SH+1Pt87Q7PsfkbMLnOfMbP6V5b4a1qTw14j0jWoolml0y7hu0jc4DmNw4BPocV6N8XfjvqPxc07TbK90i1sVsZmmVoJGYsSuMHNeZiVjfrlJ0X+615tvl5/cdVN0fYy5/i6bnktFFFemcoV9VfB79jH/hbHw50Xxh/wm39mf2n53+if2V53l+XM8X3/OXOfLz0GM496+Va+lfhV+2Nrnwq8BaT4Rs/DWnXttpvm7biaZ1d/MleQ5A44LkfhWVXnt+73HG3U+aqKKK1EFdX8OvBX/CfeJY9G+3fYt8Ty+d5XmY2jpt3D+dcpXTeA/Gc/gPxAmsW9rHcyLG8flyMQMN34qZ35Xy7nRhPZe3h7f4L6+ny1L3xO8Af8K51630r+0ft/nWq3Pm+T5WMu67cbm/uZznvXF113xE8e3HxE1uDVLmzitZIbZbYJExYEBmbPP8Av/pXI0Q5uVc25WNdF15/Vvgvpvt89QoooqjlPYr74E/Yvh2vi7+39+6wjvvsn2PH31Vtu/zO27rjt0rx2vVbz446heeA18JNpVqtutlHZfaBI2/aihd2OmflryqujEeyuvZdtfU5cKq1pe276bbfIKKKK5zqPW/gj8Ef+Fyf27/xPf7K/sryP+XTz/N8zzP9tcY8v3zntiuR+J3gj/hXPjjVPDP277f9g8r/AEnyfK374kk+7ubGN+Op6V0fwf8AjVf/AAf/ALZ+xaXbX/8Aank7/Pdl2eXvxjHr5h/KuX+InjWf4ieMdS8S3VrFaz33l7oYmLKuyNYxgnnkJn8a8qisd/aFR1H+4t7u2+nz77nVN0Pq8eX47677a/LscvRRRXqnKXtF07+2NZ07TvN8r7ZcRweZt3bN7Bc4yM4z0r6O+OH7IX/CmvAc3in/AITL+1fLuIoPs39meRneSM7/ADm6Y6Yr5v0jUG0jVrDUEQO9nPHOqMcBirBsH8q98+MX7WutfGLwXL4YvvDun2EEk8c5ngmdmBQ5AweO9ZT5+Zcu3UatbU+d6cjmN1ZThlORTaK1EdTbzrcQrIvfqPQ16/8ADz4Inx54dXWDrgsg0rxiIWvm8LjnO9fyxXhWj3PlymFj8r8j617X4G+NV/4G0BNIt9LtrmNZGk8yR2B+btxRPmcfc3OzL/qqrf7Z8NvPf5HAa/pf9h67qml+b532G6ltvN27d+xyu7GTjOM4yazqv63qb63rOo6nJGscl9cSXDIpyFLsWIH51Qq1tqcdTl53ybdAro/AnhX/AITbxXp+hfa/sn2vzP3/AJfmbdsbP93Iznbjr3rnK3vBfiibwX4msdcgt0uJbTfiKQkK25GTqP8AezVRtzLm2MavNyPk3tp6nVfFP4VJ8M49LJ1htQk1AyYX7L5QQJtzzvbP3x29a83rvfiV8Ubv4k/2Z9qsILT7B5u3ynLbt+zOc+mwfnXBVVTl5nybGeG9r7Ne2+L+uwUUUVmbn0J4Z/Zf/wCEi+H1r4s/4SryPPsmu/sv9n7tu0E7d/mj064/Cvnuvc/D37TOreHvA1t4Ui0Kylt4LRrQTtK4YggjOOmea8Mry8uWOU6v1x6X93bbXt8tzet7K0fZ79Qooor1DA9Z+BHwT/4XXq2rWH9uf2R/Z8Cz+Z9k+0eZubGMb1x+tUvjl8I/+FMeLLPQf7Y/tb7TYJe+f9m8jbukkTbt3tn/AFec579OKd8F/jRf/BjU9Uv7DS7bUH1CFYWWd2UKA2cjFVPjJ8Wb34x+J7TXb7TrewltrJLIRQOWUqryPuye/wC8I/Csv3ntP7pWnL5nnlFFFakhXtniz9nz/hF/Dmo6x/wkX2j7FEZPJ+xbN/PTPmHH5V4nXr/ib4/al4m0C/0iXR7SGO8jMbSJIxKj1FZz57rlPSwLwap1PrS963u7769vlueQUUUVoeaFep/DD4MyfEfSLzUjq/8AZ8VvP9nUfZvN3kKGP8a4xuHbvXllemfDv4y33w70SfS7bTLa6jmuWuS8rspBKquOP9z9a0pcnN7+xz4r2vs/3Hxf13OW8d+Ff+EJ8V6hoX2v7X9k8v8Af+X5e7dGr/dycY3Y69q5yt7xp4om8aeJr7XJ7dLeW72ZijJKrtRU6n/dzWDUytzPl2NKXNyLn3tr6hXQ+BfC/wDwmvi7SNA+1/ZP7RmEPn+X5nl8E525GenqK56t3wZ4ml8GeKNL16CBLibT5hKsUhIVzgjBI+tYV+f2UvZfFZ29ehtC3MubY9U+MX7Okfwq8Gvrr+KhfO0y20dv9h8nczBjw3mN0Ck9O1fOq9K91+Lv7QGpfFbwvFo15o9pZRQXIuxJDIzElY3XGD2+c/lXhS9K8nBLGKivrzvO77bfLQ3rez5v3WwNUmm/8fTf7h/mKjapNN/4+m/3D/MV20/jRk9j6u+FH7I3/Cz/AABpHiv/AITH+zv7R87/AEX+zPO8vZM8f3/OXOdmeg64r5z1iw/srVr+w8zzfsk8kHmbdu7axGcds4r3n4Z/tZaz8M/BGl+FrTw7YXlvp/m7Z5ZnVn3yvIcgccFyPwrwTVb9tV1O9v3QI91M8xUdFLMTj9a6aftOaXPt0JdrKxUqK4t0uYyjjjse4qWitSS38Ovhw/j3xHdaO+ofYPItWuRN5Hm7gHRcY3L/AH85z2q58VPhX/wrP+yf+Jt/aH9oeb/y7+V5ezZ/ttnO/wBulX/A3jObwNq1xqMFnFdSy2zW4WVioUFlbPH+4PzrM+KHxLvviFJpqX2nQWbaf5u3ynLb9+z1/wBz9awaqe00+E9iEsB/Z8lJfv76b7XXy2uefUUUVoeUFe+f8M0/8SD+1f8AhKP+XX7T5X2D/Y3bc+Z+GcV4HXtv/DSGqf2J/Zf9iWfl/Zvs2/zWzjbtzXVhnQ9723y3/Q48WsR7v1f57fqeJUUUVynYFew/BP4Dy/GG11i6Otf2TBp7xRq32UT+czBiwx5ildoC+ud3tXj1etfCL476j8I9O1KystItb5b6ZZmaeRlKkLjAxXBmf1t4aSwX8TS23fXfTY6MN7L2i9t8P9djJ+M3wt/4VH4otNE/tb+0/tFkl5532fydu6SRNu3c2f8AV5znv0rzuu8+LPxPu/iz4jtdavLCCylt7RbQRwuWBCu75ye/7w/lXB1rgVXWHh9Z+O2u2/y0Ir+z9o/ZfD0CiiiuoyCiiigAooooAKKKKACnxRPM4RBlj2pERpHCICWPAArobGyW0j5wZW+8f6U0ribsPs7RLSIKOXP3m9asUUVRIUUUUAFFFFAFC+/1g/3aoSVfvv8AWD/dqhJXDV+JmiK7V0Nt/wAe0P8AuD+Vc81b1l/x6RfSrw3xMUyxRRRXWQFFFNmPlvHnv1/GmlcB1FFFIAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAhu5xbQPJ3HAHqa5gksSSck8k1f1a582fy1PyR8fU1n1LZSQUUUUhhRRRQAUUds/hRQAUUUUAFFFFABRRRQAUUUUAFFSwJvf2UZqFTnI7jiq5XbmAWiiipAKKKKACiiigAooooAKKKKACiiigAooooAKKKKAClC5DHsKSrIjxaNnq3NaU4c7ArUUinI+nFLUAFFFFIAooooAKKKKACiiigAooooAKKKKACiiigAop4jJjZ+wOKZTaaAKKKKQCglSCDgjkGuntJxcwJJ3PBHoa5etDSbnyp/LY/JJx9DTTE0b1FFFUSFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFOdChAPXGabTaadmAUUUUgCiiigAooooAKKKKACiiigCOf/AFMn+6f5VlL0rTuv+PeT6Vmr0Nc1fdFxEapNN/4+m/3D/MVG1Sab/wAfTf7h/mKyp/GhvY1aKKK7jMKKKKACq95aJdxFTw4+63pViigDlJYnhco4ww7UyujvrJbuPjAlX7p/pXPOjRuUcEMOCDUtWKTuNooopDCiirFpHucsei/zqoR5nZAV6KVxtdl9DSUmrOwBRRRSAKKKKACiiigAooooAKWaNvKVVBLt8wA/SnwxmWRUAzn0rfgsRAxeQDzCMD/ZHpW1OF05BcZptmsEIkIBlccn09qvVWtm2loz9RVmoIYUUUUAFFFFABRRRQBQvv8AWD/dqhJV++/1q/7tUJK4avxM0WxXat6z4s4m7AAVgtXSRxGPT4IyMMy5Na4SHNJ+gSHUVHC+9BnqODUldJmPiTe4HbvUN787SVdt0wpY96pSfMST3roUbQ9QQkL+ZGD36GpKp2zbJSh6H+dXK5wYUUUUAFFFFABRRRQAUUUUAFFFB4OPbNMAooopAFFFFABRRRQAUUUUAFV7y4+zQFhjceFz61YrD1C48+Z8HKRAge571UVd2GkZivvG7uetLUETYkZD35FT1mymFFFFIAoopyLvYL600ruwBMhW3Uj7xOaYpDAEdDVi8x8gHaqUJwWT+6cj6VrWjyuyDoTUUUViAUUUUAFFFFABRRSopdgo6k4ppXAuWybLd3PUg/lWeTtlHowx+NbDqFhZR0C4rHnX5SR1HIrsqwtBRBD6KRW3KGHelriAKKKKACiiigAooooAKKKKACiiigAooooAKKKKAHRp5jqo7mr8w/dMB0AqGyTlnPbgVNN/q3+ld1CFoN9xGZ0fHY06myjjI6jmlByAR0NctRWZTFooorMQUUUUAFFFHWgB2z90X7ZxTat3CBLYL6VTByK1qQ5LALRRRWQBRRRQAUUVPaR+ZMuei8mqjFyaSAnki8u029xgn61RrVuBmN/pWUetdWJgklboJBRRRXGMKASDkcGiigDprK5+1W6ufvDhvrViuf0u58i42sfkk4Pse1dBVohhRRRQAUUUUAFFPjTeT7DNMHNOztcAooopAFFFFABUkCb5BnoOTUdXLdNsZPdq1pR5pAQ3Yw6N68VDVm7GYwfQ1VU5FVXVpXAWiiisACiiigAooooAKKKKACiiigCK6/1En0rMXvWldEC3kz6VmjpXNX+JFx2EapNN/wCPpv8AcP8AMVG1Sab/AMfTf7h/mKyp/GhvY1aKKK7jMKKKKACiipYE3vnsOaqMeZ2QEVUtQsRdJuUASr0Pr7VecbXYehpKTVnZgckylGKsCGHBBpK39RsPtK+ZGB5o/wDHhWCQQSCMEdjUNFJiVpRJ5cQHc8mqdtHvkz2Xmr57V14aGjkDKF2u2XP94VDVy8XKA+hqkKzrxtK4xaKKK5wCiiigAooooAKKK29J0w71llHzH7qnt700m3ZCbsXdD0z7PGbiZf3rfdB/hFTyHcxPrWhJ8kRx6YFZ7V3yjyxUUSmUZCY5tw7HNXFYMAR0NVrhfmB9adavkFD25FcklZjZYoooqRBRRRQAUUUUAUL7/Wr/ALtUJKv33+tX/dqhJXDV+Jmi2JNNtftd4iEZRfmb6CuhuzmTHoKp+H4CsU0xH3yFH0H/AOv9KtTHLsfevTwtPko36smT1KMbeXOy9mq0q7mAHeqdwMOCK0LL94vmfh+NKMLzsJlh/kjOOwqg1XpziM+9UmrpqCRRmBWTI+tXY38xAw71WuF6Gi0fBKH6iuOWjKZbooopEhRRRQAUUUUAFFFFADkUu4UdTTbo7J8j7oO38KtWacs57cCqdyN4f3ya6FD93fuC3HUVHC++ME9RwakrnAKKKKACiiigAooooAq6hc/ZrZiD87fKv1rDI2W59cVNez/a7vA5jTgVFP8A6s1tSWjkUjLlJQq4/hNWgQQCOhqCVcqRRaPlCp6r/KsJqzKZYoooqRBVm1Tln9OBVatCJNkQHfvW9CN5X7CZWu+WH0rPkPlyq/Y8GtC55f8ACqVwuUPtV1le5SJqKigffGPUcGpa5RBRRRQAUUUUAFWrKPLl/wC7VWtO3j8uFR3PJrow0Oad+wmOm/1TfSsyQVpy/wCras9xXVVGipAcFkPbkVNVeX93Kr9u9WK8+SsxsKKKKkQUUUUAFFFFABRTpV8uQL7frTaqUXF2YBRRRUgFFFFABRRU1sm+Ueg5qox5mkgL0SeXEq02QfI30qU9Kjk+630r1LWVkIznFQxcbl/un9KsOKrN8kit2PBrhqx0KJaKKK5xBRRRQAVPapulz2XmoKv2ybIs92rahDmn6AwuOYW/z3rOHDEetacwzE30rMfjn05revG4IdRRRXEAUUUUAFaVlHsiLHq1Z8aeY6qO5rYA2qAOldmEhduQmMkGUYexrKcYNa7DIxWZIK3rK6BENFFFea1bQYUUUUgCuk0+5+02ykn51+VvrXN1b065+z3Iyfkf5TTQmdHRRRVEhRRTo03uF9aaV3ZAWoE2xg925qkOCR6VpGs+UbZW+tddWFoJLoCEooorjAKKKKAHRrvcCtDGABVa2Tq3rxVk120I2jfuJkM4zE1URwa0XGVYe1Z7jFKsrjQtFA5orjAKKKKACip7ZNzFj0FQdCR3BxVuDUVIAoooqACiiigCve/8ez/h/MVnjpWjef8AHs/4fzrOHSuWv8RcdhGqTTf+Ppv9w/zFRtUmm/8AH0/+4f5is6fxob2NWiiiu4zCiiigAq7AmyLnq1VYk3uB271fPSurDw+0JlG5G2XPYio6sXa5QH0NVgciorxtK4xazdS0/wA4ebEP3g6j+9WlUkKb5B6Dk1io8zsBzlvHsQAjk8mpj1rZ1DTjJmaIfN/Eo7+9Yx616MY8qsO9yOVd0bD2rOIwa1KzpU2sRWNaN0UhlFA5qe1j3ygnovNcUYuUuUD2n9ruSK6+P/im9tp4Li0u0tJIZoJVkV1FrEh5UnHzIwweeK8PooqIx5YpA9QrsfhTNHb/ABF8OyzSJHGtyCzuQABg9Sa46tPTdPMhWaUfIOVU9/8A61DXMrGlGr7GpGpa9mn9x9a/G24sL34fSmO8tpn+0xMsaSqxPJ5wDXzhaR4Bc9+BVVVLsFHUnFaYUIoUdBXTgqCh8jpzXMZZhX9tKNtLEU5+UD1qm1Wpjk/Sqziuqe55yKk4yM1XVjG4b0q5IMqapsK5ZrUtF8HIyKKgtn3IVPVf5VPWRJ75+yPf2mnfEjVJby6gtom0eVQ80gQE+dDxk9+D+VdT+2PqljqX/CFfYr22ufL+27/IlV9ufIxnB46H8q+WqK8ieUqWYxzDn1Sta3k1v8zpWIaoujYKKKK9c5ilffeT6VSSFriZIkGWY4FXb77yfSrmh23L3DD/AGV/rWEaXta3IXeyNKOJbeFY0HyoMVScVflPymqTivYmkkkjNFOdCwGOua04YhDEiDsOfrUEEe+TJHC81aPWopxt7w2yGfoBVVqszcmq7ClPcEV5hlfpUuhatJoGu6Zq0UaySWFzHcqjHAYowbB9jjFNcZBqm4rmnvdDaTVmfXfxx8R6Xr3wsS4sb2CUXMtvMkYkUvtPPIB4PNfKlVrR8qUPUcirNOrU9o+ZnLhsMsPDkTvqFFFFZHSfcf7LmuaXYfCi2hu9Ss7eYXk52SzqjYyOxNfIvxMljn+JHjGWJ1kik1i8ZXQ5DAzPgg9xXLUV5ODypYXFVcUpX9p0ttrc6KuIdSnGnbYKKKmtY98oz0XmvYjHmaSOcuInlQgdwOaznHWtOY4RqznFd1RWSSEilCfLlK9jVqqk64fIqyjb0DetcMlZlMdX2XoWs6anwu02FtQtBKNEjUoZl3A+QBjGetfGlFY1KfPY9HLsxeBcmo35lYKKKK0PNCvZ/wBnjV7XSdV103N1DbmW2RUMsgXPzc4zXjFc3fXP2u5JX7g+Va0pVPZzUrXsZV6Ptqbp3tc9Q+PV1bXvxFuZra4inT7NCu6JwwBx0yPrXl1x9wfWpQoUADtUM/QV11Jc15dy6NP2UFDsU3FVUbyZwex4NXHFU5171xVEbn6HftJeINJvvgt4mgtdUsZ53+zbY4rhGZsXMROADnoK/P8AqK3k8yIeo4NS14uT5WstoOjGXNd32t0S/Q6cZiniZqbVtLEkCb5AOw5NXzUFomFLetTmvpKEeWN+5xsqT/fNVXGQRVuXljVdhUzKRThbZLtPRuKt1TmUq2R9atRvvQN61xtWYM7P4UzR2/xF8OyzSJHGtyCzuQABg9Sa9i/aY1KyvtC0JbW7t52W5ckRSKxA2exr5sorKVO81O+x6VDMnRwdTB8t+d3vfbb/ACCiiitDzCSCPzJVXt3rVNVLGPhnPfgVbNelhocsL9xMjl/1Zqi4q9L9yqbinUBFKdcqa+gP2OtStNP+I+qS3t1BbR/2PKgeaQICfPgIGT3wD+VeCSDqKqxnZLjs3FeRmeEWLw86DduZWub0Kvspqpa9j6J/a+1C01L4laVLZ3UFzEujxKXhkDgHz5zjI78j86+f6KKxwOFWEw8KCd+VWuKvV9rUdS1rhRRRXUZH6SftCeJNFvP2TdRs7bV9PmvDYaYBBHco0hIuLckbQc8YP5V+cFum6QHsvNRVdtk2x57tTwlDldvmOTuVL3/WEjqMGmA5AI6Gp7ofP+FVYjjcn90/pW1de9cOh9Dfsw6haWP/AAlP2q6gg3/ZdvmyBd2POzjP1FeXfFaaO4+IviKWGRJI2uSVdCCCMDoRXHUVyKnabn3PRq5i6mCp4Pl+Bt373v8A5hRRRWh5p0PgGRIfHXhiSR1SNNTtWZmOAoEq5JNehfHHxaPE3jR7a3nWXTtLTyIijAqXODIwI98L/wAAFePIu5gPWtSNcJXoYSb5HHpcwlRTqqq90rCmo36H6VIaY3et2alJxVd9y4ZGKupyCDgg1bcVXcVyzVy0RxtvQHv3p1RR/LIy9jyKlrjas7CCvoX9i3ULPTPjhaXF9dQWsAsLkGSeQIuSowMnivnqionHmi4jTsfXv7eeqafrXjLwe2n31reRpYSh2t5lkCnzOhKk4r5XxgAVUtE6t+FWzXdg6Xs6aQpO7GOMo30rPcVosMqR7VRkFa1ECPo3RPHEOs/s+anaS3kUWpafaNp5jDhHdFACYXOSDGQpPchq+baYflceh4p9eaqSpt26nfjsfPFqmprWEbevmFFFAGTgdTTOA2dL1K6g0u90+N9tpeSxSyqOrGMOF/D94ePUD0p/aobdNiAelTV69KPLBIiyvcYaoSDk1fNVJR8xpVFoNbljwyyx+JtGZ2Cot5CSScADeK+1f2qNd0vUPhLcw2mpWVxMbyA+XDOrtjJ7A18LyCmV8zmWVLFYqjiXK3s3e1t9v8jto4p0qc6dr8wUUUV6ByBX6SfsW+JNF0v4H2lvfavp9rOL+5JjnuURsFhg4JzX5t0VnVp+0jyji7Hq3xPv4tQ+Knj2SGRJIzr1+VeNgVdTcOVYEdQR3rl65uwufstwGP3G4aukraOisQ9wq1ap1Y96rAZIA6mr8a7VAHaunDxvK/YlimqNyv7w1eNVbkfMD7V01FoCK6nIpaaODinVwSVmM+1NB1rTU+FWmQtqNoJhocSFDMu4N9nAxjPWviwDJA9aSpYFy2fStpTdVxVtjkw2FVByad7luNcAD0p1CiiuxKyOkaetUZFwSKvmqsy/MazqLQpFZfSnU08HNOrimrMGbHhN1j8VaG7sFRb6AlicADzF5r9B/wBqPxHo1/8AAnxXb2mrWFxcP9l2xQ3KOzYuoScAHJ4BNfnBUsCb5B6DmsJUPazi77FKVk0WY02Rgd+pqnKNsze9aB6VSu1+cH2r0qsFyWRCIq+nP2dNTsrLwTfx3N5bwSHUpGCyyqpI8qLnBPtXzGDkUV59SHOuU7svxrwVb2yjc6/4pTR3HxC8QSxSJJG1ySrocg8Doa5CiimlZWOatU9pUlU7tv7yvenFuw9SBWeOlX77/UfiKoDpXNW+IUdhG6VNpn+tk+lQN0qfTP8AWyfSs6Xxob2NOiiiu4zP0M+CXiHSLX4UeFIZ9VsYpkswGSS4RWU5PUE8V+edFORd7AV5WW5SsFVq1Iyv7R3221f+Z0V8R7WMY2tYs2yYXd3NTmkQYwKWvp4R5Y2OUimXdG1UOjfWtIjORWfIuD9KyrRuikFXLdNqZ7nmqsS+YwH51fUVGHhrzMTJVrH1TTzzPEOOrKP51sr0pDXZYVzj6q3C/MT61u6lp5jJmiHyHllHb/61Y8y5ANZTWhomUDwa1LbesCRlm2AlgpPAJxk4+gH5VmuMHNacDiRAw71lRgudsbMqiir2n6ebpt75EQ/8ergAfp2nmdhLIMRA8D+9/wDWrdpAAAABgDtTgCSAOpq0iGy1Zx5LOe3AqyetKiCONV9KQ16dOHJGxJXk5JqB6sMKgYVnIZAwqo4q41V5BzXPNFIgjby5Ae3Q1fqgwqzbvujx3XisWDJqKKKQgooooAp3aF5YlUZZuBW/BCLeBIx0UY+tUrS38y5EpHyxjj61onpXXhKVr1H1BvoQyniqzirMnNQhdzgdq3mrsSHwpsQep5p1ONNp2toBBJyTUDVYaoWFZSGQMKrSDk1aaoJBWEkUQI3lyBu3f6VoVnOKtWr7o8HqvFYCZPRRRQIKKKKACtC0j2RZPVuaoxp5kiqO5rWAwAB0FdeFhq5CZDP901ScVdm6CqjjrW1QEUp1yM0y2bBKH6ip5BkGqZyjBh2rjqIvoXqKQEEAjoaWsiQoooJwMnpQBR1W58m32A/PJx+HesS3Xc+ewp95cfabhn/h6L9KkgXbGPU81dKPNP0K2Q49ahm6ipjUUvJrqlsNFVhVaUZBq2wqBxXPJFIgtn2S7T0arwGSAOprNcFTkdRWtYfvir9gM/jWMI80uUTLyqEUKOwoNKetIa9O1iCtIOTVdhVlxUDisJFIqTLkZpts2CyfiKmkGQaqE7HDDsa5poovUUAggEdDRWRIUAZOB1NFT2ke+Yeg5qoR5pJAaESeXGq+gpxpTSGvXtZWRJHJ92qrirb9KruKzmNFVxVKdcHIq+4qtKuRXNNXRSFRt6BvWnVXt2wWQ/UVYrkYmFFFFIByLvYL61o4wuB0FVbRMsW9KtHpXdh42jfuJlO5Hz/hVJvklVux4NX5xlqpTpuQ1FVXuUiSimRPvQHv0NPrkEFFFFAFi1TLFvwrRxgVXtk2gCrB6V6lGHLFIQ09KYe9PPSmGrYiu4qBxVpxVdxWEkUilN8pDjsamByM0ki5BFMhbK7T1XiuSotbjZJQBk4HWipbddz59KiEeZpCLsCbVA9KeaVBgUGvUSsrEjT0qm4q5VZxUTQ0UpFyD60qncoPrT3FRJwWX8RXFVXUofU1sm589hUNX7VNqj1PNFCHNP0Ey2gwtOpQPlpK9QkYelV5RyasmoZBUSWgFKQVBVuQVWYYNcdaN0UNooorkAKKKKACug0q58632E/PHx+HaufqxZXBtrhH/h6N9KaEzrLdctn0q6Pu1BAoCjHfmrHavSpR5YkMaelQTjIFTmopBlauWwFFhg0vWnSLUa+lcVRdRjqtxLtAFV41y30q2grShHqBKOlIadSHrXWSNNQyjJqY1G4yKiS0GUnFIp4qWQVCOG+tclSJQ6rlum1fc1VRdzAVfUcVWHjrzEsU1WuVyAas1FKMoa6ZK6BFAcEinUjjBzS1wTVmMKKKKgCtff6j8RVAdKvX5xCo9WAqiOlclb4y47DW6VPpn+tk+lQN0qfTP9bJ9Kil8aG9jToooruMwqxbrwW9agAycVcQYAFb0I3dxMlWilXpSV3CENVJ1+Y1bNQzLnBrOauhogtiA5U9+lXlrNbKsGHUHNaUTB1DDoaVLsDJh0pDS0hrcQwjtWBqmnGHdLGMxHkj+7/9augNNIDAgjIPBFS1cadjhZFqWwk2uYz35FXtU002rF0BMR/8d9qyCTG4YdQc1zv3ZXNFqWbGxa7fJyIh1Pr7CuhRAihVGFAwBSRxrEiogwqjAFOriSIbCprZkSTc5xjpxUNFVF8ruBom6iP8f6GkEyPwrZP0rPqzAuFz3NdUK05uwiSRgoyTxVdpE9afcHgD1qoac5NMaQryoBy36VA00bEANyfaklGVNVWFc05spIttC57UQxyRyZ28Hg81LBJ5kYJ69DUlRe4rhRRRSEFFFFAGhFLDBEqtLGGPJywp32iFhlZUI9mFYF995PpTNOtvtFyGI+SP5j9e1axxkudU4xHy6XOheoxKiZyeTQ5wrfSqLV1znYlIuNdxr1P8qEnSRSVOR0rMlXcpFXoo/KiVPTrURqSkx2HSOFGeartOvoafP90CqrdamcncEK86qMkGohOkjhRkE+tJIMqaqnKkEdR0rmnNlIutbse4pYYHjk3ZGO9SxSCSNWHen0txXCiiikIKKKKALljH96Q/QVcqCKWKOJV3jgU8TRtwGBNelS5YxUbkjZKrOKsSEckniqzyJ/eFE7DRA4qpKvWrUkqDqwqFhvGV5B9K5Z2KQls+VKntU9VUjdJAwXjvVqsGJhWdq1z5UIiU/NJ1+laDMEUsxwAMk1zF1cG5naQ8A9B6CpbGkRKAWAJwKu70/vL+dUaKunU5NkUXdyn+IfnUcjAckj86YBhRUU/3QPeuhzdrgDMv94fnUDunTeufTNRtVWYYbIrnnUZSRYkjY9FP5VrabCYbYZzuc7ue1UYZPNiVu561Lub1P50U6ijLmsJ9jTNIaow7mfqcCrBPNdkKnMr2JsDioHFRzk7zyarsT6mspTKsTMKqSrUaSGOYEk4zg1frnlO/QNiG2fKbT1WpqKKzEFSRTvDnbjn1FR0U1Jxd0BY+2ynuPyq2HbAyeaowJukHoOaumu2g5NXbExskrBCc1Ta4f2/KrM3+raqTU6kmNEM9zKuCCMfSpQQ6g9jzUMy5Q+1JavlSh/hrknKV9xkoiUMGGcin0UVmIKKKkhXfIBTiruwF2BNkYHenHpTsYGKaeleolZWRJBMOaqOKuyCqsgrGaKRTiOyRk7HkVYqvMCrBh1FTgggEdDXFJWY2LSg4IPpSUVIidbqRehH5VLFcyyNgkY+lU6t267Uz3NdFKc5S3ET+Yaa8hAJ44FFMk+630rrbYFdrp/RarNcuHUHG0nB4qRhVeZcqa5ZylbcpFgnNNCBWJHU0kT+ZGrd+9Prncm9xBVy3TCiqdLuI7mrpzUHdoDX6U096z4NzNkk4HvVkmu6FXmV7CsS1C4psh+RvpVBy3qfzpTnYaRYkFVn+Vg3pwaSJzuZST6ipetck6ielhhUy3Ui9CPyqGis4ylHZiL0N1LI3JGB7VOZWqvbptQep5qU9a9Cm5cquyRxkb1qk91J6j8qt1QkHJpVGxoBcO2QcflTSxPWo+jU+uOcpX3GFFFFZAFFFFABT413MPamVNFtA5IrSmry1A6fRbnzYfKY/NH0+latcpZXP2WZZAQccEZ6iupV1dQykFSMg16UXoZsKY3Q0/I9aYzAdSKbAqyLUB4arTkHuKruK5poaHo+0dKmW5A6qaqg5FPQZasYzmnZAXVmDDoaDKM9KjWkrsu7CJDKMHiq7Xij+A1JVF161nObWw0ifzQ4yAajYZ6VHEeSKmAycVzOcm7ATW68Z9atqOKhjHFTjpXbTjyqxLEpjDIIp9IatgUZFqNemPSrMq1VPytXJViUOooormAqah/qk/wB7+hqkOlXb/wD1K/739DVIdK5K3xlx2Gt0qfTP9bJ9KgbpU+mf62T6VFL40N7GnRRRXcZkkS96tKKro6rjmplmTP3v0rtpuMVa4mTjpSHrQJF9aQyKe9b3QhT0qNxlacXUDrURuIv74qW0BXkWn2sjKSm7gcgUOVPQimLG6uGC9Peset0UXhI3rSeY3rSdqSt7skcXb1qk9zMpI39PYVbqnOuHPvWdRu2jGiwk0M8W2buMMMGsW90yG3O4AtE3Q88exq9CMyhT0NaTRrKhRxlWGCKKcnL4kPYz6KK3fBWgx+KfGXh3Qppnhi1XULeyeVBlkWSRULAHuN2a4G7agYVFfVnxi/ZN0b4Z/DjWvFNp4iv7y40/ydsEsKKr75kjOSOeA5P4V8p1FOpGorxG01uORd7AVc6VDbphS3rwKmrvoxtG/cllac5b6VA1SycsTURqZblIhcZzVVhVxqquOTWE0NDrV9km09G/nV6so8cjqK9L8Q+EdJsfAnh3xLpmoT3DaozRTQSqo8iRR868ejA4z1GD3qYptPyM6k1FpPqcTRRRSKCiivqHSP2WdI1L4fWHiZ9fvknudKj1AwiJNoZoRJtz1xk4rixuYUMEouu7czstLmtKjOrdQ6HyjffeT6VpafB5FsuR8z/MaqND591EuPlHJ+lax6V6OGp+/KozNvSxDMcIfeqrVZmPQVWauie4kEKbnB7LzVk0yJdq57mnmnFWQEE3UD2qu1TycsaiaspbjIWHWqjCrhqvIOTWM0NEllJhmjPfkVdrJBKOGHUHNaqsHUMOh5qEJi0V7Z8Mvghp/jzwtHrFxqt1bSvM8flxxqRhT15ryfxJpaaH4i1fS45Gkjsbua2V2GCwRyoJ+uK1lTlFKT6nPTxEKk5U4vVbmXRRRWZuFWbZcAt68Vv/AA78N2Hi3xbZ6Vql69jp7xXE09zGATGkUEkpPPH8FZLrGrsId3lAnbv647Z960w8oyquHVJP772/Jg07XIZjiM1Rars/3QKqMK6am4IqXC5ANLaPgsh+op8oypqoGMbhh2rkmrMo0qKQEEAjoaR3EaMzHCqMmpJM7V7nZGIVPzPy3sKxKkuJjcTPI38R/IV6D8JPhxa/EbUdRtbq9mtFtIVkDRKGLEtjHNZzkormZ04bDVMRUVGkryZ51SoMsK7r4r+Arb4d+IrXS7W7luo5rRbkvKoUgl3XHH+5+tcRGOCaqladmgxFCeHqSpVFZrceagn7VOagm611S2MUV2qvMuV+lWWqJxkGsJIpDbKTDsh6HkfWr1ZOSjhh1BzWtGRJtK9GrKPYTLMC4TPrTz1pwGAAO1NNejFcqsIqy/faq7CrEnLH61CwrCQynMvOat20m+Ieo4NQSjIptq+yXaejfzrnkrMb2L1FFFIkKKK9h0H4RaPf/DAeMr/V7q3IhmkMMcakZSRkVRn1Kj86mUlG1+p04XCVcVKUaS+FNvW2iPKbZMJn1qY9KFG0AelB6V6kY8sUjlI5fuGqjCrcv3KqsKie40QMKqo3lSg9uhq4wqpOvNc1RaFIu0VHA++Meo4NSViSFPjkMZyMfjX0V8QP2btL8HfCq48ZQa5e3FzFBbTC3kiUITLJGpGRzxvP5V85Vy4HH0cZF1MO7pO3bX+mbVqE6LUZrfUtJdSOwGFqbefaq9uvBapq9im5ct2zEgmnZWIAFU5bp1wcLjPNWJ/vmqkq5BFZ1JMaJmUOOelKqhFAHQVFbPujx3Xipq5m29xBRWp4b0tNc8RaRpckjRx313DbM6jJUO4UkfTNeifFv4SWXw507Trq11G4u2u5mjKyoqhQFznioc0pKL3Z10sFWq0Z4iC92O55Si7mAq8BharW65JNWj0ruoRtG5xsSmv0P0p1NfofpWzApMKicVOwqJhXPJFEFudrsnY8irNVJPkdXHY16X8Gfh9a/E/xrDoF1ezWcMlvJN50KhmyoyBg1w4itDD05VajtGKuy4QdSSjHdnn9Fem/HL4YWnwm8W2ei2d/PexXFgl2ZJkCkFpJExgdv3Y/OvNEXcwpYavDFU41aTupbCqU5U5OEt0WYV2qKfSqMCkr1krKxmIwypHtVBhV88g1SYVEykVmOxg3of0qzULinQtlAD1XiuSa1BklOjXe4HbvXq3wk+Ell8RtO1G6utRuLRrSZYwsSKwYFc55rjfFfh6Pwv4p1XSYpnmjs5jEsjgAsMDk1NJqdTk7HVVwNalh44mS92W39fIy1HFB60o6UGvUOISqco+ZvrVyq0o+Y1E1oNFRxSqcgU5hTF4JFcdRFDqKK+mvhR+zBpPxE8AaR4lutevrWe+87dDFEjKuyZ4xgnnkJn8a83HZhQwNNVcQ7Ju219fl6GtDDzry5aa1PmWiiiuwxCiivYP2cfg5Y/G7xxqHh+/1O406G102S+EtuiuzMssSbcHtiQn8KUpKKuwSueRRjLfSuj0i53wmFj8y8j3FW/iN4e0bwp4713Q9A1KbU9L064NtHeTKFaVkAEh44I3hgCOoAPeuehmNvMki/wAJ6etdtFWin3Bo6iq9wOQfapkcSIrKcqwyKZOOBWk9iCmp2uPyqeoHFSo25Qa5ZIbHVLEOM+tRgZOKnUVdGN3cRIOlNp3YUh611CEqrKPmNWqgmHzVnNaDRV+6wPpU4OORULiu603whpd/8LdV8TpqE41fTL6K1lstq7PLkB2Pnrzhh/wE1xV6saVnLq0vm9ilFy2OOEzjof0q0kjYGTVSMZb6VZHQ110XLdskd5jVFNM6gEY/KnVHMMofatZN2AhW5d2w2PyoPzdagb5WyO1Tg5Ga5JSl3AKKK7j4V+Bbf4g+IbnTLm7ltY4bRrgPEoJJDouOf9/9KybUVdmtGjOvUVKnuzzvUCdiDtmqY6V6v8avhlafDldE+y38939vM27zVC7dmzGMeu/9K8oHSuOclKV0a18PUw1R0qqs1/w41ulT6Z/rZPpUD9Kn0z/WyfSlS+NGL2NOivf9S/Z80yx8GXmvLrN200GnPeiIxrtLLEX259OMV4BXpTpyh8RyUcRCsm4PYKkiXJzUdToMCnSjd3NyRaSnDpTa6gCqEi4JFX6qzr8x96zqLQELbfN1/hq4tZ8D7JQOzcGtFadFKwMdTadTT1rYkKguF6Gp6ZKMpUyV0NFBsg5HUcitSF/MjVvUVnMKnsZNrtGe/IrOm7SsNkNafhzXLjwv4h0jXLNInu9Lu4ryFJgSjPG4dQwBBIyozgj61mUVxvUD3P4g/tV+MviT4Q1HwxqumaBDYX/l+ZJaQTLKNkiyDBaVh1QdQeM14aqlmAHU0lT2yclvwFOlSSfLFA23uT4CgAdBSMcA049ajk+7XoPRCK5qM1K1RtWDKRE3Sq8g5qy1QOOlZSGV2FalprVyNJ/sZmBs/tH2pVOcrJt2nHbkAf8AfIrNYUzJVgw6g1k9AaT3NSimo4kQMOhp1BIV7XYftQeL9O8KWvhuLTtCNjbWK6esjwTGQxrGIwSfNxuwPTGe1eKUqqXYKOprnxGDo4qyrR5rbFwqSp/C7Fi3jwC56nj8KmNKAAMDoKQ17MY8qSMyCXrUQXcwFSvyTSIOp9ahq7Gh9NPWnU09DTAgbmozUhqM1ixkTVDIKnbrUTjispDKzCrVlJlSh7cj6VXYU2N/KkVvTrWOzBnq3gX4w658PtIm0zTLTTpoJp2uGa6jdmDFVXA2uBjCDt61x2u6vL4g1m+1WeKGKe9maeRIAQgZjk4BJPXJ61n0Vo5tqzZjGlCMnNLVhRRRUmhasJZIJjJE5RtjISPRlKkfiCRU1MgTZGPU80+u+lDliIhn7VWYVZm61XapmNELCqbr1q6wqtKOa55oZJaPuQqeq/yqlrFztVYFPJ5b6elOM62pMrHCAc1jzStPK0jfeY5rFsdtRldd4C+ImqfDu7vLnS4LOaS6jEbi6RmAAOeNrLXI0VDSkrM1o1p0ZqpTdmup0/jrx1qPxB1eDU9ThtYbiKBbdVtVZVKhmYEhmJzlz39K58DAAqOMZbPpUtdFCCjHQKtWdabqVHdsQ9agk+9Ux61FJ1rSWxmQNUbVKwqNqxZRUkXk1oaVllbPRDwapyDvWtZw+TbqMcnk0UYXnfsEtixTadTa7CSq1RMKmNRtWEhldxkEVVbIORwRVxhzVaQc1hNDRejfzEVvUU6qlm+NyH6irdQSwrsx8QdWufA9r4PKWqaVbSGTeiN5smXZ9rEtjG5s8AdB754yr1um1PrWtGmpyTfQ0p1p0lLkduZWfmuxJSHpS0hrvZiRy/d/GqzCrMn3agas5FIhYVXlXIqywqJxkGsJIZXt22SFT0b+dXKoPlSCOo5q6jB1DDoa52DPYPFf7Rninxf4Gl8H31ho0emSxQxGWCGUTYiZGXkyEZygzx69K8hAycUVJCu5/pWGEwdHDr2dCPKm76dy6lWdV3m7llF2oBS0p6Ulev0MytNyxqq4q3KPmNV3FYTGVYm8ufHZuKuVSmXoR1FW438xFb1rmaswZf0fU5tE1ew1O3VGnsZ47iNZASpZGDAHBBxkeorrvHnxX1r4iWlna6pa6fDHayGRDaxupJIxzudq4SnxjLfSkoKUl3NoYmrCnKjGVoy3XctQrhRUh6UiDApT0r0krKxziU1qdSGhgVGFRsKmYVEwrGSKK0q5Brrfhn8QtT+GviBNc0qC0nvYonhCXaMybWHPCspz+Ncs4qCM+XNjs3FceIpQqwcKiuno0VGTi1KO6O++JnxM1b4q69b6zrNvYwXUFqtoq2SOqFFd2BIZmOcue/pXJQr3qEDJxVuMVeDw8KUVCmrRWyFOcptyk7slptOpprvIA1TYVcqq45NRMZA4qKM7ZcdmH61OwqvICOR1HIrmmtCj0TwD8V9a+Htpd2ul2unzJdyCRzdRuxBAxxtda5/UtRuNZ1O81G7YNc3crTSEDA3McnA7Dmsi3+fDDpirqCtMNSSvO2rNKmJqzpxoyleMdl2H0hpaQ11nOJUEo+ap6ilFTLYaKrCoTwc1YcVCwrnkiha9m8C/tMeLfh94VsPDmmadok1jY+Z5b3UMrSHfIznJWUDq57DjFeLqePpTq8zFYOjio+zrxUknfXuXSqzpPmg7MKKKK6DMK7r4WfFbXvhFrWpat4dS0N9f6fLpxkuUZ/KR2Rt6YYYcGNcE5HqDXC0+Md6qMFN2YFjc0rs7sWdjlmY5JPqaU0iClNdyA19HudytAx5HK/T0rSlGVrl4ZWglWRfvKc10yyLNCHXowzR0JZWcUkRwSPWpGFQn5WzWEkBaQc5qdRUScgEdKmQVtTjZCHGmmnGmmtBCVHKOlSUyQZFTIZVYUsdxJHG8AciGRldk7FlBAP4bj+dOYVA4rnmrjLkYxU46VDA29AamroitNBDaa4ypp1FNgUXFER4I9Ke4qEHY4P4VyzQyeul8D+ONQ8A6tNqWmw2ss8sBt2W5VmUKWVsjawOcqO/rXNUVk0mrMqnUlSkpwdmjpviZ8StW+Ia6Z/alvZQ/YTJ5f2VHXO/bnO5m/uD071wI6Va1D70X4/0qqOlcVRJSaRrUrTrSdSo7t9Rr9Kn0z/WyfSoG6VPpn+tk+lKl8aM3se0Xnx+8S33h240OSx0gWk9o1mzrFJvCFNhIPmYzg+n4V5VRRXoynKW7OenRhSvyK1xyjJqdaiUVKtdFONkaD+1Np1IetagJUM46GpqZIMrUy2ApOK0LeTzY1bv0NUnFPs5NkhQ9G6fWs6btIbNCkNLSGulkCUhGQRS0UgKbioslGDDqDmrMi8moHFYSRaFooorkEAGTgdavIuxQPSq9umW3dhVo110I2XMJjajfrUlRtzWrBELUxqkbrUZrJjRGahepjUbDrWTKK7Co2FTMKjKk9BWTQE1nJ1jP1FW6zlSRXVlRsj2rRHSkhMKsWqclz24FV6uRyRqgUMOK2opc12SSU00xrmFCA0ign1NMN1B/z2j/AO+hXU5x7hYUjJpcY4psbpLko6sB3U5p1JdxgaY3SnGmtSYERqM96lNRms2Miaom6Gpm6VGayYFdhUTCrDComFYtFFuzk3x7T1Xj8KsVmW8nlTA/wng1p0IlhT4k3uB2plWrVMAt68CtaUeaSQix2ptKelJXeySCT7xqFhU79ahaspFELVBKKssKq3MqwwvI3RRmsZDMDW7jOIFPTlv6Cqtu++MZ6jg1BMzSuzscsxyabbPslwejcVyy3NLaF6iigdaRJMi4Ue9OpN69jSb19a600lZMAqNu9P3D1qJ5Y0+86g+5obQEbCo2oNzCWCiQEk4ApxQntWLaezKGwxebMq9s5P0rWNVbKIrucjnoKtGuilGyuS2Bph6GnnpTG6VowIGFRtUrCo2FZMZC4qCQVYYVCw4rGSGV1YxyBh2NaQORkdKznFWrR90e09V4rHqDLMa7nArRUYAFU7bbu5IBq5uB6EV3YdJRuQxKQ0tIa2YhjdKgYVYNQsOaiQ0QMKjapmqJhWMiipKvJp9q/DIe3Ip0i57UyOJ1kDY471zzQy1Vm3XAzVcDJFXUGFFa4eOtyRT0pKU9KSulgQSjk1AwqzIOTUDCspIaKsi5BFNtWwWQ/UVK4qsT5cgb0Nc811GXqnhWoV5Iq3EtaUI3dySYdKQ9KWkPSuskSkNLSGkxkDComFTMOaiYVlJDIWFVZl4z3q4wqCQZrGSuNFi3PmKr+tXUGBWbYNhmjP1FaY6VtRXuiYtNNOpprUQVA4qeonFTIZXYVC4qdhUTCsZIZLYNw0fdT+laKjisWOQwTK46H5TWkLwY5Q/nV0qsYq0mJlmkNV/ti/3TTZb+OKMuytgelaOtDuKxZpjiqJ1mAfwS/kP8akh1GK6QsiuADjkD/Gp9vTeiY7MewqBhUrSqexqNmBrOU49wIhw31p9NK5p1c87X0AKKKKgAqZBUS9anUV0UY6XAlXpSGnCkPWugBla2kXPDW7Hryv8AUVk06N2idXU4ZTkUAzo2FQuKljkWeJZF6MM/SmMKzkiSS2bK47ira9Kz4G2SjPQ8VojpWlJ3QmKelMNPpp6VYhtI3IpaD0pMZXYVC4qwwqJhWMkNC2jYYp68irhrNDGNww7GtLIIBHQ81dJ6WExD1pKU0lWBBIOTVZxVyQVXcVjNDQRtuUeop1Qxna2PWpq52rCZR1DrF+P9KqjpVrUPvRfj/Sqo6VxVfjZothrdKn0z/WyfSoG6VPpn+tk+gqaXxoHsadKBmkpy16MFdmY9alWo1qVa60AppDTj1pp6VQCUhGQRS0UgKrCoWyrAjqDmrLjk1A4rCSGaUbiRFYdxTjVGzmCbkYgDqM1cV1b7rA/Q10RlzK5L0CiiiqERyCqzCrbDIqBxWckUiKiiiuEBQzKMBiPoad5r/wB40yiq5muoDxK4/ipPMY96bRRzy7gDsdp57VjvdTf89GrVl4if/dNYklYVZS7lRCO6lNxGWlcruGRntmt3aPQVzQO1wfQ5rpqVCTd7jmJgegpaKK2ICiiigAooooApX33k+lZ71oX33k+lUHriq/GzSOxatdVW1iWLySQOSwbr+lWzq6AZ8tvzrBbrU7fdH0rSniaiXLfYHFGxHq8MsixhJAzccgY/nVoyA+tc1bki6hx/eH866GumliJyWpMlYSWZYk3EHHtVOTUkB4RjUt6cQfUisiWpqV5rYIq5o296t1IUClTjPJqz5We9ZGmEC7HuDW5RTqSlG7CWjIfs4P8AF+lJ9lTuSanoqybkItYv7ufqam6UUUgCrCXIVQuzge9V6KuM3HVAWvtQP8Jo+0p6NVWir9vMViSe6SNNxDY9qoS6tGp4jc/XFOvv9SP96seasKuJmti4pG7BMLiJZACA2eDWNrM3mOIFPC8t9at2k4t9OaQ9icD1NYruZHZmOWY5NNVJOKuFtSDyAepNILaPPIJ/GpqKlu47hRRRSAKKKKACs2+/1x+grSrLvP8AXv8Ah/Ks6mxUdyjnE0ZHXcK6KubkJVgR1BzXSVFDqOZZjmREA5zS+eh7n8qq0V2qtJaEFozJ/e/SmtKgUksMCq9RznEL/Sh15AOe+t16yfoabHdQ3DMI33EdeCKxpOlT6Sf30o77a51ipuSVkW42VzUIzUZjJqaitXNsi5XNsW6sBT4rcRNuBJJ4qWioHcKKKKBBSgkdDSUUAZlzI4mf526+tVopWN1DuZiNw6mprk5mk+tVY/8Aj5h/3x/OuWTdzRbHQUUUV1GYUUUUAAODxUouHHp+VRUVSk47MCb7S/otRzXjRRs20Eim1XvP9QfrQ6s0txoibV33KPLXk461eLZrnpjjkda6Cs6dacr3Y5KwhUGm+Uh6jP1p9FW22SA+XGOMVKlw6eh+tRUU1Jx2YE4um/uil+1N/dFV6Kr2s+4Ez3mxGYpwBnrVM6z6w8f73/1qfNzDJ/un+VY7VnUxFRbMqKTNe31MXUjqItoUZzu61OZM9qxtMb/SXX1XP61rUU605Ru2KSswJzTSgNOoquZiGogjOV4PrU3nyf3v0qOihSa2YEnnyf3v0pk11IkbMCMj2pKgvP8Aj3b6j+YodSST1BEB1W4Xn5D7EVZs76S6iZmVQQ2OKyH6Ve0r/UP/AL5/kKxhWm5WbLaVi+WJpCM0UVtzPuQN2LnOKdRRUgFV7w4gI9SP51YqtfHEI92FKWzGtzMfpV3SiPJkHcPn9BVJ+lXNK+5L9RWEPiRctjQoooroMwooooAKKKKAHKQKnTB7iq1FaxqtdAL1IapU2VysTnJ4Umr+seQFw9aK53zXABDtn61Pp9xK9w6tI7Dbnlicc1msWm7WKcTq9JuNsjQMeG5X61qMK5NJHR1ZWIZTkV09tOLmBJB3HI9DWntU+hmxripkbKg0tFQ3cQuT6msuaZ/tEpDsMHAwa06yJTmaU/7RFY1G7IqIyW5nA4mkH/AjWyjsyKSxyQKwZulbkJDQxkdCoP6UqUnd6hIkyfU0maKK2uyRwcjsPyp3nP7VHSMdqk+gzT55LqBSXVZiucIfqKms9QkuJHVlQbRkYBrMX7gqxpv+vl+lYRrTulctpWNYyE9hTDzRRW/PJ9SBvljOeadRRSAz7/8A1qfSq46VYv8A/WJ9Kr9q4anxs0Ww1ulT6Z/rZPoKgbpU+mf62T6ClS+NA9jTpwIFNor0IycdjMmVl9alVl9R+dVKK1VZroBcJB7iis27/wCPaX6Vlj7oqZYrldrDSudJRXO2n/H7F+P8jWxk+tOGJ5tbA1YmcVAwpcn1oodW/QRVnQMpDYAPrVAjHFW9S+5GP9qqfpXHVldlxHWhIvY/cEfpWxWNakC8iz7/AMjWzTpbMUhcn1NJRTXOEYjqAa2uSG4UbhTaK29mjXkQ7cKNwptFHs0HIh24UbhTaKPZoORCTOBE/wBDWNJWtP8A6l/pWTJXJiEk1YLJFZutdIsm5VOOozXNt1rfgO6CInqVH8qnCpNtMdk9ybcKNwptFdvs0LkQ7cKNwptFHs0HIh24UbhTaKPZoORFW9OWT6VRert595fpVJ68yurTaC1tCs3WrD/dqButTydKzh1BkCEiZCOoYV0W4VzbcNkda6KuzCpO9x8qe5DenMI/3qypK0rz7i/Ws2SpxCSlYVrC2DBbyMn3/lW5uFYFqQLqPP8Aerdq8LFOLuPlTHbhRuFNorq9mhciHbhRuFNoo9mg5EO3CjcKbRR7NByIduFG4U2ij2aDkRBfNmNR71ky1p3v3V+tY2oXAtoHkPXGFHqa4cQrSaC1tERNdiSMwqTtjc5+uBUe4Vm6WSySknJLZNaFbUYpwTNFBDtwo3Cm0Vr7ND9mh24UbhTaKPZoPZoduFG4U2ij2aD2aHbhWZdndM5rRrNuf9a/1rCvFKOgnFLYoTV0SSbkUnqRmuel71uQtuhjPqoP6Vlhkm2mHKnuTbhRuFNors9mh+zQ7cKjuHHkv9KdUVz/AKh/896mcEoti5EjLk6VJpZxdP8A7h/mKjk6Uun/APH2P901wQ/iIErm1uFG4U2ivR9mh+zQ7cKNwptFHs0Hs0O3CjcKbRR7NB7NDtwo3Cm0UezQezRmT/62T/eNVD/rU/3hVmT7zfWqshIOR1BzXmz3JR0O4UbhTaK9L2aK9mh24UbhTaKPZoPZoduFG4U2ij2aD2aHbhVe9b9zj1NTVXvP9UPrUVIJRbE4JamXN0rdWQMoOOozWFL0raj/ANWn0Fc+HSbdwUU9yTcKNwptFdfs0P2aHbhRuFNoo9mg9mh24UbhTaKPZoPZobcMDC9ZTdK0rk4hb8P51mt0rkrpKVkJpLYk00gXTZ/uH+YrV3Csex/4+x9DWtV4eKcNQ5U9x24UbhTaK6PZofs0O3CjcKbRR7NB7NDtwqC8f9zgdyKlqveHEaj1aoqQSi2LkSM9+lW9LOEl+oqo/SrGmH/XDsMH+dclJXqJMErmluFG4U2iu72aH7NDtwo3Cm0UezQezQ7cKrXxBjQf7X9DU9Vb3/ln9TWdWCUGxOCWpRb7tWdKbBmHbj+tV26VNppw8o9QDXJSV6iuCV9DT3CjcKbRXf7ND9mh24UbhTaKPZoPZoduFG4U2ij2aD2aHbhRuFNoo9mg9mh24VHcOBBL/ukU6obo4t3+lTKCUWxciM89PwqTTyBdNnuh/mKjNLZf8fY+hrhh8aElc19wrT0i8EcphbO1+nsayqUEqQQcEcg16HIhumjr9wo3Cq1pcC5gWQdehHoanq+RGfIh24VkM255D6sTWrWQp3Ln1Oa5sRFK1g5UthkvSti2YC3h/wBwfyrHl6VqWhzbR/Spw6Tk0wtcsbhRuFNorr9mg5EO3CmTOFhkOOimlqK5OIJP90ilKCSbDkRmj7o+lS6ecXTf7h/mKj7D6U+yOLr6qRXDD41cNzV3CjcKbRXf7NByIduFG4U2ij2aDkRSvmBlQdwKg7VLef68f7o/rUXavMq6VGFrDW6VNppxLJ9BULdKl07/AFsn0ooq9RILXNPcKNwptFen7NByIduFG4U2ij2aDkRDfMPsrj6fzrPH3RVy/P7j6sKp9hXHXSUrILWC3bbdxH3x+lbG4VjRcXUX+9WvWmHimncOVMduFG4U2iuj2aDkRS1FgXhHcZ/pVY1Nfn98g9FqI9a4avxuwWtoNh4uovrWzuFYiEi4ix/eH862a2w8U07hypjtwqO4YfZ5f90/yp1Q3ZxbyfStpwSi2HIiaiiitSwooooAKKKKAI51LxMqjJNUHtJj0T9RWnRWVSjGbuxNGP8A2fOx+6B9TWpAjRwojEEqMcVJRRToxpu6AKKKK1GFFFFABRRRQA1kV/vKDTTbxH+AVJRUuEXq0BH9ni/55J/3zS+TGf8Almv5U+ijlj2AaI0XoijHoKdRRVJWAq3p+VB71nSVrTQibGSRioDp6t1c/lXHWpTlJtEtGZCdtxGT0DA/rW/VJNNjVtxZjjp2q7WmHpygnzDQUUUV0DCiiigAooooAKKKKAK91E0gXaM4zXKazHNPP5ar8sfHUde9dVfXH2a3Zh948L9a5okk5PJrnqUYzd2NR6lOwtpLcSbyPmxgA1cooq4QUFyosKKKKoYUUUUAFFFFABTTGjHJVSfcU6ik1cBghjByI1/Kn0UUJJbAFFFFMAqG6/1JqamSxiVNpOKmabi0hMyX6UWRIvU98/yq8bFT/GcfSiGwSGUSbmJHSuKNCakmSky3RRRXeWFFFFABRRRQAUUUUAZ7W0pJOzr7ioHsZ26J+orXorneGg+pPKFFFFdBQUUUUAFFFFABSEA9QDS0UAM8qPOdi5+lPoopJJbCCiiimMKKKKACiiigCG5P7lvfFZzdK1JIxKu0nFV2sQRw5H4Vy1qcpSuiGmynZnF2g9cj9K16qxWKxSrIHJK9qtVdCEoRtIpBRRRW4wooooAKhuY2kQBeoOamopSipKzEZrWsxH3P1FTWMEkJlLrjdjHP1q5RWUaEYy5kJKwUUUVsUFFFFABSEA9RmlooAZ5Uf9xfypVRU+6oX6DFOopWQgooopjCiiigAooooAKKKKACoLw/6O3uR/Op6ZLEsq7WzjrxUzTcWkIzDRaEi8Qeuf5VcNkp/iNEdkscqyBiSO1ccaM1JMlJlqiiiu4s0NJufKn8tj8snH49q3q5EEg5HBrpbG4+026sfvDhvrVIiS6lms4WkqKBgH6GtGionTU9yGjLe0mI4T9RV+2Ro4EVhhgORUtFKFGMHdAkFFFFajCiiigBpRT1VT+FCxopyqqD7CnUUrIAooopgFFFFACEA9QDTfKT+4v5U+ik4p7gR+RGf4BSpEkf3VA+gp9FJQitUgCiiiqAKKKKAKmoH92g/wBrP6VU9K0poFmADZ46YqI2S/3jXLVpSlK6JaM9f+PiL/fH862aqCxUOrbzlSDVuroQlBO40FFFFbjKl1bPLKHXGAMYqI20ufu/qK0KKxlQjJ3FYzVtJhLG2zgMCeR61pUUVVOmobAkFFFFaDCiqhvfRP1pv21v7oouFi7RVE3knov5U03UvqPypXCxoUVnG5lP8f6UhmkP8bfnRcLGlRWWZHPV2/Ok3N6n86LjsatISB1IFZXWii4WNTev94fnSebH/fX86zKKLhY0/Nj/AL6/nSGeMfxis2ii4WNLz4/74o+0Rf3xWbRRcLGh9pi/vfoaPtMX979DWfRRcLGh9pi/vfoaPtMX979DWfRRcLGh9pi/vfoad9oi/vis2ii4WNLz4/74oE8Z/jFZtFFwsafmx/31/OlDqejD86y6KLhY1QQehzS1k0oJHQ4ouFjVorMErjo7fnThcSj+M0XFY0aKoi8kHUKakW9H8SH8DTuFi1RUaTpJ0bn0NQ6hc/ZrdiD87cL/AI0AZOqXXn3BVfuR8D3PeqNFFQaBRRRQMKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAq9pd15FwFb7knB9j2qjRQJnXUVV0+5+026kn514b/GpnnSPq3PoKszJKKqtej+FD+JqM3kh6YFFwsXqKzjcSn+M00yuert+dK4WNOkJA6kCssknqc0lFx2NQyIOrL+dJ5sf99fzrMoouFjS8+P8Avijz4/74rNoouFjR+0RD+MUn2mL+9+hrPoouFjQ+0xf3v0NH2mL+9+hrPoouFjQ+0xf3v0NH2mL+9+hrPoouFjS+0Rf3xR58f98Vm0UXCxpCeM/xil82P++v51mUUXCxp+bH/fX86Xev94fnWXRRcLGqCD0INLWTRRcLGtRWVub1P50okcdHb86LhY1KKzRNIP42/OlFzKP4/wBKLisaNFZ4upfUflTheSei/lRcLF6iqX21v7opwvfVP1p3CxUoooqRhRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUEgdaja4iXq4/DmgZJRVZr1B90En8qge8kbphR7UXCxed1jXLHAqjd3JuXUnO1RgVAzFjliSfekpFJBRT4opJ5FjiRpJGOFVBkn6Crv8AYWq/9Ay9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3ZV9R8FeHbqUcb/swB256DOcd6rvqvw9vlIu/AhgC8r9mvnGfXONv9a4uisngaD+yM7GTSPhVqAkCx+ItNLAEFZA4U+i5LfqKa/w1+Hd63+g+OL6DCci7hOQfrtUH6D865Cisnl1J7Nr5hc6lvgTFcf8gvx7o14duSGYKR6cB2xVO5/Z48cQKjRS6bdK3eG4PH/fSjr7VhVNb3dxaEm3nliLcExuVz+VZPLO0/wC5DRRRXqiCiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKK+k7v4K+Fbnf5UV3a7sY8mcnb9N279c9axrv4B6W+77Jq15Fx8vnIsmD7425rhWYUXvoB4LRXsF18Ar5C32XWbaUAfL5sLJk+hwWwPesW7+CXii3z5YsrnC7v3U+Mn0+YDn9OetarF0XtIDzmiutufhj4ttMeZos7ZGf3TpJ/wCgk1iXPh3WLLH2nSb+DIz+9t3Xj15FbKpCWzQGbRRRVgFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUVpW3h3WL3P2bSb+fAz+6t3bj14Fbdt8MfFt3ny9FnXAz+9dI//AEIiolUhHdoDkqK9GtPgl4ouMeYLK2yu797PnB9PlB5/TjrW1a/AK+cr9q1m2iBHzeVCz4PoMlcj3rGWLox3kB4/RXvVp8A9LTb9r1a8l4+byUWPJ9s7sVs2nwV8K22zzYru625z505G767dv6Y6VlLMKK21A89tPjh4ig2ie30+4UHJJjZWI9MhsfpW1afHxxtF3oSnn5nhucYHspX+teNUVvLBUJfZA9/tPjpoMu0XFjqEDE4JCo6geud2f0rZt/i74RnUFtSeFicbZLeTP5hSP1r5norGWW0XtdAfVsHj/wAMXLlE12wBAz+8lCD82wK1LbXNLvAhttSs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",
  };
  const imgs = {};
  function get(name) {
    if (!imgs[name]) {
      const im = new Image();
      im.decoding = "async";
      im.src = SRC[name];
      imgs[name] = im;
    }
    return imgs[name];
  }
  A.load = function () {
    Object.keys(SRC).forEach(get);
  };
  A.draw = function (ctx, name) {
    const key = SRC[name] ? name : "meadow";
    const im = get(key);
    A.theme = key;
    if (!im.complete || !im.naturalWidth) {
      A.active = false;
      return false;
    }
    ctx.drawImage(im, 0, 0, GAME.width, GAME.height);
    A.active = true;
    return true;
  };
})();

/* ============================================================
   ARENA THEME / CAMERA / FLIP HOTKEYS
============================================================ */
function arenaThemeName() {
  try {
    if (typeof pendingLeagueMatch !== "undefined" && pendingLeagueMatch) return "stadium";
  } catch (e) {}
  if (typeof onlineBattleActive !== "undefined" && onlineBattleActive) return "dusk";
  return "meadow";
}

function arenaCamX() {
  return clamp(((player.x + enemy.x) / 2 - GAME.width / 2) / (GAME.width / 2), -1, 1);
}

window.addEventListener("load", () => {
  setTimeout(() => {
    if (window.Arena3D) Arena3D.load();
  }, 2500);
});

window.addEventListener("keydown", (e) => {
  if (!gameRunning || e.repeat || (e.key !== "[" && e.key !== "]")) return;
  const tag = (e.target && e.target.tagName) || "";
  if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
  const mine = e.key === "[";
  const pokemon = mine ? playerPokemon : enemyPokemon;
  const fighter = mine ? player : enemy;
  const name = cleanPokemonName(pokemon && pokemon.name);
  if (!name) return;
  FACING_OVERRIDES[name] = -getArtworkNaturalFacing(pokemon);
  try {
    localStorage.setItem("pf-facing", JSON.stringify(FACING_OVERRIDES));
  } catch (x) {}
  showText(fighter.x, GAME.ground - 270, "↔ " + name + " flipped", "#ffe14a");
});


/* ============================================================
   PERFORMANCE GOVERNOR
   level 0 = full (3D arena + glow), 1 = 2D arena + glow,
   2 = 2D arena, no glow. Steps down by itself when the frame
   rate stays under ~40 fps and remembers the choice.
   Shift+Q cycles it by hand.
============================================================ */
const PERF = {
  /* 0 = High (3D arena + extra effects), 1 = Standard (original speed), 2 = Lite.
     Starts on Standard; press Shift+Q in a battle to try High. */
  level: (() => {
    try {
      const v = localStorage.getItem("pf-perf");
      return v === null ? 1 : Math.min(2, Math.max(0, parseInt(v, 10) || 0));
    } catch (e) {
      return 1;
    }
  })(),
  ema: 16.7,
  slow: 0,
  n: 0,
};

function perfSave() {
  try {
    localStorage.setItem("pf-perf", String(PERF.level));
  } catch (e) {}
}

function perfTick(ms) {
  if (document.hidden || !isFinite(ms) || ms <= 0) return;
  PERF.ema += (Math.min(ms, 100) - PERF.ema) * 0.06;
  PERF.n++;
  if (PERF.n < 120 || PERF.level >= 2) return;
  if (PERF.ema > 22) {
    PERF.slow++;
  } else {
    PERF.slow = Math.max(0, PERF.slow - 2);
  }
  if (PERF.slow > 60) {
    PERF.level++;
    PERF.slow = 0;
    PERF.n = 60;
    PERF.ema = 16.7;
    perfSave();
    GAME.maxParticles = 60;
    try {
      showText(GAME.width / 2, 110, PERF.level === 1 ? "Smoother mode: 2D arena" : "Lite mode: effects off", "#7fe3ff");
    } catch (e) {}
  }
}

window.addEventListener("keydown", (e) => {
  if (e.key !== "Q" || !e.shiftKey || e.repeat || !gameRunning) return;
  PERF.level = (PERF.level + 1) % 3;
  PERF.slow = 0;
  PERF.n = 0;
  perfSave();
  GAME.maxParticles = PERF.level === 0 ? 140 : 60;
  if (PERF.level === 0 && window.Arena3D) {
    Arena3D.failed = false;
    Arena3D.load();
  }
  showText(GAME.width / 2, 110, ["Graphics: High (extra effects)", "Graphics: Standard", "Graphics: Lite"][PERF.level], "#7fe3ff");
});

GAME.maxParticles = PERF.level === 0 ? 140 : 60;

let perfHinted = false;
function perfHintOnce() {
  if (perfHinted || PERF.level === 0) return;
  perfHinted = true;
  setTimeout(() => {
    try {
      showText(GAME.width / 2, 96, "Shift+Q = graphics quality (extra effects)", "#9fdcff");
    } catch (e) {}
  }, 1800);
}
