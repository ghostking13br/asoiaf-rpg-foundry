export class AsoiafActor extends Actor {
  async rollAbility(ability) {
    const labels = CONFIG.ASOIAF.abilities;
    const rank = Number(foundry.utils.getProperty(this.system, `abilities.${ability}`) ?? 0);
    const bonus = Number(foundry.utils.getProperty(this.system, `specialties.${ability}`) ?? 0);
    const pool = Math.max(1, rank + bonus);
    const keep = Math.max(1, rank);
    const formula = `${pool}d6kh${keep}`;
    const roll = await new Roll(formula).evaluate();
    const label = labels[ability] ?? ability;
    await roll.toMessage({ speaker: ChatMessage.getSpeaker({ actor: this }), flavor: `${this.name} — ${label}: ${rank} dado(s) de habilidade + ${bonus} dado(s) de bônus; mantém ${keep}.` });
    return roll;
  }

  async applyHealthChange(amount) {
    const current = Number(this.system.health.value ?? 0);
    const max = Number(this.system.health.max ?? current);
    const next = Math.clamp(current + Number(amount), 0, max);
    await this.update({ "system.health.value": next });
    return next;
  }
}

export class AsoiafItem extends Item {}
