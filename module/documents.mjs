import { buildTestPool, resolveTestResult, calculateDerivedStats, calculateCombatDamage, resolveIntrigueAction, calculateExperienceBalance } from "./rules.mjs";

const ABILITY_LABELS = {
  agility:"Agilidade", animalHandling:"Lidar com Animais", athletics:"Atletismo",
  awareness:"Percepção", cunning:"Astúcia", deception:"Enganação", endurance:"Resistência",
  fighting:"Luta", healing:"Cura", knowledge:"Conhecimento", language:"Idioma",
  marksmanship:"Pontaria", persuasion:"Persuasão", status:"Status", stealth:"Furtividade",
  survival:"Sobrevivência", thievery:"Ladinagem", warfare:"Guerra", will:"Vontade"
};
const clamp=(value,min,max)=>Math.min(max,Math.max(min,Number(value)||0));

export class AsoiafActor extends Actor {
  getDerivedStats() {
    const armorItems=this.items.filter(item=>item.type==="armor");
    const weapons=this.items.filter(item=>item.type==="weapon");
    const injuries=this.items.filter(item=>item.type==="injury").length;
    const wounds=this.items.filter(item=>item.type==="wound").length;
    return calculateDerivedStats({
      abilities:this.system.abilities||{},
      specialties:Array.isArray(this.system.specialtyDetails)?this.system.specialtyDetails:[],
      armorItems, weapons, injuries, wounds,
      combatDefenseModifier:this.system.combatDefenseModifier,
      intrigueDefenseModifier:this.system.intrigueDefenseModifier
    });
  }

  async rollAbility(ability,options={}) {
    if(!Object.hasOwn(ABILITY_LABELS,ability)) throw new Error(`Habilidade desconhecida: ${ability}`);
    const rank=clamp(foundry.utils.getProperty(this.system,`abilities.${ability}`),1,7);
    const legacyBonus=clamp(foundry.utils.getProperty(this.system,`specialties.${ability}`),0,rank);
    const specialties=Array.isArray(this.system.specialtyDetails)?this.system.specialtyDetails:[];
    const selected=options.specialtyId?specialties.find(s=>s.id===options.specialtyId&&s.ability===ability):null;
    const specialtyBonus=selected?clamp(selected.rank,0,rank):legacyBonus;
    const derived=this.getDerivedStats();
    const pool=buildTestPool({
      rank,
      bonusDice:specialtyBonus+clamp(options.bonusDice,0,7),
      penaltyDice:derived.penaltyDice+((["persuasion","deception"].includes(ability)&&this.system.intrigueActive)?Number(this.system.intrigueFrustration||0):0)+clamp(options.penaltyDice,0,7)
    });
    const roll=await new Roll(pool.formula).evaluate();
    const resolution=resolveTestResult({
      diceTotal:roll.total,
      modifier:options.modifier,
      injuryCount:derived.injuries,
      armorPenalty:derived.armorPenalty,
      agilityTest:ability==="agility",
      difficulty:options.difficulty
    });
    const label=ABILITY_LABELS[ability];
    const specialtyText=selected?` · ${selected.name} ${selected.rank}B`:(legacyBonus?` · ${legacyBonus}B legado`:"");
    const outcome=resolution.difficulty===null?"Teste livre":`Dificuldade ${resolution.difficulty}: ${resolution.success?`sucesso (${resolution.degrees} grau(s))`:"falha"}`;
    const flavor=[
      `<strong>${this.name}</strong> — Teste de ${label}${specialtyText}`,
      `Dados de teste: ${pool.testDice} · Dados de bônus: ${pool.bonusDice} · Dados mantidos: ${pool.keptDice} · Dados de penalidade: ${pool.penaltyDice}`,
      (["persuasion","deception"].includes(ability)&&this.system.intrigueActive)?`Frustração durante a intriga: ${this.system.intrigueFrustration||0} dado(s) de penalidade`:"",
      `Fórmula rolada: ${pool.formula}`,
      `Modificador final: ${resolution.modifier>=0?"+":""}${resolution.modifier} · Resultado: <strong>${resolution.result}</strong>`,
      outcome
    ].join("<br>");
    await roll.toMessage({
      speaker:ChatMessage.getSpeaker({actor:this}),
      flavor,
      flags:{"asoiaf-rpg-foundry":{ability,...resolution,formula:pool.formula}}
    });
    return {roll,...resolution,pool};
  }


  async rollCombatInitiative() {
    const specialties=Array.isArray(this.system.specialtyDetails)?this.system.specialtyDetails:[];
    const quickness=specialties.find(entry=>entry.ability==="agility"&&["quickness","rapidez"].includes(String(entry.name).toLowerCase()));
    const result=await this.rollAbility("agility",{specialtyId:quickness?.id||null});
    if(!game.combat) { ui.notifications.warn("Inicie um combate no painel de Combate antes de registrar a iniciativa."); return result; }
    const combatant=game.combat.combatants.find(entry=>entry.actorId===this.id);
    if(!combatant) { ui.notifications.warn("Adicione o token deste personagem ao encontro antes de rolar iniciativa."); return result; }
    await combatant.update({initiative:result.result});
    ui.notifications.info(`Iniciativa de ${this.name}: ${result.result}.`);
    return result;
  }

  async rollCombatAttack(target,weaponId) {
    const weapon=this.items.get(weaponId);
    if(!weapon||weapon.type!=="weapon") throw new Error("Selecione uma arma válida.");
    if(!target || typeof target.applyHealthChange!=="function") { ui.notifications.warn("O alvo precisa ser um personagem deste sistema."); return null; }
    if(!target.isOwner&&!game.user.isGM) { ui.notifications.warn("Você não tem permissão para aplicar dano a este alvo."); return null; }
    const range=String(weapon.system.rangeCategory||"melee").toLowerCase();
    const attackAbility=/ranged|range|dist[aâ]ncia|marksmanship|long|close/.test(range)?"marksmanship":"fighting";
    const rank=clamp(foundry.utils.getProperty(this.system,`abilities.${attackAbility}`),1,7);
    const specialties=Array.isArray(this.system.specialtyDetails)?this.system.specialtyDetails:[];
    const specialtyName=String(weapon.system.specialty||"").trim().toLowerCase();
    const selected=specialtyName?specialties.find(entry=>entry.ability===attackAbility&&String(entry.name).toLowerCase()===specialtyName):null;
    const specialtyRank=selected?clamp(selected.rank,0,rank):clamp(foundry.utils.getProperty(this.system,`specialties.${attackAbility}`),0,rank);
    const trainingRequired=clamp(weapon.system.trainingBonusDice,0,7);
    const trainingPenalty=Math.max(0,trainingRequired-specialtyRank);
    const derived=this.getDerivedStats();
    const pool=buildTestPool({rank,bonusDice:specialtyRank,penaltyDice:derived.penaltyDice+trainingPenalty});
    const targetDerived=target.getDerivedStats?.()||{};
    const targetDefense=Number(targetDerived.combatDefense??target.system.defense??0);
    const roll=await new Roll(pool.formula).evaluate();
    const resolution=resolveTestResult({diceTotal:roll.total,injuryCount:derived.injuries,difficulty:targetDefense});
    const piercingMatch=String(weapon.system.qualities||"").match(/piercing\s*(\d+)/i);
    const damage=resolution.success?calculateCombatDamage({
      damageRank:foundry.utils.getProperty(this.system,`abilities.${weapon.system.damageAbility||"athletics"}`)??2,
      damageModifier:weapon.system.damageModifier,degrees:resolution.degrees,
      armorRating:targetDerived.armorRating||0,piercing:piercingMatch?Number(piercingMatch[1]):0
    }):calculateCombatDamage({});
    if(damage.damage>0) await target.applyHealthChange(-damage.damage);
    const health=target.system.health?.value??"—";
    const flavor=[
      `<strong>${this.name}</strong> ataca <strong>${target.name}</strong> com ${weapon.name}.`,
      `Teste: ${attackAbility==="fighting"?"Luta":"Pontaria"} · ${pool.formula} · Penalidades: ${pool.penaltyDice}`,
      `Resultado: <strong>${resolution.result}</strong> contra Defesa ${targetDefense}.`,
      resolution.success?`Acerto: ${resolution.degrees} grau(s) de sucesso.`:"Ataque não superou a Defesa em Combate.",
      `Dano: ${damage.baseDamage} × ${damage.degrees} = ${damage.rawDamage}; Armadura efetiva: ${damage.effectiveArmor}; aplicado: <strong>${damage.damage}</strong>.`,
      `Saúde restante de ${target.name}: <strong>${health}</strong>.`
    ].join("<br>");
    await roll.toMessage({speaker:ChatMessage.getSpeaker({actor:this}),flavor,flags:{"asoiaf-rpg-foundry":{combat:true,attacker:this.uuid,target:target.uuid,weapon:weapon.id,...resolution,...damage}}});
    return {roll,...resolution,pool,damage,target};
  }

  async startIntrigue() {
    await this.update({"system.intrigueActive":true,"system.intrigueFrustration":0});
    ui.notifications.info(`Intriga iniciada para ${this.name}. A Frustração será removida ao encerrá-la.`);
  }

  async endIntrigue() {
    await this.update({"system.intrigueActive":false,"system.intrigueFrustration":0});
    ui.notifications.info(`Intriga encerrada para ${this.name}; Frustração removida.`);
  }

  async acceptIntrigueFrustration(amount=1) {
    const current=Math.max(0,Number(this.system.intrigueFrustration||0));
    const next=current+clamp(amount,1,7);
    await this.update({"system.intrigueActive":true,"system.intrigueFrustration":next});
    const will=Number(this.system.abilities?.will||2);
    if(next>will) ui.notifications.warn(`${this.name} excedeu Vontade em Frustração e foi derrotado na intriga.`);
    return next;
  }

  async rollIntrigueAction(target,ability="persuasion",options={}) {
    const allowed=["persuasion","deception"];
    if(!allowed.includes(ability)) throw new Error("Ação de Influência usa Persuasão ou Enganação.");
    if(!target || typeof target.applyComposureChange!=="function") { ui.notifications.warn("O alvo precisa ser um personagem deste sistema."); return null; }
    if(!target.isOwner&&!game.user.isGM) { ui.notifications.warn("Você não tem permissão para aplicar Compostura a este alvo."); return null; }
    const rank=clamp(foundry.utils.getProperty(this.system,`abilities.${ability}`),1,7);
    const specialties=Array.isArray(this.system.specialtyDetails)?this.system.specialtyDetails:[];
    const selected=options.specialtyId?specialties.find(entry=>entry.id===options.specialtyId&&entry.ability===ability):null;
    const specialtyRank=selected?clamp(selected.rank,0,rank):clamp(this.system.specialties?.[ability],0,rank);
    const derived=this.getDerivedStats();
    const frustration=this.system.intrigueActive?Math.max(0,Number(this.system.intrigueFrustration||0)):0;
    const pool=buildTestPool({rank,bonusDice:specialtyRank,penaltyDice:derived.penaltyDice+frustration});
    const targetDerived=target.getDerivedStats?.()||{};
    const targetDefense=Number(targetDerived.intrigueDefense??target.system.defense??0);
    const roll=await new Roll(pool.formula).evaluate();
    const result=resolveIntrigueAction({
      diceTotal:roll.total,injuryCount:derived.injuries,difficulty:targetDefense,
      abilityRank:rank,disposition:Number(target.system.intrigueDisposition||4),
      will:Number(target.system.abilities?.will||2),currentFrustration:Number(target.system.intrigueFrustration||0),acceptedFrustration:options.acceptedFrustration||0
    });
    if(result.composureDamage>0) await target.applyComposureChange(-result.composureDamage);
    if(result.frustrationAccepted>0) await target.acceptIntrigueFrustration(result.frustrationAccepted);
    const remaining=target.system.composure?.value??"—";
    const flavor=[
      `<strong>${this.name}</strong> tenta influenciar <strong>${target.name}</strong> usando ${ABILITY_LABELS[ability]}.`,
      `Teste: ${pool.formula} · Penalidade por Frustração: ${frustration}D · Resultado: <strong>${result.result}</strong> contra Defesa em Intriga ${targetDefense}.`,
      result.success?`Influência gerada: ${result.influenceEarned}. Disposição absorve: ${result.dispositionReduction}. Frustração aceita: ${result.frustrationAccepted} (reduz ${result.frustrationReduction}). Perda de Compostura: <strong>${result.composureDamage}</strong>.`:"Falha: nenhuma Influência aplicada.",
      `Compostura restante de ${target.name}: <strong>${remaining}</strong>.`,
      result.defeatedByFrustration?`<strong>${target.name} foi derrotado por exceder sua Vontade em Frustração.</strong>`:""
    ].join("<br>");
    await roll.toMessage({speaker:ChatMessage.getSpeaker({actor:this}),flavor,flags:{"asoiaf-rpg-foundry":{intrigue:true,attacker:this.uuid,target:target.uuid,...result}}});
    return {roll,...result,pool,target};
  }

  getExperienceBalance() {
    return calculateExperienceBalance(this.system.experience,this.system.experienceSpent);
  }

  async spendDestiny(mode="spend") {
    const available=Number(this.system.destiny||0);
    if(mode==="invest") {
      if(available<=0) { ui.notifications.warn("Sem Pontos de Destino disponíveis para investir."); return false; }
      await this.update({"system.destiny":available-1,"system.destinyInvested":Number(this.system.destinyInvested||0)+1});
      return true;
    }
    if(mode==="releaseInvested") {
      const invested=Number(this.system.destinyInvested||0);
      if(invested<=0) return false;
      await this.update({"system.destiny":available+1,"system.destinyInvested":invested-1});
      return true;
    }
    if(mode==="refresh") {
      const spent=Number(this.system.destinySpent||0);
      await this.update({"system.destiny":available+spent,"system.destinySpent":0});
      return true;
    }
    if(available<=0) { ui.notifications.warn("Sem Pontos de Destino disponíveis."); return false; }
    if(mode==="spend") {
      await this.update({"system.destiny":available-1,"system.destinySpent":Number(this.system.destinySpent||0)+1});
      ui.notifications.info("Ponto de Destino gasto; a recuperação depende de um objetivo de história e do Narrador.");
      return true;
    }
    if(mode==="burn") {
      await this.update({"system.destiny":available-1,"system.destinyBurned":Number(this.system.destinyBurned||0)+1});
      ui.notifications.warn("Ponto de Destino queimado permanentemente.");
      return true;
    }
    return false;
  }

  async applyHealthChange(amount) {
    const current=Number(this.system.health.value||0),max=Math.max(1,Number(this.system.health.max||this.getDerivedStats().healthMax));
    const next=clamp(current+Number(amount),0,max);
    await this.update({"system.health.value":next});
    return next;
  }
  async applyComposureChange(amount) {
    const current=Number(this.system.composure.value||0),max=Math.max(1,Number(this.system.composure.max||this.getDerivedStats().composureMax));
    const next=clamp(current+Number(amount),0,max);
    await this.update({"system.composure.value":next});
    return next;
  }
}
export class AsoiafItem extends Item {}
