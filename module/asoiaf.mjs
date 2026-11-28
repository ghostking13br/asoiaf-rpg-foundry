import {
  CharacterData, NPCData, HouseData, WeaponData, ArmorData, EquipmentData,
  QualityData, DrawbackData, InjuryData, WoundData
} from "./data/models.mjs";
import { AsoiafActor, AsoiafItem } from "./documents.mjs";
import { AsoiafActorSheet, AsoiafItemSheet } from "./sheets.mjs";

Hooks.once("init", () => {
  console.log("[ASOIAF RPG] Inicializando sistema comunitário v0.2.0.");
  CONFIG.Actor.documentClass = AsoiafActor;
  CONFIG.Item.documentClass = AsoiafItem;
  Object.assign(CONFIG.Actor.dataModels, {
    character: CharacterData, npc: NPCData, house: HouseData
  });
  Object.assign(CONFIG.Item.dataModels, {
    weapon: WeaponData, armor: ArmorData, equipment: EquipmentData,
    quality: QualityData, drawback: DrawbackData, injury: InjuryData, wound: WoundData
  });
  CONFIG.Actor.trackableAttributes = {
    character: { bar: ["health"], value: ["defense", "destiny"] },
    npc: { bar: ["health"], value: ["defense"] },
    house: { bar: [], value: ["defense","influence","lands","law","population","power","wealth"] }
  };
  CONFIG.ASOIAF = {
    abilities: {
      agility:"Agilidade",
      animalHandling:"Lidar com Animais",
      athletics:"Atletismo",
      awareness:"Percepção",
      cunning:"Astúcia",
      deception:"Enganação",
      endurance:"Resistência",
      fighting:"Luta",
      healing:"Cura",
      knowledge:"Conhecimento",
      language:"Idioma",
      marksmanship:"Pontaria",
      persuasion:"Persuasão",
      status:"Status",
      stealth:"Furtividade",
      survival:"Sobrevivência",
      thievery:"Ladinagem",
      warfare:"Guerra",
      will:"Vontade"
    }
  };
  const config = foundry.applications.apps.DocumentSheetConfig;
  config.registerSheet(Actor,"asoiaf-rpg",AsoiafActorSheet,{makeDefault:true});
  config.registerSheet(Item,"asoiaf-rpg",AsoiafItemSheet,{makeDefault:true});
});

Hooks.once("ready", () => {
  console.log(`[ASOIAF RPG] Sistema ${game.system.version} pronto para Foundry ${game.version}.`);
});
