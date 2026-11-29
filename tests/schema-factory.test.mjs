import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../module/data/models.mjs", import.meta.url), "utf8");

test("specialty ArrayField receives a fresh SchemaField instance", () => {
  assert.match(source, /const specialtyEntrySchema = \(\) => new SchemaField\(/);
  assert.match(source, /specialtyDetails:\s*new ArrayField\(specialtyEntrySchema\(\)\)/);
  assert.doesNotMatch(source, /const specialtyEntry\s*=\s*new SchemaField\(/);
});
