import { buildTestPool, resolveTestResult, calculateDerivedStats } from "./rules.mjs";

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
      armorItems, weapons, injuries, wounds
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
      penaltyDice:derived.penaltyDice+clamp(options.penaltyDice,0,7)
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
      `Dados de teste: ${pool.testDice} · Dados de bônus: ${pool.bonusDice} · Dados mantidos: ${pool.keptDice} · Dados de penalidade: ${pool.penaltyDice}`,\n      `Fórmula rolada: ${pool.formula}`,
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
