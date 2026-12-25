export interface Point {
  x: number;
  y: number;
}

/** From the clip to the middle of the card. */
export const CLIP_TO_CARD = 2.055;

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/**
 * An elastic strap. The clip (`x`, `y`) springs back to its resting place and
 * the card swings below it. `wall` is how far the card may go from the middle.
 */
export function createStrap(rest: Point, wall: number, length = 1.75) {
  let vx = 0;
  let vy = 0;
  let spin = 0;
  let held: Point | null = null;
  let grip: Point = { x: 0, y: CLIP_TO_CARD };

  const strap = {
    x: rest.x,
    y: rest.y,
    angle: 0,
    length,
    /** Where the strap hangs from. */
    anchor: { x: rest.x, y: rest.y + length },
    get speed() {
      return vx;
    },
    /** Pull towards a point, or let go with null. `at` is where on the card it is held. */
    hold(to: Point | null, at?: Point) {
      held = to;
      if (at) grip = at;
    },
    push(speed: number) {
      vx += speed;
    },
    resize(to: Point, newWall: number, newLength = length) {
      rest = to;
      wall = newWall;
      strap.length = length = newLength;
      strap.anchor = { x: to.x, y: to.y + newLength };
      strap.settle();
    },
    settle() {
      held = null;
      strap.x = rest.x;
      strap.y = rest.y;
      strap.angle = vx = vy = spin = 0;
    },
    step(dt: number) {
      if (held) {
        const goal = Math.atan2(held.x - strap.anchor.x, strap.anchor.y - held.y);
        spin += (Math.sin(goal - strap.angle) * 260 - spin * 26) * dt;
        strap.angle += spin * dt;
        const s = Math.sin(strap.angle);
        const c = Math.cos(strap.angle);
        const toX = held.x - (grip.x * c - grip.y * s) - CLIP_TO_CARD * s;
        const toY = held.y - (grip.x * s + grip.y * c) + CLIP_TO_CARD * c;
        const k = 1 - Math.exp(-28 * dt);
        strap.x += (toX - strap.x) * k;
        strap.y += (toY - strap.y) * k;
        vx = vy = 0;
        return;
      }
      const dx = strap.x - rest.x;
      const dy = strap.y - rest.y;
      const ax = -58 * dx - 2.1 * vx;
      const ay = -(dy > 0 ? 260 : 95) * dy - 3 * vy;
      vx += ax * dt;
      vy += ay * dt;
      strap.x += vx * dt;
      strap.y += vy * dt;
      const card = strap.x + CLIP_TO_CARD * Math.sin(strap.angle);
      if (Math.abs(card) > wall) {
        strap.x -= card - Math.sign(card) * wall;
        if (vx * card > 0) vx *= -0.45;
      }
      spin += (-46 * Math.sin(strap.angle) - clamp(ax, -70, 70) * 0.42 * Math.cos(strap.angle) - 2.4 * spin) * dt;
      strap.angle += spin * dt;
    },
  };
  return strap;
}

export type Strap = ReturnType<typeof createStrap>;
