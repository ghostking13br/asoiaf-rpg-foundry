const ABILITY_LABELS = {
  agility:"Agilidade", animalHandling:"Lidar com Animais", athletics:"Atletismo",
  awareness:"Percepção", cunning:"Astúcia", deception:"Enganação", endurance:"Resistência",
  fighting:"Luta", healing:"Cura", knowledge:"Conhecimento", language:"Idioma",
  marksmanship:"Pontaria", persuasion:"Persuasão", status:"Status", stealth:"Furtividade",
  survival:"Sobrevivência", thievery:"Ladinagem", warfare:"Guerra", will:"Vontade"
};
const clamp = (value, min, max) => Math.min(max, Math.max(min, Number(value) || 0));

export class AsoiafActor extends Actor {
  getDerivedStats() {
    const get = key => Number(foundry.utils.getProperty(this.system, `abilities.${key}`) ?? 2);
    const specialties = Array.isArray(this.system.specialtyDetails) ? this.system.specialtyDetails : [];
    const armorItems = this.items.filter(item => item.type === "armor" && item.system.equipped);
    const weapons = this.items.filter(item => item.type === "weapon" && item.system.equipped);
    const wornArmor = [...armorItems].sort((a,b) => Number(b.system.armorRating || 0)-Number(a.system.armorRating || 0))[0];
    const armorRating = Number(wornArmor?.system.armorRating || 0);
    const armorPenalty = Number(wornArmor?.system.penalty || 0);
    const bulk = Number(wornArmor?.system.bulk || 0);
    const defensiveBonus = weapons.reduce((n,item)=>n+Number(item.system.defensiveBonus||0),0)
      + armorItems.reduce((n,item)=>n+Number(item.system.defensiveBonus||0),0);
    const injuries = this.items.filter(item=>item.type==="injury").length;
    const wounds = this.items.filter(item=>item.type==="wound").length;
    const runBonus = specialties.filter(s=>s.ability==="athletics" && String(s.name).toLowerCase()==="run")
      .reduce((n,s)=>Math.max(n,Number(s.rank||0)),0);
    const athletics = get("athletics");
    const moveBase = athletics <= 1 ? 3 : 4 + Math.floor(runBonus/2);
    const move = Math.max(1, moveBase - Math.floor(bulk/2));
    return {
      healthMax:get("endurance")*3, composureMax:get("will")*3,
      intrigueDefense:get("awareness")+get("cunning")+get("status"),
      combatDefense:get("agility")+athletics+get("awareness")+defensiveBonus-armorPenalty,
      armorRating, armorPenalty, armorBulk:bulk, defensiveBonus,
      passiveAwareness:get("awareness")*4, passiveWill:get("will")*4,
      move, sprint:Math.max(1,move*4-bulk), injuries, wounds,
      injuryModifier:-injuries, penaltyDice:wounds
    };
  }

  async rollAbility(ability, options = {}) {
    if (!Object.hasOwn(ABILITY_LABELS, ability)) throw new Error(`Habilidade desconhecida: ${ability}`);
    const rank = clamp(foundry.utils.getProperty(this.system, `abilities.${ability}`),1,7);
    const legacyBonus = clamp(foundry.utils.getProperty(this.system, `specialties.${ability}`),0,rank);
    const specialties = Array.isArray(this.system.specialtyDetails) ? this.system.specialtyDetails : [];
    const selected = options.specialtyId ? specialties.find(s=>s.id===options.specialtyId && s.ability===ability) : null;
    const specialtyBonus = selected ? clamp(selected.rank,0,rank) : legacyBonus;
    const bonusDice = Math.min(rank,specialtyBonus+clamp(options.bonusDice,0,7));
    const derived = this.getDerivedStats();
    const penaltyDice = derived.penaltyDice+clamp(options.penaltyDice,0,7);
    const keptDice = Math.max(0,rank-penaltyDice);
    const formula = keptDice>0 ? `${rank+bonusDice}d6kh${keptDice}` : "0";
    const roll = await new Roll(formula).evaluate();
    const modifier = Number(options.modifier||0)+derived.injuryModifier+(ability==="agility" ? -derived.armorPenalty : 0);
    const result = Number(roll.total||0)+modifier;
    const rawDifficulty = options.difficulty;
    const difficulty = rawDifficulty===undefined || rawDifficulty===null || rawDifficulty==="" || Number(rawDifficulty)<=0 ? null : Number(rawDifficulty);
    const success = difficulty===null ? null : result>=difficulty;
    const degrees = success ? 1+Math.floor((result-difficulty)/5) : 0;
    const label = ABILITY_LABELS[ability];
    const specialtyText = selected ? ` · ${selected.name} ${selected.rank}B` : (legacyBonus ? ` · ${legacyBonus}B legado` : "");
    const outcome = difficulty===null ? "Teste livre" : `Dificuldade ${difficulty}: ${success ? `sucesso (${degrees} grau(s))` : "falha"}`;
    const flavor = [
      `<strong>${this.name}</strong> — Teste de ${label}${specialtyText}`,
      `Dados de teste: ${rank} · Dados de bônus: ${bonusDice} · Dados de penalidade: ${penaltyDice}`,
      `Modificador final: ${modifier>=0?"+":""}${modifier} · Resultado: <strong>${result}</strong>`,
      outcome
    ].join("<br>");
    await roll.toMessage({ speaker:ChatMessage.getSpeaker({actor:this}), flavor,
      flags:{"asoiaf-rpg-foundry":{ability,result,difficulty,success,degrees}} });
    return {roll,result,difficulty,success,degrees};
  }

  async spendDestiny(mode="spend") {
    const available=Number(this.system.destiny||0);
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
    const current=Number(this.system.health.value||0), max=this.getDerivedStats().healthMax;
    const next=clamp(current+Number(amount),0,max);
    await this.update({"system.health.value":next,"system.health.max":max});
    return next;
  }
  async applyComposureChange(amount) {
    const current=Number(this.system.composure.value||0), max=this.getDerivedStats().composureMax;
    const next=clamp(current+Number(amount),0,max);
    await this.update({"system.composure.value":next,"system.composure.max":max});
    return next;
  }
}
export class AsoiafItem extends Item {}
