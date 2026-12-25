import { bringToFront, sendToBack } from "./order";

test("a picked card comes to the front and the rest keep their order", () => {
  expect(bringToFront([0, 1, 2, 3], 2)).toEqual([2, 0, 1, 3]);
});

test("the front card goes to the back", () => {
  expect(sendToBack([2, 0, 1, 3])).toEqual([0, 1, 3, 2]);
});
