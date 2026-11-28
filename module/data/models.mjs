const { NumberField, StringField, BooleanField, SchemaField } = foundry.data.fields;

const statField = (initial = 2) => new NumberField({ required: true, integer: true, min: 0, max: 10, initial });
const textField = (initial = "") => new StringField({ required: true, blank: true, initial });
const houseStatField = (initial = 20) => new NumberField({ required: true, integer: true, min: 0, max: 100, initial });

export class CharacterData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const abilities = {};
    for (const key of ["agility", "athletics", "awareness", "cunning", "endurance", "fighting", "knowledge", "language", "marksmanship", "persuasion", "status", "stealth", "survival", "thievery", "warfare", "will"]) abilities[key] = statField(2);
    return {
      concept: textField(), house: textField(), title: textField(), age: new NumberField({ integer: true, min: 0, initial: 18 }), gender: textField(), description: textField(), biography: textField(),
      abilities: new SchemaField(abilities),
      specialties: new SchemaField({ agility: statField(0), athletics: statField(0), awareness: statField(0), cunning: statField(0), endurance: statField(0), fighting: statField(0), knowledge: statField(0), language: statField(0), marksmanship: statField(0), persuasion: statField(0), status: statField(0), stealth: statField(0), survival: statField(0), thievery: statField(0), warfare: statField(0), will: statField(0) }),
      health: new SchemaField({ value: new NumberField({ integer: true, min: 0, initial: 9 }), max: new NumberField({ integer: true, min: 1, initial: 9 }) }),
      composure: new SchemaField({ value: new NumberField({ integer: true, min: 0, initial: 9 }), max: new NumberField({ integer: true, min: 1, initial: 9 }) }),
      defense: new NumberField({ integer: true, min: 0, initial: 8 }), destiny: new NumberField({ integer: true, min: 0, initial: 3 }), experience: new NumberField({ integer: true, min: 0, initial: 0 }),
      notes: textField()
    };
  }
}

export class NPCData extends CharacterData {}

export class HouseData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      motto: textField(), seat: textField(), region: textField(), liege: textField(), sigil: textField(), history: textField(),
      defense: houseStatField(20), influence: houseStatField(20), lands: houseStatField(20), law: houseStatField(20), population: houseStatField(20), power: houseStatField(20), wealth: houseStatField(20),
      notes: textField()
    };
  }
}

class BaseItemData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return { description: textField(), quantity: new NumberField({ integer: true, min: 0, initial: 1 }), weight: new NumberField({ min: 0, initial: 0 }), price: new NumberField({ min: 0, initial: 0 }), equipped: new BooleanField({ initial: false }) };
  }
}
export class WeaponData extends BaseItemData {
  static defineSchema() { return { ...super.defineSchema(), damage: textField("1d6"), range: textField(), weaponGroup: textField(), qualities: textField() }; }
}
export class ArmorData extends BaseItemData {
  static defineSchema() { return { ...super.defineSchema(), armorRating: new NumberField({ integer: true, min: 0, initial: 0 }), penalty: new NumberField({ integer: true, min: 0, initial: 0 }) }; }
}
export class EquipmentData extends BaseItemData {}
export class QualityData extends BaseItemData { static defineSchema() { return { ...super.defineSchema(), category: textField(), benefit: textField() }; } }
export class InjuryData extends BaseItemData { static defineSchema() { return { ...super.defineSchema(), severity: textField("leve"), recovery: textField() }; } }
