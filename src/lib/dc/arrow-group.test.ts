import assert from "node:assert/strict";
import test from "node:test";
import { arrowGroupMove, arrowGroupStop } from "./arrow-group";

// FEATURES F116: the group of one Tab stop of SPEC §9.1, which the comparison's
// bars and table rows use, and the pyramid's rows after F117. Keys are the
// ตำบล of the comparison by population.

const TAMBON = ["540604", "540603", "540601", "540602"];

test("Tab enters the group at the ตำบล picked; none picked, or one not in the group → the first", () => {
  assert.equal(arrowGroupStop(TAMBON, "540601"), "540601");
  assert.equal(arrowGroupStop(TAMBON, null), "540604");
  assert.equal(arrowGroupStop(TAMBON, "540607"), "540604");
});

test("an empty group has no Tab stop", () => {
  assert.equal(arrowGroupStop([], null), null);
});

test("↓ and → go to the next, ↑ and ← to the one before", () => {
  assert.equal(arrowGroupMove(TAMBON, "540603", "ArrowDown"), "540601");
  assert.equal(arrowGroupMove(TAMBON, "540603", "ArrowRight"), "540601");
  assert.equal(arrowGroupMove(TAMBON, "540603", "ArrowUp"), "540604");
  assert.equal(arrowGroupMove(TAMBON, "540603", "ArrowLeft"), "540604");
});

test("Home goes to the first, End to the last", () => {
  assert.equal(arrowGroupMove(TAMBON, "540601", "Home"), "540604");
  assert.equal(arrowGroupMove(TAMBON, "540603", "End"), "540602");
});

test("at either end an arrow stays put: no wrapping round", () => {
  assert.equal(arrowGroupMove(TAMBON, "540602", "ArrowDown"), "540602");
  assert.equal(arrowGroupMove(TAMBON, "540602", "ArrowRight"), "540602");
  assert.equal(arrowGroupMove(TAMBON, "540604", "ArrowUp"), "540604");
  assert.equal(arrowGroupMove(TAMBON, "540604", "ArrowLeft"), "540604");
});

test("Tab, Enter, Space and other keys are not the group's → null, so the page keeps them", () => {
  for (const key of ["Tab", "Enter", " ", "a", "PageDown"]) assert.equal(arrowGroupMove(TAMBON, "540603", key), null);
});

test("from a key not in the group → null", () => {
  assert.equal(arrowGroupMove(TAMBON, "540607", "ArrowDown"), null);
});
