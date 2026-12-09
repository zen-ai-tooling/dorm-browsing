import { MOODS, type MoodKey } from "./dorm";
import type { OutfitDef } from "./avatar";

export interface ItemDef {
  id: string;
  name: string;
  /** one line of shop flavor text */
  blurb: string;
  category: "furniture" | "wallpaper" | "poster" | "companion" | "outfit" | "floor" | "mat";
  /** matches a texture key generated in game/textures.ts */
  textureKey: string;
  /** tile footprint, used for grid snapping and overlap prevention */
  footprint: { w: number; h: number };
  solid: boolean;
  /** "wall" items hang on the back-wall face (row 0); default "floor" */
  mount?: "wall" | "floor";
  /** placement layer: rugs sit under furniture, wall items on the face — assigned below */
  layer?: "rug" | "floor" | "wall";
  /** which popup this triggers, if any */
  interactive?: "songs" | "bulletin" | "companion" | "watching" | "art";
  /** wallpaper items only: the wall base colour applied when equipped */
  wallColor?: number;
  /** wallpaper items only: pattern drawn over the wall base */
  wallPattern?: "flat" | "stripes" | "checker" | "botanical" | "night" | "graph" | "sunset";
  /** optional recolor applied to the (neutral-authored) texture */
  tint?: number;
  /**
   * player recolor: "full" tints the whole greyscale sprite, "accent" tints only the
   * `<textureKey>-accent` overlay (bedding, shade, cushion) — assigned from RECOLORABLE below
   */
  recolor?: "full" | "accent";
  /** floor items only: the pattern painted across Your Room's floor */
  floorStyle?: FloorStyle;
  /** mat items only: the welcome-mat design outside your door */
  matStyle?: MatStyle;
  /** collection set this item belongs to (at most one) — assigned from ITEM_SETS below */
  set?: SetId;
  /** night light source when placed — assigned from ITEM_LIGHTS below */
  light?: { color: number; radius: number; flicker?: boolean };
  /** coin cost in the shop; 0 for starter items */
  price: number;
  unlockedByDefault: boolean;
  /**
   * never sold in the shop: "mail" = daily package find, "gift" = a resident's friendship gift,
   * "resident" = only ever seen in a neighbor's room
   */
  exclusive?: "mail" | "gift" | "resident";
  /** optional sprite scale in the room (e.g. the mini cactus) */
  scale?: number;
  /** outfit items only: the top / bottom / accessory it puts on your avatar */
  outfit?: OutfitDef;
}

export type FloorStyle = "checker" | "oak" | "walnut" | "linoleum" | "cork" | "shag" | "concrete";
export type MatStyle = "plain" | "hello" | "goaway" | "vinyl" | "cat" | "pizza";

const floorItem = (id: string, name: string, style: FloorStyle, price: number, blurb: string): ItemDef => ({
  id,
  name,
  blurb,
  category: "floor",
  textureKey: `floorswatch-${style}`,
  footprint: { w: 1, h: 1 },
  solid: false,
  floorStyle: style,
  price,
  unlockedByDefault: price === 0,
});

const matItem = (id: string, name: string, style: MatStyle, price: number, blurb: string): ItemDef => ({
  id,
  name,
  blurb,
  category: "mat",
  textureKey: `mat-${style}`,
  footprint: { w: 2, h: 1 },
  solid: false,
  matStyle: style,
  price,
  unlockedByDefault: price === 0,
});

/** wearables: never placed in a room, previewed on your own avatar */
const outfit = (id: string, name: string, price: number, blurb: string, o: OutfitDef): ItemDef => ({
  id,
  name,
  blurb,
  category: "outfit",
  textureKey: "outfit",
  footprint: { w: 1, h: 1 },
  solid: false,
  price,
  unlockedByDefault: false,
  outfit: o,
});

export const ITEM_CATALOG: Record<string, ItemDef> = {
  bed_basic: {
    blurb: "Squeaks a little. Holds secrets a lot.",
    id: "bed_basic",
    name: "Basic Bed",
    category: "furniture",
    textureKey: "bed",
    footprint: { w: 3, h: 2 },
    solid: true,
    price: 0,
    unlockedByDefault: true,
  },
  desk_basic: {
    blurb: "Where essays go to be started at 2am.",
    id: "desk_basic",
    name: "Basic Desk",
    category: "furniture",
    textureKey: "desk",
    footprint: { w: 3, h: 1 },
    solid: true,
    price: 0,
    unlockedByDefault: true,
  },
  speaker_basic: {
    blurb: "Small box, big opinions about bass.",
    id: "speaker_basic",
    name: "Speaker",
    category: "furniture",
    textureKey: "speaker",
    footprint: { w: 1, h: 1 },
    solid: false,
    interactive: "songs",
    price: 0,
    unlockedByDefault: true,
  },
  board_basic: {
    blurb: "Pin it or it didn't happen.",
    id: "board_basic",
    name: "Bulletin Board",
    category: "furniture",
    mount: "wall",
    textureKey: "board",
    footprint: { w: 2, h: 2 },
    solid: false,
    interactive: "bulletin",
    price: 0,
    unlockedByDefault: true,
  },
  plant_basic: {
    blurb: "Low-maintenance, high standards.",
    id: "plant_basic",
    name: "Potted Plant",
    category: "companion",
    textureKey: "plant",
    footprint: { w: 1, h: 1 },
    solid: false,
    interactive: "companion",
    price: 0,
    unlockedByDefault: true,
  },
  pet_cat_basic: {
    blurb: "Will sit on your keyboard mid-sentence.",
    id: "pet_cat_basic",
    name: "Cat",
    category: "companion",
    textureKey: "pet",
    footprint: { w: 2, h: 1 },
    solid: false,
    interactive: "companion",
    price: 0,
    unlockedByDefault: true,
  },
  tv_basic: {
    blurb: "Autoplay's most loyal enabler.",
    id: "tv_basic",
    name: "TV",
    category: "furniture",
    textureKey: "tv",
    footprint: { w: 3, h: 1 },
    solid: true,
    interactive: "watching",
    price: 0,
    unlockedByDefault: true,
  },
  poster_default: {
    blurb: "Proof you have taste. Allegedly.",
    id: "poster_default",
    name: "Wall Poster",
    category: "poster",
    mount: "wall",
    interactive: "art",
    textureKey: "poster",
    footprint: { w: 3, h: 1 },
    solid: false,
    price: 0,
    unlockedByDefault: true,
  },
  rug_woven: {
    blurb: "Ties the room together, man.",
    id: "rug_woven",
    name: "Woven Rug",
    category: "furniture",
    textureKey: "rug",
    footprint: { w: 5, h: 3 },
    solid: false,
    price: 0,
    unlockedByDefault: true,
  },

  // ---- shop inventory (locked by default) ----
  bed_loft: {
    blurb: "Sleep up top, chaos underneath.",
    id: "bed_loft",
    name: "Lofted Bed",
    category: "furniture",
    textureKey: "bed",
    footprint: { w: 3, h: 2 },
    solid: true,
    tint: 0xb9c9e0,
    price: 60,
    unlockedByDefault: false,
  },
  rug_shag: {
    blurb: "Shag carpet, zero regrets.",
    id: "rug_shag",
    name: "Shag Rug",
    category: "furniture",
    textureKey: "rug",
    footprint: { w: 5, h: 3 },
    solid: false,
    tint: 0xe8a978,
    price: 35,
    unlockedByDefault: false,
  },
  chair_lounge: {
    blurb: "Seats three, naps one.",
    id: "chair_lounge",
    name: "Lounge Couch",
    category: "furniture",
    textureKey: "couch",
    footprint: { w: 4, h: 2 },
    solid: true,
    tint: 0x7fb0b3,
    price: 55,
    unlockedByDefault: false,
  },
  shelf_books: {
    blurb: "Half read, fully displayed.",
    id: "shelf_books",
    name: "Book Shelf",
    category: "furniture",
    textureKey: "shelf",
    footprint: { w: 2, h: 1 },
    solid: true,
    price: 45,
    unlockedByDefault: false,
  },
  record_player: {
    blurb: "Vinyl sounds warmer. You'll tell everyone.",
    id: "record_player",
    name: "Record Player",
    category: "furniture",
    textureKey: "record",
    footprint: { w: 2, h: 1 },
    solid: false,
    price: 30,
    unlockedByDefault: false,
  },
  pet_dog: {
    blurb: "Good boy. Questionable hygiene.",
    id: "pet_dog",
    name: "Scruffy Dog",
    category: "companion",
    textureKey: "pet",
    footprint: { w: 2, h: 1 },
    solid: false,
    interactive: "companion",
    tint: 0xd9c08a,
    price: 70,
    unlockedByDefault: false,
  },
  wallpaper_sunset: {
    blurb: "Golden hour, all hours.",
    id: "wallpaper_sunset",
    wallColor: 0xe0a87c,
    wallPattern: "sunset",
    name: "Sunset Wallpaper",
    category: "wallpaper",
    textureKey: "wallpaper_sunset",
    footprint: { w: 1, h: 1 },
    solid: false,
    price: 40,
    unlockedByDefault: false,
  },
  poster_gig: {
    blurb: "You were there. Probably.",
    id: "poster_gig",
    name: "Gig Poster",
    category: "poster",
    mount: "wall",
    interactive: "art",
    textureKey: "poster-band",
    footprint: { w: 1, h: 1 },
    solid: false,
    price: 25,
    unlockedByDefault: false,
  },

  // Delight Pack: unlocked free by finding all ten hidden notes — never sold
  poster_archives: {
    blurb: "Ten notes from people who loved this floor first.",
    id: "poster_archives",
    name: "Floor 3 Archives",
    category: "poster",
    mount: "wall",
    interactive: "art",
    textureKey: "poster",
    tint: 0xe9d9b0,
    footprint: { w: 1, h: 1 },
    solid: false,
    price: 0,
    unlockedByDefault: false,
    exclusive: "gift",
  },

  // ---- iteration 14: speaker + TV variants (functionally identical, visually distinct) ----
  speaker_boombox: {
    blurb: "Shoulder not included.",
    id: "speaker_boombox",
    name: "Retro Boombox",
    category: "furniture",
    textureKey: "boombox",
    footprint: { w: 2, h: 1 },
    solid: false,
    interactive: "songs",
    price: 45,
    unlockedByDefault: false,
  },
  speaker_tower: {
    blurb: "Tall, dark, and loud.",
    id: "speaker_tower",
    name: "Tower Speaker",
    category: "furniture",
    textureKey: "tower",
    footprint: { w: 1, h: 1 },
    solid: true,
    interactive: "songs",
    price: 65,
    unlockedByDefault: false,
  },
  speaker_vintage: {
    blurb: "Brass knobs, warm hiss, grown-up energy.",
    id: "speaker_vintage",
    name: "Vintage Hi-Fi Cabinet",
    category: "furniture",
    textureKey: "hifi",
    footprint: { w: 2, h: 1 },
    solid: true,
    interactive: "songs",
    price: 105,
    unlockedByDefault: false,
  },
  tv_crt: {
    blurb: "Static included at no extra charge.",
    id: "tv_crt",
    name: "Retro CRT TV",
    category: "furniture",
    textureKey: "crt",
    footprint: { w: 2, h: 1 },
    solid: true,
    interactive: "watching",
    price: 40,
    unlockedByDefault: false,
  },
  tv_mounted: {
    blurb: "For people who own a wall anchor.",
    id: "tv_mounted",
    name: "Mounted Flatscreen + Soundbar",
    category: "furniture",
    textureKey: "flatscreen",
    footprint: { w: 3, h: 1 },
    solid: true,
    interactive: "watching",
    price: 120,
    unlockedByDefault: false,
  },
  tv_gaming: {
    blurb: "Just one more match. Again.",
    id: "tv_gaming",
    name: "Gaming TV Setup",
    category: "furniture",
    textureKey: "tvgaming",
    footprint: { w: 3, h: 1 },
    solid: true,
    interactive: "watching",
    price: 95,
    unlockedByDefault: false,
  },

  // ---- iteration 13: catalog expansion ----
  lava_lamp: {
    blurb: "Blobs rise. Worries sink.",
    id: "lava_lamp",
    name: "Lava Lamp",
    category: "furniture",
    textureKey: "lavalamp",
    footprint: { w: 1, h: 1 },
    solid: false,
    price: 30,
    unlockedByDefault: false,
  },
  disco_ball: {
    blurb: "Every Tuesday is Friday now.",
    id: "disco_ball",
    name: "Mini Disco Ball",
    category: "furniture",
    textureKey: "discoball",
    footprint: { w: 1, h: 1 },
    solid: false,
    tint: 0xc9d6ec,
    price: 95,
    unlockedByDefault: false,
  },
  arcade_cabinet: {
    blurb: "Your high score, your rules.",
    id: "arcade_cabinet",
    name: "Tabletop Arcade",
    category: "furniture",
    textureKey: "arcade",
    footprint: { w: 2, h: 1 },
    solid: true,
    price: 110,
    unlockedByDefault: false,
  },
  hammock_chair: {
    blurb: "Gently swaying away from deadlines.",
    id: "hammock_chair",
    name: "Hammock Chair",
    category: "furniture",
    textureKey: "hammock",
    footprint: { w: 2, h: 1 },
    solid: false,
    price: 75,
    unlockedByDefault: false,
  },
  neon_sign: {
    blurb: "Says it so you don't have to.",
    id: "neon_sign",
    name: "Neon 'Vibes' Sign",
    category: "furniture",
    mount: "wall",
    textureKey: "neon",
    footprint: { w: 3, h: 1 },
    solid: false,
    price: 65,
    unlockedByDefault: false,
  },
  papasan_chair: {
    blurb: "Sink in. Never leave.",
    id: "papasan_chair",
    name: "Papasan Chair",
    category: "furniture",
    textureKey: "papasan",
    footprint: { w: 2, h: 1 },
    solid: true,
    price: 70,
    unlockedByDefault: false,
  },
  vinyl_crate: {
    blurb: "Alphabetized by mood.",
    id: "vinyl_crate",
    name: "Vinyl Crate Shelf",
    category: "furniture",
    textureKey: "vinylcrate",
    footprint: { w: 2, h: 1 },
    solid: true,
    price: 40,
    unlockedByDefault: false,
  },
  projector_screen: {
    blurb: "Movie night, wall-sized.",
    id: "projector_screen",
    name: "Projector + Screen",
    category: "furniture",
    textureKey: "projector",
    footprint: { w: 3, h: 1 },
    solid: true,
    price: 90,
    unlockedByDefault: false,
  },
  bed_canopy: {
    blurb: "Royalty, but with a meal plan.",
    id: "bed_canopy",
    name: "Canopy Bed",
    category: "furniture",
    textureKey: "canopybed",
    footprint: { w: 3, h: 2 },
    solid: true,
    price: 140,
    unlockedByDefault: false,
  },
  cushion_stack: {
    blurb: "Instant seating for surprise guests.",
    id: "cushion_stack",
    name: "Floor Cushion Stack",
    category: "furniture",
    textureKey: "cushions",
    footprint: { w: 2, h: 1 },
    solid: false,
    price: 20,
    unlockedByDefault: false,
  },

  pet_hamster: {
    blurb: "Runs marathons at 3am. Every night.",
    id: "pet_hamster",
    name: "Hamster + Wheel",
    category: "companion",
    textureKey: "hamster",
    footprint: { w: 2, h: 1 },
    solid: false,
    interactive: "companion",
    price: 45,
    unlockedByDefault: false,
  },
  pet_betta: {
    blurb: "Fancy fins, firm boundaries.",
    id: "pet_betta",
    name: "Betta Fish",
    category: "companion",
    textureKey: "betta",
    footprint: { w: 2, h: 1 },
    solid: false,
    interactive: "companion",
    price: 35,
    unlockedByDefault: false,
  },
  pet_axolotl: {
    blurb: "Permanently smiling. Unbothered.",
    id: "pet_axolotl",
    name: "Axolotl Tank",
    category: "companion",
    textureKey: "axolotl",
    footprint: { w: 2, h: 1 },
    solid: false,
    interactive: "companion",
    price: 120,
    unlockedByDefault: false,
  },
  pet_corgi: {
    blurb: "Short legs, enormous personality.",
    id: "pet_corgi",
    name: "Corgi",
    category: "companion",
    textureKey: "corgi",
    footprint: { w: 2, h: 1 },
    solid: false,
    interactive: "companion",
    price: 85,
    unlockedByDefault: false,
  },
  plant_bonsai: {
    blurb: "Patience, in pot form.",
    id: "plant_bonsai",
    name: "Bonsai Tree",
    category: "companion",
    textureKey: "bonsai",
    footprint: { w: 2, h: 1 },
    solid: false,
    interactive: "companion",
    price: 50,
    unlockedByDefault: false,
  },

  wallpaper_stripes: {
    blurb: "Soft lines, softer vibes.",
    id: "wallpaper_stripes",
    wallColor: 0xe9d6e2,
    wallPattern: "stripes",
    name: "Pastel Stripes",
    category: "wallpaper",
    textureKey: "wallpaper_stripes",
    footprint: { w: 1, h: 1 },
    solid: false,
    price: 40,
    unlockedByDefault: false,
  },
  wallpaper_checker: {
    blurb: "A diner booth you can live in.",
    id: "wallpaper_checker",
    wallColor: 0xdccfb6,
    wallPattern: "checker",
    name: "Retro Checkerboard",
    category: "wallpaper",
    textureKey: "wallpaper_checker",
    footprint: { w: 1, h: 1 },
    solid: false,
    price: 45,
    unlockedByDefault: false,
  },
  wallpaper_botanical: {
    blurb: "A jungle that never needs watering.",
    id: "wallpaper_botanical",
    wallColor: 0xd8dfc9,
    wallPattern: "botanical",
    name: "Botanical Leaf Print",
    category: "wallpaper",
    textureKey: "wallpaper_botanical",
    footprint: { w: 1, h: 1 },
    solid: false,
    price: 45,
    unlockedByDefault: false,
  },
  wallpaper_night: {
    blurb: "Stargazing without the cold.",
    id: "wallpaper_night",
    wallColor: 0x3b4468,
    wallPattern: "night",
    name: "Night Sky",
    category: "wallpaper",
    textureKey: "wallpaper_night",
    footprint: { w: 1, h: 1 },
    solid: false,
    price: 55,
    unlockedByDefault: false,
  },
  wallpaper_graph: {
    blurb: "For people who plot things. Literally.",
    id: "wallpaper_graph",
    wallColor: 0xdfe6da,
    wallPattern: "graph",
    name: "Graph Paper Grid",
    category: "wallpaper",
    textureKey: "wallpaper_graph",
    footprint: { w: 1, h: 1 },
    solid: false,
    price: 30,
    unlockedByDefault: false,
  },

  poster_tour: {
    blurb: "Twelve cities. One very good summer.",
    id: "poster_tour",
    name: "Band Tour Poster",
    category: "poster",
    mount: "wall",
    interactive: "art",
    textureKey: "poster-tour",
    footprint: { w: 3, h: 1 },
    solid: false,
    price: 25,
    unlockedByDefault: false,
  },
  poster_travel: {
    blurb: "Somewhere you'll go. Eventually.",
    id: "poster_travel",
    name: "Vintage Travel Print",
    category: "poster",
    mount: "wall",
    interactive: "art",
    textureKey: "poster-travel",
    footprint: { w: 3, h: 1 },
    solid: false,
    price: 30,
    unlockedByDefault: false,
  },
  poster_space: {
    blurb: "Feel small in the nicest way.",
    id: "poster_space",
    name: "Astronomy Print",
    category: "poster",
    mount: "wall",
    interactive: "art",
    textureKey: "poster-space",
    footprint: { w: 3, h: 1 },
    solid: false,
    price: 35,
    unlockedByDefault: false,
  },
  poster_abstract: {
    blurb: "Means whatever you need it to.",
    id: "poster_abstract",
    name: "Abstract Art Print",
    category: "poster",
    mount: "wall",
    interactive: "art",
    textureKey: "poster-abstract",
    footprint: { w: 3, h: 1 },
    solid: false,
    price: 30,
    unlockedByDefault: false,
  },
  poster_quote: {
    blurb: "Solid advice from a cat on a branch.",
    id: "poster_quote",
    name: "'Hang In There' Poster",
    category: "poster",
    mount: "wall",
    interactive: "art",
    textureKey: "poster-quote",
    footprint: { w: 3, h: 1 },
    solid: false,
    price: 20,
    unlockedByDefault: false,
  },

  // ---- mail exclusives: never sold, only found in the daily package ----
  lava_lamp_gold: {
    blurb: "Arrived by mail. Glows like a trophy.",
    id: "lava_lamp_gold",
    name: "Golden Lava Lamp",
    category: "furniture",
    textureKey: "lavalamp",
    footprint: { w: 1, h: 1 },
    solid: false,
    tint: 0xf2cf5c,
    price: 0,
    unlockedByDefault: false,
    exclusive: "mail",
  },
  poster_postcards: {
    blurb: "Every postcard the floor ever got.",
    id: "poster_postcards",
    name: "Postcard Collage",
    category: "poster",
    mount: "wall",
    interactive: "art",
    textureKey: "poster-travel",
    footprint: { w: 3, h: 1 },
    solid: false,
    tint: 0xf0c7a8,
    price: 0,
    unlockedByDefault: false,
    exclusive: "mail",
  },
  plant_cactus: {
    blurb: "Tiny, prickly, absolutely thriving.",
    id: "plant_cactus",
    name: "Mini Cactus",
    category: "furniture",
    textureKey: "plant",
    footprint: { w: 1, h: 1 },
    solid: false,
    tint: 0x9fd38a,
    scale: 0.55,
    price: 0,
    unlockedByDefault: false,
    exclusive: "mail",
  },
  rug_midnight: {
    blurb: "Deep navy, soft as a 2am thought.",
    id: "rug_midnight",
    name: "Midnight Rug",
    category: "furniture",
    textureKey: "rug",
    footprint: { w: 5, h: 3 },
    solid: false,
    tint: 0x5f6fa8,
    price: 0,
    unlockedByDefault: false,
    exclusive: "mail",
  },
  speaker_boombox_pink: {
    blurb: "Came in a box marked FRAGILE (VIBES).",
    id: "speaker_boombox_pink",
    name: "Retro Boombox, Pink",
    category: "furniture",
    textureKey: "boombox",
    footprint: { w: 2, h: 1 },
    solid: false,
    interactive: "songs",
    tint: 0xf4a6c6,
    price: 0,
    unlockedByDefault: false,
    exclusive: "mail",
  },
  poster_pennant: {
    blurb: "Floor 3 pride, officially delivered.",
    id: "poster_pennant",
    name: "Floor 3 Pennant Poster",
    category: "poster",
    mount: "wall",
    interactive: "art",
    textureKey: "poster",
    footprint: { w: 3, h: 1 },
    solid: false,
    tint: 0x8fd1c4,
    price: 0,
    unlockedByDefault: false,
    exclusive: "mail",
  },
  // ---- Iteration 26: resident-only pieces + friendship gifts (never sold) ----
  pottery_wheel: {
    blurb: "Sam's wheel. Spins true, mostly.",
    id: "pottery_wheel",
    name: "Pottery Wheel",
    category: "furniture",
    textureKey: "potterywheel",
    footprint: { w: 1, h: 1 },
    solid: true,
    price: 0,
    unlockedByDefault: false,
    exclusive: "gift",
  },
  clay_shelf: {
    blurb: "Little bowls, littler vases.",
    id: "clay_shelf",
    name: "Clay Shelf",
    category: "furniture",
    textureKey: "clayshelf",
    footprint: { w: 2, h: 1 },
    solid: true,
    price: 0,
    unlockedByDefault: false,
    exclusive: "resident",
  },
  skateboard_wall: {
    blurb: "Leaning, waiting for the next hill.",
    id: "skateboard_wall",
    name: "Skateboard",
    category: "furniture",
    mount: "wall",
    textureKey: "skateboard",
    footprint: { w: 1, h: 1 },
    solid: false,
    price: 0,
    unlockedByDefault: false,
    exclusive: "resident",
  },
  polaroid_frame: {
    blurb: "First bowl that didn't crack.",
    id: "polaroid_frame",
    name: "Framed Polaroid",
    category: "furniture",
    mount: "wall",
    textureKey: "polaroidframe",
    footprint: { w: 1, h: 1 },
    solid: false,
    price: 0,
    unlockedByDefault: false,
    exclusive: "resident",
  },
  gift_clay_bowl: {
    blurb: "Lopsided. Made for you. From Sam.",
    id: "gift_clay_bowl",
    name: "Sam's Clay Bowl",
    category: "furniture",
    mount: "wall",
    textureKey: "claybowl",
    footprint: { w: 1, h: 1 },
    solid: false,
    price: 0,
    unlockedByDefault: false,
    exclusive: "gift",
  },
  dj_decks: {
    blurb: "Two turntables and a mixer. Jordan's pride.",
    id: "dj_decks",
    name: "DJ Decks",
    category: "furniture",
    textureKey: "djdecks",
    footprint: { w: 2, h: 1 },
    solid: true,
    price: 0,
    unlockedByDefault: false,
    exclusive: "gift",
  },
  dumbbell_rack: {
    blurb: "Mostly used as a coat rack.",
    id: "dumbbell_rack",
    name: "Dumbbell Rack",
    category: "furniture",
    textureKey: "dumbbells",
    footprint: { w: 2, h: 1 },
    solid: true,
    price: 0,
    unlockedByDefault: false,
    exclusive: "resident",
  },
  gift_mixtape: {
    blurb: "Side A: hype. Side B: cooldown. From Jordan.",
    id: "gift_mixtape",
    name: "Mixtape Poster",
    category: "poster",
    mount: "wall",
    interactive: "art",
    textureKey: "poster-mixtape",
    footprint: { w: 3, h: 1 },
    solid: false,
    price: 0,
    unlockedByDefault: false,
    exclusive: "gift",
  },
  outfit_floor3_hoodie: outfit("outfit_floor3_hoodie", "Floor 3 Hoodie", 30, "Official merch. Unofficially never washed.", {
    top: { style: "hoodie", color: 0 },
    bottom: { style: "joggers", color: 7 },
    accessory: "none",
  }),
  outfit_varsity: outfit("outfit_varsity", "Varsity Jacket", 60, "Lettered in vibes.", {
    top: { style: "varsity", color: 2 },
    bottom: { style: "jeans", color: 1 },
    accessory: "none",
  }),
  outfit_overalls: outfit("outfit_overalls", "Overalls", 45, "One strap undone, on purpose.", {
    top: { style: "overalls", color: 6 },
    bottom: { style: "jeans", color: 9 },
    accessory: "none",
  }),
  outfit_band_tee: outfit("outfit_band_tee", "Band Tee + Beanie", 40, "You've heard of them. Barely.", {
    top: { style: "bandtee", color: 7 },
    bottom: { style: "jeans", color: 7 },
    accessory: "beanie",
  }),
  outfit_bucket_hat: outfit("outfit_bucket_hat", "Bucket Hat Fit", 35, "Festival-ready, quad-adjacent.", {
    top: { style: "stripe", color: 4 },
    bottom: { style: "shorts", color: 6 },
    accessory: "buckethat",
  }),
  outfit_grad_gown: outfit("outfit_grad_gown", "Graduation Gown", 120, "Manifesting it four years early.", {
    top: { style: "gown", color: 7 },
    bottom: { style: "jeans", color: 7 },
    accessory: "gradcap",
  }),

  // ---- floors (Iteration 28): a surface you pick, like wallpaper ----
  floor_checker: floorItem("floor_checker", "Checker Tile", "checker", 0, "The classic. Tinted by your mood."),
  floor_oak: floorItem("floor_oak", "Oak Planks", "oak", 25, "Light wood. Creaks in a friendly way."),
  floor_walnut: floorItem("floor_walnut", "Walnut Planks", "walnut", 35, "Dark wood for people with a reading lamp."),
  floor_linoleum: floorItem("floor_linoleum", "Speckled Linoleum", "linoleum", 20, "Kitchenette chic. Mop-friendly."),
  floor_cork: floorItem("floor_cork", "Cork", "cork", 30, "Warm, soft, slightly bouncy. Like a corkboard you live on."),
  floor_shag: floorItem("floor_shag", "Shag Carpet", "shag", 45, "Wall-to-wall fuzz in your mood's colour."),
  floor_concrete: floorItem("floor_concrete", "Polished Concrete", "concrete", 40, "Gallery energy. Cold feet."),

  // ---- welcome mats (Iteration 28): outside your door ----
  mat_plain: matItem("mat_plain", "Plain Mat", "plain", 0, "Wipe your feet. That's the whole message."),
  mat_hello: matItem("mat_hello", "\"Hello\" Mat", "hello", 10, "Says hi so you don't have to."),
  mat_goaway: matItem("mat_goaway", "\"Go Away (Nicely)\" Mat", "goaway", 15, "Boundaries, but make it cute."),
  mat_vinyl: matItem("mat_vinyl", "Vinyl Record Mat", "vinyl", 15, "Spin twice before entering."),
  mat_cat: matItem("mat_cat", "Pixel Cat Mat", "cat", 20, "Does not shed. Does judge."),
  mat_pizza: matItem("mat_pizza", "Pizza Slice Mat", "pizza", 20, "Extra cheese, zero crumbs."),
};

/** every wearable outfit, in catalog order */
export const OUTFIT_ITEM_IDS = Object.values(ITEM_CATALOG)
  .filter((i) => i.category === "outfit")
  .map((i) => i.id);

/** the mail-exclusive collection, in catalog order */
export const MAIL_ITEM_IDS = Object.values(ITEM_CATALOG)
  .filter((i) => i.exclusive === "mail")
  .map((i) => i.id);

/** everything the shop sells (mail exclusives never appear there) */
export const isShopItem = (item: ItemDef) => !item.exclusive;

/** items eligible for the daily rotating "featured" slot — the desirable ones */
export const ROTATING_ITEM_IDS: string[] = [
  "speaker_vintage",
  "tv_gaming",
  "disco_ball",
  "arcade_cabinet",
  "pet_axolotl",
  "bed_canopy",
  "projector_screen",
  "neon_sign",
  "pet_corgi",
  "wallpaper_night",
  "hammock_chair",
  "poster_space",
];

export type RarityTier = "standard" | "nice" | "premium";
/** visual tier derived purely from price so new items classify themselves */
export const rarityFor = (price: number): RarityTier =>
  price >= 90 ? "premium" : price >= 40 ? "nice" : "standard";

export const FEATURED_COUNT = 3;

/** price band for the daily affordable drop */
export const AFFORDABLE_MIN = 20;
export const AFFORDABLE_MAX = 45;

/** every shop item priced inside the affordable band, in catalog order */
export const AFFORDABLE_ITEM_IDS: string[] = Object.values(ITEM_CATALOG)
  // outfits stay out so the room-item drop is the same as before they existed
  .filter(
    (i) =>
      isShopItem(i) &&
      i.category !== "outfit" &&
      // floors + mats (Iteration 28) stay out too, so the daily drop math is unchanged
      i.category !== "floor" &&
      i.category !== "mat" &&
      !i.unlockedByDefault &&
      i.price >= AFFORDABLE_MIN &&
      i.price <= AFFORDABLE_MAX,
  )
  .map((i) => i.id);

/**
 * Deterministic day-of-year pick: 2 from the rotating (desirable) pool + 1 from the
 * affordable pool, so every day's drop has something a new player can buy.
 */
export const featuredForToday = (d = new Date()): string[] => {
  const start = Date.UTC(d.getFullYear(), 0, 0);
  const dayOfYear = Math.floor(
    (Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - start) / 86_400_000,
  );
  const pool = ROTATING_ITEM_IDS;
  const out: string[] = [];
  const rotating = Math.min(FEATURED_COUNT - 1, pool.length);
  for (let i = 0; i < rotating; i++) out.push(pool[(dayOfYear * rotating + i) % pool.length]!);
  const aff = AFFORDABLE_ITEM_IDS;
  for (let k = 0; k < aff.length; k++) {
    const id = aff[(dayOfYear + k) % aff.length]!;
    if (!out.includes(id)) {
      out.push(id);
      break;
    }
  }
  return Array.from(new Set(out));
};


/** categories that can actually be dropped into a room layout */
export const PLACEABLE_CATEGORIES: ItemDef["category"][] = ["furniture", "companion", "poster"];

export const isPlaceable = (item: ItemDef) => PLACEABLE_CATEGORIES.includes(item.category);

export type Rotation = 0 | 90 | 180 | 270;

/** 90°/270° swaps an item's tile footprint for placement + collision purposes */
export const rotatedFootprint = (item: ItemDef, rotation: Rotation = 0) =>
  rotation === 90 || rotation === 270
    ? { w: item.footprint.h, h: item.footprint.w }
    : { w: item.footprint.w, h: item.footprint.h };


export const isWallItem = (item: ItemDef | undefined) => item?.mount === "wall";

/** the one layer rule: wall mount → wall, rug_* → rug, everything else → floor */
export const layerOf = (item: ItemDef | undefined): "rug" | "floor" | "wall" =>
  !item ? "floor" : isWallItem(item) ? "wall" : item.id.startsWith("rug_") ? "rug" : "floor";

for (const item of Object.values(ITEM_CATALOG)) item.layer = layerOf(item);

/** footprint used for placement: wall items are always one row tall and never rotate */
export const effectiveFootprint = (item: ItemDef, rotation: Rotation = 0) =>
  isWallItem(item) ? { w: item.footprint.w, h: 1 } : rotatedFootprint(item, rotation);

/** popup viewer texture for a poster's in-room texture key */
export const zoomTextureKey = (textureKey: string) => `${textureKey}-zoom`;

/** every wallpaper the player can equip, in catalog order */
export const WALLPAPER_ITEM_IDS = Object.values(ITEM_CATALOG)
  .filter((i) => i.category === "wallpaper")
  .map((i) => i.id);

export const WALLPAPER_DEFAULT = "wallpaper_default";
export const POSTER_DEFAULT = "poster_default";

/* ---------------- shared display tint ---------------- */

export const mixColor = (a: number, b: number, t: number) => {
  const ch = (shift: number) =>
    Math.round(((a >> shift) & 0xff) * (1 - t) + ((b >> shift) & 0xff) * t);
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
};

/**
 * The one recolor rule for neutral-authored textures, used by the room scene AND the shop
 * thumbnails so they can never drift: posters take the room mood's accent, the basic TV a
 * pale mood glow, everything else its own catalog tint (or none).
 */
export const displayTintFor = (item: ItemDef, moodKey: MoodKey, placedTint?: number | null): number | undefined => {
  // a placed piece's own colour (Iteration 28 recolor, Sam's terracotta rug) always wins
  if (typeof placedTint === "number") return placedTint;
  const mood = MOODS[moodKey] ?? MOODS.chill_ambient;
  // posters wear the room's accent unless the catalog gives them their own colour (mail finds)
  if (item.category === "poster") return item.tint ?? mixColor(mood.posterAccent, 0xffffff, 0.32);
  if (item.textureKey === "tv") return mixColor(mood.glow, 0xffffff, 0.62);
  // the plain woven rug picks up the room's accent, like the old hardcoded floor rug did
  if (item.textureKey === "rug") return item.tint ?? mixColor(mood.posterAccent, 0xbca584, 0.18);
  return item.tint;
};

/* ---------------- player recolor (Iteration 28) ---------------- */

/** one shared palette, tuned to the pixel art (not saturated primaries) */
export const RECOLOR_PALETTE: Array<{ id: string; name: string; color: number }> = [
  { id: "cream", name: "Cream", color: 0xefe4cf },
  { id: "terracotta", name: "Terracotta", color: 0xc96f4a },
  { id: "mustard", name: "Mustard", color: 0xd6a73c },
  { id: "sage", name: "Sage", color: 0x8fae86 },
  { id: "teal", name: "Teal", color: 0x4f9a9a },
  { id: "dusty_blue", name: "Dusty Blue", color: 0x6f8fbf },
  { id: "lavender", name: "Lavender", color: 0xa58cc8 },
  { id: "rose", name: "Rose", color: 0xd88a9a },
];
export const RECOLOR_COST = 5;
export const isPaletteColor = (n: unknown): n is number =>
  typeof n === "number" && RECOLOR_PALETTE.some((p) => p.color === n);

/** greyscale-authored textures take a full tint; baked ones recolor only their accent overlay */
const RECOLORABLE: Record<string, "full" | "accent"> = {
  chair_lounge: "full",
  rug_woven: "full",
  rug_shag: "full",
  rug_midnight: "full",
  cushion_stack: "full",
  disco_ball: "full",
  poster_default: "full",
  poster_gig: "full",
  poster_tour: "full",
  poster_travel: "full",
  poster_space: "full",
  poster_abstract: "full",
  poster_quote: "full",
  poster_postcards: "full",
  poster_pennant: "full",
  bed_basic: "accent",
  bed_loft: "accent",
  bed_canopy: "accent",
  lava_lamp: "accent",
  lava_lamp_gold: "accent",
  papasan_chair: "accent",
  hammock_chair: "accent",
};
for (const [id, mode] of Object.entries(RECOLORABLE)) {
  const item = ITEM_CATALOG[id];
  if (item) item.recolor = mode;
}
export const RECOLORABLE_IDS = Object.keys(RECOLORABLE).filter((id) => !!ITEM_CATALOG[id]);

/** overlay texture key for "accent" items */
export const accentTextureKey = (textureKey: string) => `${textureKey}-accent`;

/** tint for the base sprite: accent items keep their baked base (a player colour goes on the overlay) */
export const baseTintFor = (item: ItemDef, moodKey: MoodKey, placedTint?: number | null) =>
  item.recolor === "accent" ? displayTintFor(item, moodKey) : displayTintFor(item, moodKey, placedTint);

/** tint for the accent overlay, or undefined when it shouldn't be drawn (Original) */
export const accentTintFor = (item: ItemDef, placedTint?: number | null) =>
  item.recolor === "accent" && typeof placedTint === "number" ? placedTint : undefined;

/** lamps follow their shade: the light colour mixes 40% toward the player's tint */
export const lightColorFor = (item: ItemDef, placedTint?: number | null) => {
  if (!item.light) return undefined;
  return item.recolor && typeof placedTint === "number" ? mixColor(item.light.color, placedTint, 0.4) : item.light.color;
};

/** the recolor charge: a new colour costs RECOLOR_COST, Original (null) and the same colour are free */
export const recolorCost = (current: number | null | undefined, next: number | null) =>
  next === null || next === (current ?? null) ? 0 : RECOLOR_COST;

/* ---------------- floors + mats (Iteration 28) ---------------- */

export const FLOOR_DEFAULT = "floor_checker";
export const MAT_DEFAULT = "mat_plain";
export const FLOOR_ITEM_IDS = Object.values(ITEM_CATALOG)
  .filter((i) => i.category === "floor")
  .map((i) => i.id);
export const MAT_ITEM_IDS = Object.values(ITEM_CATALOG)
  .filter((i) => i.category === "mat")
  .map((i) => i.id);
export const floorStyleFor = (floorId: string | null | undefined): FloorStyle =>
  ITEM_CATALOG[floorId ?? ""]?.floorStyle ?? "checker";

/* ---------------- collection sets ---------------- */

export type SetId = "arcade_night" | "vinyl_head" | "cozy_corner" | "movie_night" | "night_owl" | "small_friends";

export interface ItemSet {
  id: SetId;
  name: string;
  itemIds: string[];
}

/** one-time coin bonus for owning every item in a set */
export const SET_REWARD = 25;

export const ITEM_SETS: ItemSet[] = [
  { id: "arcade_night", name: "Arcade Night", itemIds: ["arcade_cabinet", "tv_gaming", "neon_sign", "disco_ball"] },
  {
    id: "vinyl_head",
    name: "Vinyl Head",
    itemIds: ["record_player", "vinyl_crate", "speaker_boombox", "speaker_tower", "speaker_vintage"],
  },
  {
    id: "cozy_corner",
    name: "Cozy Corner",
    itemIds: ["hammock_chair", "papasan_chair", "cushion_stack", "lava_lamp", "shelf_books"],
  },
  { id: "movie_night", name: "Movie Night", itemIds: ["projector_screen", "tv_crt", "chair_lounge", "rug_shag"] },
  { id: "night_owl", name: "Night Owl", itemIds: ["bed_canopy", "wallpaper_night", "poster_space"] },
  { id: "small_friends", name: "Small Friends", itemIds: ["pet_hamster", "pet_betta", "pet_axolotl", "plant_bonsai"] },
];

export const SET_BY_ID = Object.fromEntries(ITEM_SETS.map((st) => [st.id, st])) as Record<SetId, ItemSet>;

for (const st of ITEM_SETS)
  for (const id of st.itemIds) {
    const item = ITEM_CATALOG[id];
    if (item) item.set = st.id;
  }

/** placed items that glow at night (TVs flicker) */
export const ITEM_LIGHTS: Record<string, NonNullable<ItemDef["light"]>> = {
  tv_basic: { color: 0x8fb8ff, radius: 50, flicker: true },
  tv_crt: { color: 0x8fb8ff, radius: 50, flicker: true },
  tv_mounted: { color: 0x8fb8ff, radius: 50, flicker: true },
  tv_gaming: { color: 0x8fb8ff, radius: 50, flicker: true },
  lava_lamp: { color: 0xff8a5c, radius: 60 },
  lava_lamp_gold: { color: 0xffd36a, radius: 60 },
  neon_sign: { color: 0xff5fa8, radius: 60 },
  arcade_cabinet: { color: 0x6fe0d0, radius: 40 },
  disco_ball: { color: 0xdfe6ff, radius: 70 },
  speaker_vintage: { color: 0xffc070, radius: 22 },
};
for (const [id, light] of Object.entries(ITEM_LIGHTS)) {
  const item = ITEM_CATALOG[id];
  if (item) item.light = light;
}

export const setProgress = (setId: SetId, ownedIds: Iterable<string>) => {
  const owned = new Set(ownedIds);
  const st = SET_BY_ID[setId];
  return { owned: st.itemIds.filter((id) => owned.has(id)).length, total: st.itemIds.length };
};

/** sets that are fully owned but not yet rewarded */
export const newlyCompletedSets = (ownedIds: Iterable<string>, completed: Iterable<string>): SetId[] => {
  const owned = new Set(ownedIds);
  const done = new Set(completed);
  return ITEM_SETS.filter((st) => !done.has(st.id) && st.itemIds.every((id) => owned.has(id))).map(
    (st) => st.id,
  );
};
