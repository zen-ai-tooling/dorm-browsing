import { expect, test } from "bun:test";
import { outdoorPoolColor } from "./lightColor";

const ch = (c: number) => [(c >> 16) & 255, (c >> 8) & 255, c & 255] as const;

test("outdoor pools land on orange, not lime", () => {
  for (const src of [0xff9a5c, 0xffd9a0]) {
    const [r, g, b] = ch(outdoorPoolColor(src));
    expect(r).toBeGreaterThanOrEqual(g * 1.25);
    expect(b).toBeLessThan(g);
    expect(b).toBeLessThan(r);
  }
});
