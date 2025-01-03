import { expect, test } from "vitest";
import { sum } from "../sum.js";

test("vitest is up and running", () => {
	expect(sum(1, 2)).toBe(3);
});
