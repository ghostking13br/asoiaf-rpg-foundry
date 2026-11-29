import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildTestPool, resolveTestResult, calculateDerivedStats, calculateCombatDamage, resolveIntrigueAction, ABILITY_KEYS } from "../module/rules.mjs";

test("SIFRP ability list contains 19 abilities",()=>assert.equal(ABILITY_KEYS.length,19));
test("bonus dice are rolled and lowest dice are dropped",()=>{
  assert.deepEqual(buildTestPool({rank:3,bonusDice:2}),{testDice:3,bonusDice:2,penaltyDice:0,keptDice:3,pool:5,formula:"5d6kh3"});
});
test("penalty dice cancel test dice after bonus dice are removed",()=>{
  assert.equal(buildTestPool({rank:4,bonusDice:2,penaltyDice:1}).formula,"6d6kh3");
});
test("bonus dice cannot exceed test dice",()=>{
  assert.equal(buildTestPool({rank:2,bonusDice:6}).formula,"4d6kh2");
});
test("all canceled test dice produce no retained dice",()=>{
  assert.equal(buildTestPool({rank:2,bonusDice:2,penaltyDice:2}).formula,"0");
});
test("difficulty 0 is treated as an unopposed roll",()=>{
  assert.deepEqual(resolveTestResult({diceTotal:12,difficulty:0}),{result:12,modifier:0,difficulty:null,success:null,degrees:0});
});
test("degrees of success increase for every five points above difficulty",()=>{
  assert.equal(resolveTestResult({diceTotal:17,difficulty:7}).degrees,3);
});
test("injuries reduce results and wounds add penalty dice separately",()=>{
  const result=resolveTestResult({diceTotal:15,injuryCount:2,armorPenalty:3,agilityTest:true});
  assert.equal(result.result,10);
});
test("derived combat and intrigue values use character abilities",()=>{
  const stats=calculateDerivedStats({abilities:{agility:3,athletics:4,awareness:3,cunning:4,status:5,will:4,endurance:4}});
  assert.equal(stats.combatDefense,10);
  assert.equal(stats.intrigueDefense,12);
  assert.equal(stats.healthMax,12);
  assert.equal(stats.composureMax,12);
});
test("equipped armor and shield modify combat statistics",()=>{
  const stats=calculateDerivedStats({
    abilities:{agility:3,athletics:4,awareness:3,cunning:2,status:2,will:2,endurance:3},
    armorItems:[{system:{equipped:true,armorRating:5,penalty:2,bulk:2,defensiveBonus:0}}],
    weapons:[{system:{equipped:true,defensiveBonus:2}}]
  });
  assert.equal(stats.combatDefense,10);
  assert.equal(stats.armorRating,5);
  assert.equal(stats.move,3);
});


test("specialty ArrayField receives a fresh DataField schema instance",()=>{
  const source = readFileSync(new URL("../module/data/models.mjs", import.meta.url), "utf8");
  assert.match(source, /const specialtyEntrySchema = \(\) => new SchemaField\(/);
  assert.match(source, /new ArrayField\(specialtyEntrySchema\(\)\)/);
  assert.doesNotMatch(source, /const specialtyEntry = new SchemaField\(/);
});

test("combat damage multiplies weapon base by degrees and subtracts armor",()=>{
  assert.deepEqual(calculateCombatDamage({damageRank:4,damageModifier:1,degrees:3,armorRating:4}),{baseDamage:5,degrees:3,rawDamage:15,armorRating:4,armorIgnored:0,effectiveArmor:4,damage:11});
});
test("piercing ignores armor up to its rating",()=>{
  const result=calculateCombatDamage({damageRank:3,degrees:2,armorRating:5,piercing:2});
  assert.equal(result.effectiveArmor,3); assert.equal(result.damage,3);
});
test("combat damage cannot become negative",()=>assert.equal(calculateCombatDamage({damageRank:1,degrees:1,armorRating:8}).damage,0));


test("manual defense modifiers are added without replacing derived bases",()=>{
  const stats=calculateDerivedStats({abilities:{agility:3,athletics:4,awareness:3,cunning:4,status:5},combatDefenseModifier:2,intrigueDefenseModifier:-1});
  assert.equal(stats.combatDefenseBase,10); assert.equal(stats.combatDefense,12);
  assert.equal(stats.intrigueDefenseBase,12); assert.equal(stats.intrigueDefense,11);
});
test("intrigue action deals configured composure impact per degree only on success",()=>{
  const success=resolveIntrigueAction({diceTotal:17,difficulty:7,impactPerDegree:2});
  assert.equal(success.degrees,3); assert.equal(success.composureDamage,6);
  const failure=resolveIntrigueAction({diceTotal:5,difficulty:10,impactPerDegree:2});
  assert.equal(failure.success,false); assert.equal(failure.composureDamage,0);
});
test("intrigue impact is clamped at zero",()=>assert.equal(resolveIntrigueAction({diceTotal:15,difficulty:5,impactPerDegree:-4}).composureDamage,0));
