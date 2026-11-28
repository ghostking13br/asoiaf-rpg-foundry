const { api, sheets } = foundry.applications;
const HandlebarsActorSheet = api.HandlebarsApplicationMixin(sheets.ActorSheetV2);
const HandlebarsItemSheet = api.HandlebarsApplicationMixin(sheets.ItemSheetV2);

export class AsoiafActorSheet extends HandlebarsActorSheet {
  static DEFAULT_OPTIONS = {
    classes: ["asoiaf-rpg", "sheet", "actor"],
    position: { width: 900, height: 820 },
    window: { resizable: true }
  };
  static PARTS = { main: { template: "systems/asoiaf-rpg-foundry/templates/actor-sheet.hbs" } };

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    context.actor = this.actor;
    context.system = this.actor.system;
    context.isHouse = this.actor.type === "house";
    context.isCharacter = ["character", "npc"].includes(this.actor.type);
    context.abilities = Object.entries(CONFIG.ASOIAF.abilities).map(([key, label]) => ({ key, label, value: this.actor.system.abilities?.[key] ?? 0, specialty: this.actor.system.specialties?.[key] ?? "" }));
    context.items = this.actor.items.contents;
    return context;
  }

  _onRender(context, options) {
    super._onRender(context, options);
    this.element.addEventListener("click", async (event) => {
      const rollButton = event.target.closest("[data-roll-ability]");
      if (rollButton) return this.actor.rollAbility(rollButton.dataset.rollAbility);
      const deleteButton = event.target.closest("[data-delete-item]");
      if (deleteButton) return this.actor.deleteEmbeddedDocuments("Item", [deleteButton.dataset.deleteItem]);
      const healthButton = event.target.closest("[data-health-change]");
      if (healthButton) return this.actor.applyHealthChange(Number(healthButton.dataset.healthChange));
      const createButton = event.target.closest("[data-create-item]");
      if (createButton) {
        const type = createButton.dataset.createItem;
        const labels = { weapon: "Nova arma", armor: "Nova armadura", equipment: "Novo equipamento" };
        return this.actor.createEmbeddedDocuments("Item", [{ name: labels[type] ?? "Novo item", type }]);
      }
    });
    this.element.addEventListener("change", async (event) => {
      const field = event.target;
      if (field.name === "name") return this.actor.update({ name: field.value });
      if (!field.name?.startsWith("system.")) return;
      let value = field.type === "checkbox" ? field.checked : field.value;
      if (field.type === "number") value = Number(value);
      await this.actor.update({ [field.name]: value });
    });
  }
}

export class AsoiafItemSheet extends HandlebarsItemSheet {
  static DEFAULT_OPTIONS = { classes: ["asoiaf-rpg", "sheet", "item"], position: { width: 560, height: 640 }, window: { resizable: true } };
  static PARTS = { main: { template: "systems/asoiaf-rpg-foundry/templates/item-sheet.hbs" } };
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    context.item = this.item;
    context.system = this.item.system;
    return context;
  }
  _onRender(context, options) {
    super._onRender(context, options);
    this.element.addEventListener("change", async (event) => {
      const field = event.target;
      if (field.name === "name") return this.item.update({ name: field.value });
      if (!field.name?.startsWith("system.")) return;
      const value = field.type === "checkbox" ? field.checked : field.type === "number" ? Number(field.value) : field.value;
      await this.item.update({ [field.name]: value });
    });
  }
}
