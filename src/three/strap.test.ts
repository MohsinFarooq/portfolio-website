import { createStrap, type Strap } from "./strap";

const run = (s: Strap, seconds: number) => {
  for (let i = 0; i < seconds * 240; i++) s.step(1 / 240);
};

test("springs back past its rest point, then settles", () => {
  const s = createStrap({ x: 0, y: 0 }, 5);
  s.hold({ x: 0, y: -3 });
  run(s, 0.5);
  expect(s.y).toBeLessThan(-2.8);
  s.hold(null);
  let highest = -9;
  for (let i = 0; i < 480; i++) {
    s.step(1 / 240);
    highest = Math.max(highest, s.y);
  }
  expect(highest).toBeGreaterThan(0.1);
  run(s, 8);
  expect(Math.hypot(s.x, s.y)).toBeLessThan(0.02);
});

test("never leaves the sides of the screen", () => {
  const s = createStrap({ x: 3, y: 0 }, 4);
  s.hold({ x: -3.9, y: -2 });
  run(s, 0.3);
  s.hold(null);
  for (let i = 0; i < 2000; i++) {
    s.step(1 / 240);
    expect(Math.abs(s.x)).toBeLessThan(6);
  }
});

test("a resize puts it back at its new resting place", () => {
  const s = createStrap({ x: 3, y: 0 }, 4);
  s.push(4);
  run(s, 0.2);
  s.resize({ x: 0, y: 1 }, 2, 1.5);
  expect([s.x, s.y]).toEqual([0, 1]);
});
