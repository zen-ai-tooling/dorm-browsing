import * as Phaser from "phaser";
import { COMMON_RECTS, HALL_RECT, type Rect } from "@/data/floorplan";
import { doodleForDate, HIDDEN_NOTES, lostItemForDate, ELEVATOR_LINES, type Doodle } from "@/data/delight";
import type { PopupPayload } from "@/data/dorm";
import { todayKey } from "@/data/prompts";
import type { ResidentId } from "@/data/residents";
import { getPlayerState, playerActions } from "@/lib/playerStore";
import type { Light, Lighting, LightSpec } from "./lighting";
import { sfx } from "./sounds";

const T = 32;
const t = (n: number) => n * T;
type Point = { x: number; y: number };

/** the elevator sits in the hall back wall, tiles ELEVATOR_X..+1 (clear of doors, plates, flyers, x 64.5) */
export const ELEVATOR_X = 44.5;

interface Hooks {
  register: (sprite: Phaser.GameObjects.GameObject & { x: number; y: number }, payload: PopupPayload) => void;
  light: (spec: LightSpec) => Light;
  speech: (x: number, y: number, text: string, ms?: number) => void;
  isNight: () => boolean;
  onNoteSpot: (id: string | null) => void;
  residentSprite: (id: ResidentId) => Phaser.GameObjects.Sprite | null;
  notify: (title: string, description?: string) => void;
  /** refs to existing props the ambient loops animate */
  tvAt: Point;
  arcadeAt: Point;
  counterAt: Point;
  kitchenFridge: Phaser.GameObjects.Sprite;
  studyLamp: Phaser.GameObjects.Sprite;
  nookAt: Point;
}

const TV_CHANNELS: Array<{ light: number; draw: (g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, f: number) => void }> = [
  {
    light: 0xd8d8ff, // colour bars
    draw: (g, x, y, w, h) => {
      const bars = [0xf2f2f2, 0xf2d06b, 0x7fd1e8, 0x9be39b, 0xf07ab8, 0xe0603e, 0x5a6ed8];
      const bw = Math.floor(w / bars.length / 2) * 2;
      bars.forEach((c, i) => g.fillStyle(c, 1).fillRect(x + i * bw, y, bw, h - 6));
      g.fillStyle(0x241c26, 1).fillRect(x, y + h - 6, w, 6);
    },
  },
  {
    light: 0xffc27a, // a pixel cartoon (bouncing blob)
    draw: (g, x, y, w, h, f) => {
      g.fillStyle(0x8fd1e8, 1).fillRect(x, y, w, h);
      g.fillStyle(0x6fae5a, 1).fillRect(x, y + h - 6, w, 6);
      const bx = x + 8 + ((f * 4) % (w - 20)), by = y + h - 16 - (f % 2) * 4;
      g.fillStyle(0x241c26, 1).fillRect(bx - 2, by - 2, 14, 12);
      g.fillStyle(0xf2a03d, 1).fillRect(bx, by, 10, 8);
      g.fillStyle(0x241c26, 1).fillRect(bx + 2, by + 2, 2, 2).fillRect(bx + 6, by + 2, 2, 2);
    },
  },
  {
    light: 0x7fe0a8, // weather map
    draw: (g, x, y, w, h, f) => {
      g.fillStyle(0x3d6ea8, 1).fillRect(x, y, w, h);
      g.fillStyle(0x6fae5a, 1).fillRect(x + 6, y + 4, w * 0.45, h - 10).fillRect(x + w * 0.55, y + 8, w * 0.35, h - 14);
      g.fillStyle(0xf2f2f2, 1).fillRect(x + 10 + (f % 3) * 4, y + 6, 12, 4);
      g.fillStyle(0xf2d06b, 1).fillRect(x + w - 16, y + 4, 8, 8);
    },
  },
  {
    light: 0x9be39b, // sports field
    draw: (g, x, y, w, h, f) => {
      g.fillStyle(0x4f9a4a, 1).fillRect(x, y, w, h);
      g.fillStyle(0xf2f2f2, 1).fillRect(x + w / 2 - 1, y, 2, h).fillRect(x, y, w, 2).fillRect(x, y + h - 2, w, 2);
      g.fillStyle(0xe0603e, 1).fillRect(x + 10 + (f % 6) * 4, y + 8, 4, 4);
      g.fillStyle(0x5a6ed8, 1).fillRect(x + w - 18 - (f % 5) * 3, y + h - 12, 4, 4);
      g.fillStyle(0xffffff, 1).fillRect(x + w / 2 - 6 + (f % 4) * 3, y + h / 2, 2, 2);
    },
  },
];

/**
 * Delight Pack scene life: ambient loops in the common rooms (only while the camera is near),
 * hidden notes, the elevator tease and the Lost & Found carry icon. Rewards go through playerActions.
 */
export class DelightLife {
  private s: Phaser.Scene;
  private tv: Phaser.GameObjects.Graphics;
  private tvLight: Light | null = null;
  private channel = -1;
  private arcade: Phaser.GameObjects.Graphics;
  private insertCoin: Phaser.GameObjects.Text;
  private kettleSteam: Phaser.GameObjects.Image[] = [];
  private nextSteam = 4000;
  private microText: Phaser.GameObjects.Text;
  private microCountdown = -1;
  private nextMicro = 15000;
  private fridgeBaseX: number;
  private lampFlickered = false;
  private inStudy = false;
  private pageSparkle: Phaser.GameObjects.Image;
  private motes: Phaser.GameObjects.Rectangle[] = [];
  private notes: Array<{ id: string; sprite: Phaser.GameObjects.Image; x: number; y: number }> = [];
  private noteNear: string | null = null;
  private revealRings: Phaser.GameObjects.Image[] = [];
  private carry: Phaser.GameObjects.Container;
  private carryDate = "";
  private elevator: Phaser.GameObjects.Image;
  private elevatorDigit: Phaser.GameObjects.Text;
  private elevatorBusy = false;
  private doodleG: Phaser.GameObjects.Graphics;
  private doodleText: Phaser.GameObjects.Text;
  private doodlePayload: Extract<PopupPayload, { kind: "flavor" }>;
  private date = "";

  constructor(scene: Phaser.Scene, private h: Hooks) {
    const s = (this.s = scene);
    const text = (size: number, color: string) => ({ fontFamily: '"Pixelify Sans", sans-serif', fontSize: `${size}px`, color });

    // ---- Common Lounge: TV channels, arcade attract mode, daytime dust motes ----
    this.tv = s.add.graphics().setDepth(h.tvAt.y + 1);
    this.arcade = s.add.graphics().setDepth(h.arcadeAt.y + 1);
    this.insertCoin = s.add.text(h.arcadeAt.x, h.arcadeAt.y - 25, "INSERT COIN", text(6, "#f2d06b")).setOrigin(0.5).setDepth(h.arcadeAt.y + 2).setResolution(2);
    const L = COMMON_RECTS.lounge;
    for (let i = 0; i < 6; i++) this.motes.push(s.add.rectangle(0, 0, 2, 2, 0xfff3cf, 0.8).setDepth(t(L.y + 6)).setVisible(false));

    // ---- Kitchenette: kettle steam, microwave clock + ding, fridge hum ----
    const c = h.counterAt;
    s.add.image(c.x + 2, c.y - 30, "kettle").setDepth(c.y + 2);
    for (let i = 0; i < 3; i++) this.kettleSteam.push(s.add.image(c.x + 2, c.y - 44, "steam-0").setDepth(c.y + 3).setVisible(false));
    s.add.image(c.x + 32, c.y - 33, "microwave").setDepth(c.y + 2);
    this.microText = s.add.text(c.x + 30, c.y - 35, "0:00", text(6, "#7fe0a8")).setOrigin(0.5).setDepth(c.y + 3).setResolution(2);
    this.fridgeBaseX = h.kitchenFridge.x;

    // ---- Study Lounge: daily whiteboard doodle, lamp flicker, page-turn sparkle ----
    const S = COMMON_RECTS.study;
    const wb = s.add.image(t(S.x + 3), t(S.y) - 2, "whiteboard").setScale(1.6).setDepth(4);
    this.doodleG = s.add.graphics().setDepth(4.2);
    this.doodleText = s.add.text(wb.x, wb.y + 2, "", { ...text(8, "#2b4a7a"), align: "center", wordWrap: { width: 90 } }).setOrigin(0.5).setDepth(4.3).setResolution(2);
    this.doodlePayload = { kind: "flavor", title: "Study whiteboard", lines: [] };
    h.register(wb, this.doodlePayload);
    this.pageSparkle = s.add.image(h.nookAt.x + 6, h.nookAt.y - 14, "sparkle").setTint(0xfff3cf).setDepth(h.nookAt.y + 30).setVisible(false);

    // ---- hidden notes ----
    for (const n of HIDDEN_NOTES) {
      const x = t(n.x + 0.5), y = t(n.y + 0.5) + 6;
      const sprite = s.add.image(x, y, "note-fold-0").setDepth(y + 1);
      this.notes.push({ id: n.id, sprite, x, y });
    }

    // ---- elevator in the hall back wall ----
    const ex = t(ELEVATOR_X + 1), faceMid = t(HALL_RECT.y);
    this.elevator = s.add.image(ex, faceMid + 4, "elevator-0").setDepth(4);
    s.add.image(ex + 44, faceMid + 8, "elevator-panel").setDepth(4);
    const ind = s.add.graphics().setDepth(4);
    ind.fillStyle(0x241c26, 1).fillRect(ex - 12, faceMid - 30, 24, 12);
    ind.fillStyle(0x3a1414, 1).fillRect(ex - 10, faceMid - 28, 20, 8);
    this.elevatorDigit = s.add.text(ex, faceMid - 24, "3", text(8, "#ff7a5c")).setOrigin(0.5).setDepth(4.1).setResolution(2);
    h.register(this.elevator, { kind: "elevator" });

    // ---- Lost & Found carry icon ----
    this.carry = s.add.container(0, 0, [s.add.rectangle(0, 0, 10, 10, 0x241c26), s.add.rectangle(0, 0, 6, 6, 0xffffff)]).setVisible(false).setDepth(4800);

    this.refreshDaily();
  }

  refreshDaily() {
    const date = todayKey();
    if (date === this.date) return;
    this.date = date;
    this.drawDoodle(doodleForDate(date));
  }

  private drawDoodle(d: Doodle) {
    const g = this.doodleG;
    g.clear();
    const x = this.doodleText.x, y = this.doodleText.y;
    if (d.kind === "text") {
      this.doodleText.setText(d.text).setY(y);
      this.doodlePayload.lines = [`"${d.text}"`, "Someone underlined it twice."];
      return;
    }
    this.doodleText.setText("");
    const px = (ax: number, ay: number, w = 1, hh = 1) => g.fillRect(x - 12 + ax * 2, y - 10 + ay * 2, w * 2, hh * 2);
    g.fillStyle(0x2b4a7a, 1);
    const art: Record<typeof d.art, string[]> = {
      cat: ["1.....1.", "11...11.", "1111111.", "1.1.1.1.", "1111111.", ".11111..", ".1...1.."],
      sun: ["...1....", ".1.1.1..", "..111...", "1111111.", "..111...", ".1.1.1..", "...1...."],
      heart: [".11.11..", "1111111.", "1111111.", ".11111..", "..111...", "...1...."],
      rocket: ["...1....", "..111...", "..1.1...", "..111...", ".11111..", ".1.1.1..", "1..1..1."],
      frog: [".11..11.", "1.1111.1", "1111111.", "1.....1.", ".11111..", "1.1.1.1."],
    };
    art[d.art].forEach((row, ry) => [...row].forEach((ch, rx) => { if (ch === "1") px(rx * 1.5, ry * 1.5, 1.5, 1.5); }));
    this.doodlePayload.lines = [`A little doodle: ${d.caption}.`, "Signed with a tiny smiley."];
  }

  private near(r: Rect) {
    const v = this.s.cameras.main.worldView;
    return v.right > t(r.x - 2) && v.x < t(r.x + r.w + 2) && v.bottom > t(r.y - 2) && v.y < t(r.y + r.h + 2);
  }

  /** dev: highlight every note spot */
  revealNotes(on: boolean) {
    this.revealRings.forEach((r) => r.destroy());
    this.revealRings = [];
    if (on) for (const n of this.notes) this.revealRings.push(this.s.add.image(n.x, n.y, "glow").setTint(0xfff07a).setAlpha(0.9).setDepth(4890));
  }

  noteSpots() {
    return this.notes.map((n) => ({ id: n.id, x: n.x, y: n.y }));
  }

  /** elevator panel: 1–3 reply with a line, 4 plays the Floor 4 tease */
  pressFloor(n: number): string | null {
    if (n !== 4) return ELEVATOR_LINES[n as 1 | 2 | 3] ?? null;
    if (this.elevatorBusy) return null;
    this.elevatorBusy = true;
    let floor = 3;
    sfx.uiClick();
    this.s.time.delayedCall(700, () => {
      floor = 4;
      this.elevatorDigit.setText(String(floor));
      sfx.coin(); // ding
      this.elevator.setTexture("elevator-1");
      this.s.time.delayedCall(220, () => {
        this.elevator.setTexture("elevator-2");
        this.h.speech(this.elevator.x, this.elevator.y - 30, "♪ ♪", 2600);
        this.h.notify("Floor 4 isn't ready yet… but it sounds fun up there.");
      });
      this.s.time.delayedCall(3220, () => {
        this.elevator.setTexture("elevator-1");
        this.s.time.delayedCall(220, () => {
          this.elevator.setTexture("elevator-0");
          this.elevatorDigit.setText("3");
          this.elevatorBusy = false;
        });
      });
    });
    return null;
  }

  update(time: number, player: Point) {
    const st = getPlayerState();
    // ---- lounge ----
    const L = COMMON_RECTS.lounge;
    const loungeOn = this.near(L);
    this.tv.setVisible(loungeOn);
    this.arcade.setVisible(loungeOn);
    this.insertCoin.setVisible(loungeOn && Math.floor(time / 600) % 2 === 0);
    if (loungeOn) {
      const ch = Math.floor(time / 8000) % TV_CHANNELS.length;
      const f = Math.floor(time / 250);
      const { x, y } = this.h.tvAt;
      this.tv.clear();
      TV_CHANNELS[ch]!.draw(this.tv, x - 36, y - 25, 72, 30, f);
      if (ch !== this.channel) {
        this.channel = ch;
        // the TV light follows the channel (swap = one darkness redraw every ~8s)
        if (this.tvLight) this.h.light({ ...this.tvLight.spec }).spec; // placeholder never used
      }
      // arcade attract: scrolling starfield on the cabinet screen
      const a = this.h.arcadeAt;
      this.arcade.clear();
      this.arcade.fillStyle(0x0d1020, 1).fillRect(a.x - 16, a.y - 16, 32, 24);
      for (let i = 0; i < 7; i++) {
        const sx = a.x - 16 + ((i * 11 + Math.floor(time / 90) * (1 + (i % 3))) % 32);
        this.arcade.fillStyle(i % 3 === 0 ? 0xf2d06b : 0xdfe7ff, 1).fillRect(Math.floor(sx / 2) * 2, a.y - 14 + i * 3, 2, 2);
      }
      const day = !this.h.isNight();
      for (const [i, m] of this.motes.entries()) {
        m.setVisible(day);
        if (!day) continue;
        const k = ((time + i * 1700) % 9000) / 9000;
        m.setPosition(Math.round((t(L.x + 1.5 + i * 0.6) + Math.sin(k * 6 + i) * 10) / 2) * 2, Math.round((t(L.y + 1) + k * t(4)) / 2) * 2).setAlpha(0.8 * (1 - k));
      }
    } else this.motes.forEach((m) => m.setVisible(false));

    // ---- kitchenette ----
    const K = COMMON_RECTS.kitchen;
    if (this.near(K)) {
      if (time > this.nextSteam) {
        this.nextSteam = time + 20000;
        this.kettleSteam.forEach((p, i) => {
          const c = this.h.counterAt;
          p.setPosition(c.x + 2 + (i - 1) * 4, c.y - 42).setVisible(false).setAlpha(1);
          for (let f = 0; f < 3; f++)
            this.s.time.delayedCall(i * 300 + f * 350, () => p.setTexture(`steam-${f}`).setVisible(true).setY(c.y - 42 - f * 6 - i * 2));
          this.s.time.delayedCall(i * 300 + 1200, () => p.setVisible(false));
        });
      }
      if (this.microCountdown < 0) {
        this.microText.setText("0:00").setVisible(Math.floor(time / 700) % 2 === 0);
        if (time > this.nextMicro) { this.nextMicro = time + 60000; this.microCountdown = 5; this.tickMicro(); }
      }
      // fridge hum: a 1px wobble every few seconds
      const hum = Math.floor(time / 120) % 30;
      this.h.kitchenFridge.x = this.fridgeBaseX + (hum === 0 ? 2 : hum === 1 ? -2 : 0);
    }

    // ---- study ----
    const S = COMMON_RECTS.study;
    const inStudy = player.x >= t(S.x) && player.x < t(S.x + S.w) && player.y >= t(S.y) && player.y < t(S.y + S.h);
    if (inStudy && !this.inStudy && !this.lampFlickered) {
      this.lampFlickered = true;
      const lamp = this.h.studyLamp;
      [0, 140, 260, 420].forEach((d, i) => this.s.time.delayedCall(d, () => lamp.setAlpha(i % 2 === 0 ? 0.45 : 1)));
    }
    if (!inStudy && this.inStudy) this.lampFlickered = false;
    this.inStudy = inStudy;
    if (this.near(S)) {
      const k = Math.floor(time / 300) % 20;
      this.pageSparkle.setVisible(k === 0 || k === 1).setScale(k === 0 ? 0.6 : 1);
    }

    // ---- notes ----
    const shimmer = Math.floor(time / 4000) % 1 === 0 && time % 4000 < 160;
    let nearest: string | null = null;
    for (const n of this.notes) {
      n.sprite.setTexture(shimmer ? "note-fold-1" : "note-fold-0").setAlpha(st.notesFound.includes(n.id) ? 0.55 : 1);
      if (Math.hypot(player.x - n.x, player.y - n.y) < T * 1.25) nearest = n.id;
    }
    if (nearest !== this.noteNear) { this.noteNear = nearest; this.h.onNoteSpot(nearest); }

    // ---- Lost & Found carry + delivery ----
    const date = todayKey();
    const item = lostItemForDate(date);
    const carrying = st.lostCarryDate === date && !!item.owner;
    this.carry.setVisible(carrying);
    if (carrying) {
      if (this.carryDate !== date) {
        this.carryDate = date;
        (this.carry.list[1] as Phaser.GameObjects.Rectangle).setFillStyle(item.color);
      }
      this.carry.setPosition(Math.round(player.x + 14), Math.round(player.y - 30 + (Math.floor(time / 500) % 2)));
      const res = item.owner ? this.h.residentSprite(item.owner) : null;
      if (res && res.visible && Math.hypot(res.x - player.x, res.y - player.y) < 48) {
        const done = playerActions.deliverLostItem(item.owner!);
        if (done) {
          this.h.speech(res.x, res.y - 40, done.thanks ?? "Thank you!", 4200);
          this.h.notify(`Returned ${done.name}`, "+1 heart · +5 coins");
        }
      }
    }
  }

  private tickMicro() {
    if (this.microCountdown < 0) return;
    this.microText.setVisible(true).setText(`0:0${this.microCountdown}`);
    if (this.microCountdown === 0) {
      this.microCountdown = -1;
      if (this.near(COMMON_RECTS.kitchen)) this.h.speech(this.microText.x, this.microText.y - 6, "ding!", 1600);
      return;
    }
    this.microCountdown--;
    this.s.time.delayedCall(1000, () => this.tickMicro());
  }
}
