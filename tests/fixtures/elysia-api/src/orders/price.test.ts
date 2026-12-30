import { expect, test } from "bun:test";
import { priceOf } from "./price";

test("a coupon cuts the price in half", () => {
  expect(priceOf(100, "HALF", "US", false, 1)).toBe(50);
});
