import { seedHash, seededRandom } from "./prompts";

/**
 * Delight Pack daily content. Every pick is seeded by the date (plus a fixed salt), so
 * reloading never changes what you see; rewards are paid only in playerStore actions.
 */
const pickN = <T,>(pool: readonly T[], n: number, seed: string): T[] => {
  const rnd = seededRandom(seedHash(seed));
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy.slice(0, n);
};
const pickOne = <T,>(pool: readonly T[], seed: string): T => pool[seedHash(seed) % pool.length]!;

/* ---------------- vending machine ---------------- */

export const VENDING_PRICE = 5;
export interface Snack { id: string; name: string; line: string; color: number; accent: number }
export const SNACKS: readonly Snack[] = [
  { id: "melon_fizz", name: "Melon Fizz", line: "It's… fizzy.", color: 0x8fd18a, accent: 0xe9f5c9 },
  { id: "mystery_granola", name: "Mystery Granola", line: "Tastes like a library smells.", color: 0xc49a62, accent: 0xf0d9a8 },
  { id: "spicy_peas", name: "Spicy Peas", line: "Your eyes are watering. Respectfully.", color: 0x6fa44f, accent: 0xe0603e },
  { id: "cloud_puffs", name: "Cloud Puffs", line: "Mostly air. Emotionally supportive air.", color: 0xe8e3f3, accent: 0xa9b8e8 },
  { id: "midnight_cola", name: "Midnight Cola", line: "Caffeine o'clock.", color: 0x5a3a33, accent: 0xd94a3d },
  { id: "honey_pretzels", name: "Honey Pretzels", line: "Twisty. Like finals week.", color: 0xd8a24c, accent: 0xf4dd9a },
  { id: "sour_worms", name: "Sour Worms", line: "They look at you. You look at them.", color: 0xf27aa8, accent: 0xf6e36b },
  { id: "rice_crackers", name: "Rice Crackers", line: "Crunch heard three rooms away.", color: 0xe9dcc0, accent: 0x8a6a4a },
  { id: "matcha_bar", name: "Matcha Bar", line: "You feel 4% more mindful.", color: 0x9cc276, accent: 0x4f7a3c },
  { id: "banana_milk", name: "Banana Milk", line: "Tiny carton, huge comfort.", color: 0xf5dc6a, accent: 0xfdf4c8 },
  { id: "salt_chips", name: "Sea Salt Chips", line: "The bag is 80% air and you're fine with it.", color: 0x6ea6d4, accent: 0xf2ece0 },
  { id: "choco_coins", name: "Choco Coins", line: "Finally, coins that taste good.", color: 0xe0b041, accent: 0x7a4f2a },
];
const SLOTS = ["A1", "A2", "A3", "B1", "B2", "B3", "C1", "C2", "C3"] as const;
/** today's 9 snacks with their slot codes, seeded by date */
export const vendingForDate = (date: string): Array<Snack & { slot: string }> =>
  pickN(SNACKS, 9, `${date}vending`).map((s, i) => ({ ...s, slot: SLOTS[i]! }));

export type VendOutcome = "normal" | "stuck" | "double";
/** 1 in 8 stuck, 1 in 20 double — never both. `roll` in [0, 1). */
export const vendOutcome = (roll: number): VendOutcome => (roll < 1 / 8 ? "stuck" : roll < 1 / 8 + 1 / 20 ? "double" : "normal");
/** the date + slot decides the roll, so a reload can't re-roll today's buy */
export const vendRoll = (date: string, slot: string) => seededRandom(seedHash(`${date}vend${slot}`))();
/** a double drop gives the chosen snack plus the next one in today's grid */
export const bonusSnackFor = (date: string, slot: string): Snack => {
  const grid = vendingForDate(date);
  const i = grid.findIndex((s) => s.slot === slot);
  return grid[(i + 1) % grid.length]!;
};
export const SHAKES_TO_DROP = 2;

/* ---------------- lost & found ---------------- */

export type LostOwner = "sam" | "jordan" | null;
export interface LostItem { id: string; name: string; owner: LostOwner; line: string; thanks?: string; color: number }
export const LOST_ITEMS: readonly LostItem[] = [
  { id: "argyle_sock", name: "an argyle sock", owner: "jordan", color: 0xc2584a, line: "One argyle sock. Its partner is out there, running laps.", thanks: "My lucky race sock! I've been running with one foot unlucky all week." },
  { id: "key", name: "a small brass key", owner: "sam", color: 0xd8b04a, line: "A small brass key with a clay bead keychain.", thanks: "My kiln locker key! I was about to bake my bowls in the toaster." },
  { id: "umbrella", name: "a very good umbrella", owner: "sam", color: 0x5a7fb5, line: "A genuinely very good umbrella. Wooden handle. Opinions about rain.", thanks: "You found Gerald! That's the umbrella. His name is Gerald." },
  { id: "library_card", name: "a library card", owner: "jordan", color: 0x6fa0a0, line: "A Messing Library card, slightly bent from a back pocket.", thanks: "No way. I've been sneaking in behind people for two days." },
  { id: "headphone_case", name: "a headphone case", owner: "jordan", color: 0x3c3c48, line: "An empty headphone case covered in festival stickers.", thanks: "The headphones were in my ears this whole time. The case was not. Thank you!" },
  { id: "sketchbook", name: "a sketchbook", owner: "sam", color: 0xb07a5a, line: "A sketchbook full of pigeons drawn with real dignity.", thanks: "My pigeon studies! Please tell me you didn't look. …You looked. It's fine." },
  { id: "trombone", name: "a trombone mouthpiece", owner: null, color: 0xd9c060, line: "A trombone mouthpiece. Who brings that to a dorm?" },
  { id: "rubber_duck", name: "a rubber duck", owner: null, color: 0xf2d24a, line: "A rubber duck wearing a tiny graduation cap. Congratulations, duck." },
  { id: "retainer", name: "a retainer case", owner: null, color: 0x8fb6d8, line: "A retainer case. Empty. Please let it be empty." },
  { id: "cassette", name: "a mixtape", owner: null, color: 0xe08a5a, line: "A cassette labeled 'SONGS FOR CRYING IN THE LAUNDRY ROOM vol. 2'." },
];
export const lostItemForDate = (date: string): LostItem => pickOne(LOST_ITEMS, `${date}lost`);
export const LOST_FOUND_COINS = 5;

/* ---------------- study whiteboard + fridge notes ---------------- */

export type Doodle = { kind: "text"; text: string } | { kind: "art"; art: "cat" | "sun" | "heart" | "rocket" | "frog"; caption: string };
export const WHITEBOARD_DOODLES: readonly Doodle[] = [
  { kind: "text", text: "exam in 3 days" },
  { kind: "text", text: "do NOT erase" },
  { kind: "art", art: "cat", caption: "study cat says hi" },
  { kind: "text", text: "you got this ♥" },
  { kind: "text", text: "WHO TOOK THE GOOD MARKER" },
  { kind: "art", art: "sun", caption: "vitamin D (theoretical)" },
  { kind: "text", text: "e = mc² + snacks" },
  { kind: "art", art: "heart", caption: "group project survivors" },
  { kind: "text", text: "quiet hours ≠ quiet minutes" },
  { kind: "art", art: "rocket", caption: "thesis: launching soon" },
  { kind: "text", text: "drink water. then coffee." },
  { kind: "art", art: "frog", caption: "ribbit (it's a vibe)" },
  { kind: "text", text: "office hrs moved to thurs" },
  { kind: "text", text: "1 day at a time" },
  { kind: "text", text: "pls return the stapler" },
];
export const doodleForDate = (date: string): Doodle => pickOne(WHITEBOARD_DOODLES, `${date}doodle`);

export const FRIDGE_NOTES: readonly string[] = [
  "This is Sam's oat milk. Sam has counted it.",
  "Whoever ate my dumplings: I forgive you. I will not forget.",
  "LABEL YOUR FOOD. — the fridge (probably)",
  "The leftover pizza is a community pizza now. It has become legend.",
  "Do not open the blue container. It's an experiment. It's winning.",
  "Jordan's protein shake ingredients. Touch them and Jordan will politely run at you.",
  "Free yogurt! (expires today) (expired yesterday)",
  "Hot sauce shelf is a democracy. Vote with your tongue.",
  "Someone left one (1) grape. Respect the grape.",
  "Fridge cleanout Sunday. Say goodbye to the mystery soup.",
];
/** three seeded notes per day; tapping the fridge cycles through them */
export const fridgeNotesForDate = (date: string): string[] => pickN(FRIDGE_NOTES, 3, `${date}fridge`);

/* ---------------- ten hidden notes ---------------- */

export interface HiddenNote { id: string; where: string; x: number; y: number; text: string }
/** tile positions (walkable floor next to the thing they're tucked behind) */
export const HIDDEN_NOTES: readonly HiddenNote[] = [
  { id: "couch", where: "under the lounge couch cushion", x: 10, y: 29, text: "Whoever keeps refilling the oat milk: I love you." },
  { id: "fridge", where: "behind the kitchen fridge", x: 49, y: 25, text: "The fridge hums in B-flat. I checked. — a music major, '19" },
  { id: "nook", where: "inside the study nook cushions", x: 39, y: 30, text: "I read 40 books in this corner. Leave the cushions as you found them. Squishy." },
  { id: "freelib", where: "in the backyard little free library", x: 73, y: 26, text: "Take a book, leave a book, cry about the ending. That's the system." },
  { id: "picnic", where: "under a Quad picnic table", x: 13, y: 60, text: "Room 304 had a ghost. The ghost was a raccoon." },
  { id: "fountain", where: "by the fountain rim", x: 36, y: 57, text: "I wished for an A in orgo. Got a B+. The fountain is honest, not generous." },
  { id: "steps", where: "on the library steps' side", x: 34, y: 51, text: "Third floor, window seat, 4pm. The light is free. Go." },
  { id: "coffee", where: "behind the coffee cart", x: 62, y: 39, text: "The barista knows your name before you tell them. Don't ask how. Just tip." },
  { id: "bikes", where: "at the bike rack by the front door", x: 22, y: 25, text: "The vending machine likes being shaken. Gently." },
  { id: "corkboard", where: "on the hallway corkboard, half-covered by flyers", x: 25, y: 18, text: "Floor 3 forever. Whoever reads this next: say hi to someone new today." },
];
export const NOTES_POSTER_ID = "poster_archives";

/* ---------------- elevator ---------------- */

export const ELEVATOR_LINES: Record<1 | 2 | 3, string> = {
  1: "Out of order. Take the stairs (there are no stairs).",
  2: "Out of order. Take the stairs (there are no stairs).",
  3: "You're already here. Bold choice.",
};
export const FLOOR4_TOAST = "Floor 4 isn't ready yet… but it sounds fun up there.";
