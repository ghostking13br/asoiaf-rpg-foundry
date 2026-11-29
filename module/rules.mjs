export const ABILITY_KEYS = [
  "agility","animalHandling","athletics","awareness","cunning","deception",
  "endurance","fighting","healing","knowledge","language","marksmanship",
  "persuasion","status","stealth","survival","thievery","warfare","will"
];

const clamp = (value,min,max) => Math.min(max,Math.max(min,Number(value)||0));

export function buildTestPool({rank,bonusDice=0,penaltyDice=0}) {
  const testDice=clamp(rank,1,7);
  const bonus= Math.min(testDice,clamp(bonusDice,0,7));
  const penalties=clamp(penaltyDice,0,20);
  const keptDice=Math.max(0,testDice-penalties);
  return {
    testDice,
    bonusDice:bonus,
    penaltyDice:penalties,
    keptDice,
    pool:testDice+bonus,
    formula:keptDice>0 ? `${testDice+bonus}d6kh${keptDice}` : "0"
  };
}

export function resolveTestResult({diceTotal=0,modifier=0,injuryCount=0,armorPenalty=0,agilityTest=false,difficulty=null}) {
  const finalModifier=Number(modifier||0)-Math.max(0,Number(injuryCount||0))-(agilityTest?Math.max(0,Number(armorPenalty||0)):0);
  const result=Number(diceTotal||0)+finalModifier;
  if(difficulty===null || difficulty===undefined || difficulty==="" || Number(difficulty)<=0) {
    return {result,modifier:finalModifier,difficulty:null,success:null,degrees:0};
  }
  const target=Number(difficulty);
  const success=result>=target;
  return {result,modifier:finalModifier,difficulty:target,success,degrees:success?1+Math.floor((result-target)/5):0};
}

export function calculateDerivedStats({abilities={},specialties=[],armorItems=[],weapons=[],injuries=0,wounds=0,combatDefenseModifier=0,intrigueDefenseModifier=0}={}) {
  const get=key=>Number(abilities[key]??2);
  const wornArmor=[...armorItems].filter(item=>item?.system?.equipped)
    .sort((a,b)=>Number(b.system.armorRating||0)-Number(a.system.armorRating||0))[0];
  const armorRating=Number(wornArmor?.system?.armorRating||0);
  const armorPenalty=Number(wornArmor?.system?.penalty||0);
  const bulk=Number(wornArmor?.system?.bulk||0);
  const defensiveBonus=weapons.filter(item=>item?.system?.equipped).reduce((n,item)=>n+Number(item.system.defensiveBonus||0),0)
    +armorItems.filter(item=>item?.system?.equipped).reduce((n,item)=>n+Number(item.system.defensiveBonus||0),0);
  const runBonus=specialties.filter(s=>s.ability==="athletics"&&String(s.name).toLowerCase()==="run")
    .reduce((n,s)=>Math.max(n,Number(s.rank||0)),0);
  const athletics=get("athletics");
  const moveBase=athletics<=1?3:4+Math.floor(runBonus/2);
  const move=Math.max(1,moveBase-Math.floor(bulk/2));
  return {
    healthMax:get("endurance")*3,
    composureMax:get("will")*3,
    intrigueDefense:get("awareness")+get("cunning")+get("status")+Number(intrigueDefenseModifier||0),
    intrigueDefenseBase:get("awareness")+get("cunning")+get("status"),
    intrigueDefenseModifier:Number(intrigueDefenseModifier||0),
    combatDefense:get("agility")+athletics+get("awareness")+defensiveBonus-armorPenalty+Number(combatDefenseModifier||0),
    combatDefenseBase:get("agility")+athletics+get("awareness")+defensiveBonus-armorPenalty,
    combatDefenseModifier:Number(combatDefenseModifier||0),
    armorRating,armorPenalty,armorBulk:bulk,defensiveBonus,
    passiveAwareness:get("awareness")*4,
    passiveWill:get("will")*4,
    move,sprint:Math.max(1,move*4-bulk),
    injuries:Math.max(0,Number(injuries||0)),
    wounds:Math.max(0,Number(wounds||0)),
    injuryModifier:-Math.max(0,Number(injuries||0)),
    penaltyDice:Math.max(0,Number(wounds||0))
  };
}


/** Core SIFRP damage: weapon base multiplied by degrees, then reduced by Armor Rating. */
export function calculateCombatDamage({damageRank=0,damageModifier=0,degrees=0,armorRating=0,piercing=0}={}) {
  const rank=Math.max(0,Number(damageRank)||0), modifier=Number(damageModifier)||0;
  const successDegrees=Math.max(0,Math.floor(Number(degrees)||0));
  const rawDamage=Math.max(0,rank+modifier)*successDegrees;
  const armor=Math.max(0,Number(armorRating)||0);
  const armorIgnored=Math.min(armor,Math.max(0,Number(piercing)||0));
  const effectiveArmor=armor-armorIgnored;
  return {baseDamage:Math.max(0,rank+modifier),degrees:successDegrees,rawDamage,armorRating:armor,armorIgnored,effectiveArmor,damage:Math.max(0,rawDamage-effectiveArmor)};
}


/** Resolve a social/intrigue test against the target's Intrigue Defense. */
/** Influence and Frustration are separate from Composure loss. */
export function resolveIntrigueAction({diceTotal=0,modifier=0,injuryCount=0,penaltyDice=0,difficulty=0,abilityRank=1,disposition=0,will=1,currentFrustration=0,acceptedFrustration=0}={}) {
  const test=resolveTestResult({diceTotal,modifier,injuryCount,difficulty});
  const frustration=test.success?Math.max(0,Math.floor(Number(acceptedFrustration)||0)):0;
  const totalFrustration=Math.max(0,Math.floor(Number(currentFrustration)||0))+frustration;
  const influenceEarned=test.success?Math.max(0,Number(abilityRank)||0)*test.degrees:0;
  const dispositionReduction=Math.max(0,Number(disposition)||0);
  const frustrationReduction=frustration*Math.max(0,Number(will)||0);
  const influenceAfterDefense=Math.max(0,influenceEarned-dispositionReduction-frustrationReduction);
  return {
    ...test,
    influenceEarned,
    dispositionReduction,
    frustrationAccepted:frustration,
    frustrationReduction,
    influenceAfterDefense,
    composureDamage:influenceAfterDefense,
    totalFrustration,
    frustrationPenaltyDice:totalFrustration,
    defeatedByFrustration:totalFrustration>Math.max(0,Number(will)||0)
  };
}

export function calculateCombatTurnActions({major=1,minor=1,free=0}={}) {
  return {major:Math.max(0,Math.floor(Number(major)||0)),minor:Math.max(0,Math.floor(Number(minor)||0)),free:Math.max(0,Math.floor(Number(free)||0))};
}

export function calculateExperienceBalance(total=0,spent=0) {
  const earned=Math.max(0,Math.floor(Number(total)||0));
  const used=Math.max(0,Math.floor(Number(spent)||0));
  return {total:earned,spent:used,available:Math.max(0,earned-used),overSpent:used>earned};
}
