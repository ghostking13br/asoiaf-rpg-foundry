const {
  NumberField, StringField, BooleanField, SchemaField, ArrayField
} = foundry.data.fields;

const statField = (initial = 2) => new NumberField({ required: true, integer: true, min: 1, max: 7, initial });
const rankField = (initial = 0) => new NumberField({ required: true, integer: true, min: 0, max: 7, initial });
const textField = (initial = "") => new StringField({ required: true, blank: true, initial });
const houseStatField = (initial = 20) => new NumberField({ required: true, integer: true, min: 0, max: 100, initial });
const ABILITY_KEYS = ["agility","animalHandling","athletics","awareness","cunning","deception","endurance","fighting","healing","knowledge","language","marksmanship","persuasion","status","stealth","survival","thievery","warfare","will"];
const abilitySchema = () => Object.fromEntries(ABILITY_KEYS.map(key => [key, statField(2)]));
const legacySpecialtySchema = () => Object.fromEntries(ABILITY_KEYS.map(key => [key, rankField(0)]));
// DataField instances are parented by Foundry when schemas are assembled.
// Always return a fresh SchemaField for each ArrayField/model schema.
const specialtyEntrySchema = () => new SchemaField({
  id: new StringField({ required: true, initial: "" }),
  ability: new StringField({ required: true, initial: "athletics" }),
  name: new StringField({ required: true, blank: false, initial: "Nova especialidade" }),
  rank: rankField(1)
});

export class CharacterData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      concept: textField(), house: textField(), houseUuid: textField(), title: textField(),
      age: new NumberField({ integer: true, min: 0, initial: 18 }),
      gender: textField(), description: textField(), biography: textField(),
      abilities: new SchemaField(abilitySchema()),
      // Preserved for characters created in v0.1.x. New specialties use specialtyDetails.
      specialties: new SchemaField(legacySpecialtySchema()),
      specialtyDetails: new ArrayField(specialtyEntrySchema()),
      health: new SchemaField({
        value: new NumberField({ integer: true, min: 0, initial: 6 }),
        max: new NumberField({ integer: true, min: 1, initial: 6 })
      }),
      composure: new SchemaField({
        value: new NumberField({ integer: true, min: 0, initial: 6 }),
        max: new NumberField({ integer: true, min: 1, initial: 6 })
      }),
      defense: new NumberField({ integer: true, min: 0, initial: 8 }),
      combatDefenseModifier: new NumberField({ integer: true, initial: 0 }),
      intrigueDefenseModifier: new NumberField({ integer: true, initial: 0 }),
      destiny: new NumberField({ integer: true, min: 0, initial: 3 }),
      destinySpent: new NumberField({ integer: true, min: 0, initial: 0 }),
      destinyBurned: new NumberField({ integer: true, min: 0, initial: 0 }),
      experience: new NumberField({ integer: true, min: 0, initial: 0 }),
      experienceSpent: new NumberField({ integer: true, min: 0, initial: 0 }),
      destinyInvested: new NumberField({ integer: true, min: 0, initial: 0 }),
      intrigueFrustration: new NumberField({ integer: true, min: 0, initial: 0 }),
      intrigueDisposition: new NumberField({ integer: true, min: 1, max: 7, initial: 4 }),
      intrigueActive: new BooleanField({ initial: false }),
      notes: textField()
    };
  }
}
export class NPCData extends CharacterData {}

export class HouseData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      motto: textField(), seat: textField(), region: textField(), liege: textField(),
      sigil: textField(), houseType: textField("Casa nobre"), founding: textField(),
      founder: textField(), allies: textField(), enemies: textField(), history: textField(),
      defense: houseStatField(20), influence: houseStatField(20), lands: houseStatField(20),
      law: houseStatField(20), population: houseStatField(20), power: houseStatField(20),
      wealth: houseStatField(20), notes: textField()
    };
  }
}

class BaseItemData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      description: textField(),
      quantity: new NumberField({ integer: true, min: 0, initial: 1 }),
      weight: new NumberField({ min: 0, initial: 0 }),
      price: new NumberField({ min: 0, initial: 0 }),
      equipped: new BooleanField({ initial: false })
    };
  }
}
export class WeaponData extends BaseItemData {
  static defineSchema() {
    return {
      ...super.defineSchema(), damage: textField("Athletics"), damageAbility: textField("athletics"),
      damageModifier: new NumberField({ integer: true, initial: 0 }),
      range: textField(), rangeCategory: textField("melee"), weaponGroup: textField(),
      specialty: textField(), trainingBonusDice: rankField(0),
      defensiveBonus: new NumberField({ integer: true, min: 0, initial: 0 }),
      bulk: new NumberField({ integer: true, min: 0, initial: 0 }), qualities: textField()
    };
  }
}
export class ArmorData extends BaseItemData {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      armorRating: new NumberField({ integer: true, min: 0, initial: 0 }),
      penalty: new NumberField({ integer: true, min: 0, initial: 0 }),
      bulk: new NumberField({ integer: true, min: 0, initial: 0 }),
      defensiveBonus: new NumberField({ integer: true, min: 0, initial: 0 })
    };
  }
}
export class EquipmentData extends BaseItemData {}
export class QualityData extends BaseItemData {
  static defineSchema() {
    return { ...super.defineSchema(), category: textField(), benefit: textField(), destinyCost: new NumberField({ integer: true, min: 0, initial: 0 }) };
  }
}
export class DrawbackData extends BaseItemData {
  static defineSchema() {
    return { ...super.defineSchema(), category: textField(), effect: textField() };
  }
}
export class InjuryData extends BaseItemData {
  static defineSchema() {
    return { ...super.defineSchema(), severity: textField("leve"), recovery: textField(), recoveryDifficulty: new NumberField({ integer: true, min: 0, initial: 6 }) };
  }
}
export class WoundData extends BaseItemData {
  static defineSchema() {
    return { ...super.defineSchema(), location: textField(), recovery: textField(), recoveryDifficulty: new NumberField({ integer: true, min: 0, initial: 9 }) };
  }
}
