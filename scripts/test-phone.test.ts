import { test } from "node:test";
import assert from "node:assert/strict";
import { countries, isCompletePhone, placeholderFor, readPhone } from "../src/components/maintenance/phone";

test("offers every supported country", () => assert.ok(countries.length > 240));

test("drops the trunk zero and formats national input", () => {
  assert.deepEqual(readPhone("08012345678", "NG"), { country: "NG", value: "801 234 5678" });
  assert.equal(placeholderFor("NG"), "802 123 4567");
});

test("stops extra digits", () => assert.equal(readPhone("080123456789999", "NG").value, "801 234 5678"));

test("recognises international prefixes", () => {
  assert.equal(readPhone("+44 7400 123456", "NG").country, "GB");
  assert.equal(readPhone("00233231234567", "NG").country, "GH");
  assert.equal(readPhone("+1 506 234 5678", "NG").country, "CA");
});

test("keeps a partial prefix while it is being typed", () => {
  for (const partial of ["+", "+4", "0", "00"]) assert.equal(readPhone(partial, "NG").value, partial);
});

test("typing one key at a time reaches the same result", () => {
  let state = { country: "NG" as ReturnType<typeof readPhone>["country"], value: "" };
  for (const key of "+447400123456") state = readPhone(state.value + key, state.country);
  assert.equal(state.country, "GB");
  assert.equal(isCompletePhone(state.value, state.country), true);
});

test("rejects incomplete numbers", () => assert.equal(isCompletePhone("801 234", "NG"), false));
