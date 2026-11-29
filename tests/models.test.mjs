import test from "node:test";
import assert from "node:assert/strict";

class MockDataField {
  #parent;

  set parent(value) {
    assert.equal(this.#parent, undefined, "a DataField instance cannot have more than one parent");
    this.#parent = value;
  }

  get parent() {
    return this.#parent;
  }
}

class MockNumberField extends MockDataField {}
class MockStringField extends MockDataField {}
class MockBooleanField extends MockDataField {}

class MockSchemaField extends MockDataField {
  constructor(fields) {
    super();
    this.fields = fields;
    for (const field of Object.values(fields)) field.parent = this;
  }
}

class MockArrayField extends MockDataField {
  constructor(element) {
    super();
    this.element = element;
    element.parent = this;
  }
}

globalThis.foundry = {
  data: { fields: {
    NumberField: MockNumberField,
    StringField: MockStringField,
    BooleanField: MockBooleanField,
    SchemaField: MockSchemaField,
    ArrayField: MockArrayField
  } },
  abstract: { TypeDataModel: class {} }
};

const models = await import("../module/data/models.mjs");

function assertFieldsAreFresh(value, seen = new Set()) {
  if (!(value instanceof MockDataField)) return;
  assert.equal(seen.has(value), false, "a DataField instance was reused within a schema");
  seen.add(value);
  if (value instanceof MockSchemaField) {
    for (const child of Object.values(value.fields)) assertFieldsAreFresh(child, seen);
  } else if (value instanceof MockArrayField) {
    assertFieldsAreFresh(value.element, seen);
  }
}

test("model schema definitions never reuse DataField instances", () => {
  for (const Model of Object.values(models)) {
    const first = Model.defineSchema();
    const second = Model.defineSchema();
    assertFieldsAreFresh(new MockSchemaField(first));
    assertFieldsAreFresh(new MockSchemaField(second));
  }
});

test("character, NPC, and specialty array schemas can be defined independently", () => {
  const character = models.CharacterData.defineSchema();
  const npc = models.NPCData.defineSchema();
  assert.notEqual(character.specialtyDetails, npc.specialtyDetails);
  assert.notEqual(character.specialtyDetails.element, npc.specialtyDetails.element);
  assertFieldsAreFresh(new MockSchemaField(character));
  assertFieldsAreFresh(new MockSchemaField(npc));
});

