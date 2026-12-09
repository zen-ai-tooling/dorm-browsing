import { CAMPUS_H, openCampusGrid } from "./campus";

/**
 * The dorm's tile floor plan (rects + doorways) and its base walkability grid, shared by
 * DormScene and the reachability tests so they can never disagree. Solid props are added
 * by the scene on top of this grid.
 */
export interface Rect { x: number; y: number; w: number; h: number }
export type ZoneKind = "hall" | "personal" | "common" | "outdoor" | "campus";

export const GRID_W = 88;
export const GRID_H = CAMPUS_H;
export const VOID = 0;
export const FLOOR = 1;
export const WALL = 2;
export const BLOCKED = 3;

export const HALL_RECT: Rect = { x: 2, y: 17, w: 66, h: 5 };
export const PERSONAL_RECTS: Rect[] = [
  { x: 6, y: 7, w: 12, h: 9 },
  { x: 27, y: 7, w: 12, h: 9 },
  { x: 48, y: 7, w: 12, h: 9 },
];
export const COMMON_RECTS: Record<"lounge" | "study" | "kitchen" | "courtyard", Rect> = {
  lounge: { x: 6, y: 23, w: 16, h: 10 },
  study: { x: 28, y: 23, w: 14, h: 10 },
  kitchen: { x: 48, y: 23, w: 12, h: 10 },
  courtyard: { x: 69, y: 7, w: 16, h: 21 },
};
export const CAMPUS_RECT: Rect = { x: 1, y: 35, w: 86, h: CAMPUS_H - 35 };

/** doorway carve-outs: [tileX, tileY] pairs */
export const DOORWAYS: Array<[number, number]> = [
  // personal rooms -> hallway (bottom walls at y=16)
  [11, 16], [12, 16], [32, 16], [33, 16], [53, 16], [54, 16],
  // common rooms -> hallway (top walls at y=22)
  [13, 22], [14, 22], [34, 22], [35, 22], [53, 22], [54, 22],
  // courtyard <-> hallway (shared wall column x=68)
  [68, 18], [68, 19],
  // front entrance: hallway's south wall into the gap between Lounge and Study
  [24, 22], [25, 22],
];

export interface PlanZone extends Rect { kind: ZoneKind }
export const PLAN_ZONES: PlanZone[] = [
  { ...HALL_RECT, kind: "hall" },
  ...PERSONAL_RECTS.map((r) => ({ ...r, kind: "personal" as const })),
  { ...COMMON_RECTS.lounge, kind: "common" },
  { ...COMMON_RECTS.study, kind: "common" },
  { ...COMMON_RECTS.kitchen, kind: "common" },
  { ...COMMON_RECTS.courtyard, kind: "outdoor" },
  { ...CAMPUS_RECT, kind: "campus" },
];

/** floor + wall rings + doorways + back-wall face rows + campus; calls onFace for each face tile */
export const baseGrid = (zones: PlanZone[] = PLAN_ZONES, onFace?: (x: number, y: number, z: PlanZone) => void): number[][] => {
  const grid = Array.from({ length: GRID_H }, () => Array.from({ length: GRID_W }, () => VOID));
  for (const z of zones)
    for (let y = z.y; y < z.y + z.h; y++)
      for (let x = z.x; x < z.x + z.w; x++) grid[y]![x] = FLOOR;
  for (const z of zones)
    if (z.kind !== "campus")
      for (let y = z.y - 1; y <= z.y + z.h; y++)
        for (let x = z.x - 1; x <= z.x + z.w; x++) {
          if (y < 0 || x < 0 || y >= GRID_H || x >= GRID_W) continue;
          if (grid[y]![x] === VOID) grid[y]![x] = WALL;
        }
  for (const [x, y] of DOORWAYS) grid[y]![x] = FLOOR;
  for (const z of zones) {
    if (z.kind !== "personal" && z.kind !== "common" && z.kind !== "hall") continue;
    const topDoor = new Set(DOORWAYS.filter(([, dy]) => dy === z.y - 1).map(([dx]) => dx));
    for (let x = z.x; x < z.x + z.w; x++) {
      if (topDoor.has(x)) continue;
      grid[z.y]![x] = WALL;
      if (onFace) for (const y of [z.y - 1, z.y]) onFace(x, y, z);
    }
  }
  openCampusGrid(grid);
  return grid;
};

/** BFS: every FLOOR tile reachable from (sx, sy) as "x,y" keys */
export const reachableFrom = (grid: number[][], sx: number, sy: number): Set<string> => {
  const seen = new Set<string>([`${sx},${sy}`]);
  const q: Array<[number, number]> = [[sx, sy]];
  while (q.length) {
    const [x, y] = q.shift()!;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const nx = x + dx, ny = y + dy, k = `${nx},${ny}`;
      if (grid[ny]?.[nx] === FLOOR && !seen.has(k)) { seen.add(k); q.push([nx, ny]); }
    }
  }
  return seen;
};
