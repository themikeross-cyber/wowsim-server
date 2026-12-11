import assert from "node:assert/strict";
import test from "node:test";
import { foreverSlug, validateCharacterQuery } from "./character.js";

const midnight = { region: "us", game: "midnight", name: "Thrall" };

test("realm validation accepts Area 52 and still rejects invalid characters", () => {
  assert.equal(validateCharacterQuery({ ...midnight, realm: "area-52" }), "");
  assert.equal(validateCharacterQuery({ ...midnight, realm: "Area 52" }), "");
  assert.equal(validateCharacterQuery({ ...midnight, realm: "Area_52" }), "Invalid realm");
  assert.equal(validateCharacterQuery({ ...midnight, realm: "Area 52!" }), "Invalid realm");
  assert.equal(validateCharacterQuery({ ...midnight, realm: "Area 52", name: "Hero52" }), "Invalid name");
});

test("foreverSlug appends -forever once", () => {
  assert.equal(foreverSlug("Xaryu"), "xaryu-forever");
  assert.equal(foreverSlug("xaryu-forever"), "xaryu-forever");
  assert.equal(foreverSlug("Xaryu Forever"), "xaryu-forever");
});
