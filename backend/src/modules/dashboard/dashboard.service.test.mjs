import test from "node:test";
import assert from "node:assert/strict";
import { resolveRange } from "./dashboard.service.js";

test("resolveRange accepts a valid inclusive date range", () => {
  const range = resolveRange("2026-12-01", "2026-12-24");
  assert.equal(range.from.toISOString().slice(0, 10), "2026-12-01");
  assert.equal(range.to.toISOString().slice(0, 10), "2026-12-24");
  assert.equal(range.key, "medium");
});

test("resolveRange rejects an impossible calendar date", () => {
  assert.throws(
    () => resolveRange("2026-02-31", "2026-03-10"),
    (error) => error.statusCode === 400 && error.message === "from must be a valid calendar date."
  );
});

test("resolveRange rejects a reversed date range", () => {
  assert.throws(
    () => resolveRange("2026-12-24", "2026-12-01"),
    (error) => error.statusCode === 400 && error.message === "from must be on or before to."
  );
});
