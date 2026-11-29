import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = async path => readFile(new URL(path, import.meta.url), "utf8");

test("character model keeps a persistent House UUID and editable resource maxima", async () => {
  const source = await read("../module/data/models.mjs");
  assert.match(source, /houseUuid:\s*textField\(\)/);
  assert.match(source, /health:\s*new SchemaField\([\s\S]*?max:\s*new NumberField/);
  assert.match(source, /composure:\s*new SchemaField\([\s\S]*?max:\s*new NumberField/);
});

test("portrait and token pickers are wired to Foundry FilePicker", async () => {
  const template = await read("../templates/actor-sheet.hbs");
  const sheet = await read("../module/sheets.mjs");
  assert.match(template, /data-select-image="img"/);
  assert.match(template, /data-select-image="prototypeToken\.texture\.src"/);
  assert.match(template, /Retrato da ficha/);
  assert.match(template, /Imagem do token/);
  assert.match(sheet, /new FilePicker\(/);
  assert.match(sheet, /callback:async path=>/);
  assert.match(sheet, /await this\.actor\.update\(\{\[field\]:path\}\)/);
});

test("character sheet offers House Actor selection by UUID", async () => {
  const template = await read("../templates/actor-sheet.hbs");
  const sheet = await read("../module/sheets.mjs");
  assert.match(template, /name="system\.houseUuid" data-house-link/);
  assert.match(sheet, /candidate\.type === "house"/);
  assert.match(sheet, /fromUuid\(field\.value\)/);
});

test("opening the sheet does not overwrite current or maximum Health and Composure", async () => {
  const sheet = await read("../module/sheets.mjs");
  assert.match(sheet, /opening the sheet must never overwrite a player's current\/max resources/);
  assert.doesNotMatch(sheet, /resourceUpdate\["system\.(health|composure)\.max"\]/);
  const template = await read("../templates/actor-sheet.hbs");
  assert.match(template, /name="system\.health\.max"/);
  assert.match(template, /name="system\.composure\.max"/);
});

test("roll chat cards explain retained dice and evaluated formula", async () => {
  const documents = await read("../module/documents.mjs");
  const template = await read("../templates/actor-sheet.hbs");
  assert.match(documents, /Dados mantidos: \$\{pool\.keptDice\}/);
  assert.match(documents, /Fórmula rolada: \$\{pool\.formula\}/);
  assert.match(template, /Como ler a rolagem/);
});

test("character, NPC, and House templates share both independent image selectors", async () => {
  const template = await read("../templates/actor-sheet.hbs");
  assert.match(template, /data-select-image="img"/);
  assert.match(template, /data-select-image="prototypeToken\.texture\.src"/);
  assert.match(template, /#if isHouse/);
});
