import { expect, jest, test } from "@jest/globals";
import { default as attachProcedureToggleKey } from "../../../src/frontend/attach/procedure-toggle-key.mjs";

function event(key, extra = {}) {
  return { key, target: {}, preventDefault: jest.fn(), ...extra };
}

test("toggles SIDs and STARs with S outside editable elements", () => {
  let listener;
  const documentRef = {
    addEventListener: jest.fn((type, callback) => {
      listener = callback;
    }),
    removeEventListener: jest.fn(),
  };
  const toggleSid = jest.fn();
  const toggleStar = jest.fn();
  const detach = attachProcedureToggleKey(documentRef, toggleSid, toggleStar);
  for (const value of [
    event("x"),
    event("s", { ctrlKey: true }),
    event("S", { target: { tagName: "INPUT" } }),
    event("s", { target: { isContentEditable: true } }),
  ])
    listener(value);
  const accepted = event("S");
  listener(accepted);
  expect(toggleSid).toHaveBeenCalledTimes(1);
  expect(toggleStar).toHaveBeenCalledTimes(1);
  expect(accepted.preventDefault).toHaveBeenCalledTimes(1);
  detach();
  expect(documentRef.removeEventListener).toHaveBeenCalledWith("keydown", listener);
});

test("supports absent document listeners", () => {
  expect(() => attachProcedureToggleKey(null, jest.fn())()).not.toThrow();
});
