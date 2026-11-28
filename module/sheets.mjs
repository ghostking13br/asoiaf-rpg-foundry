const { api, sheets } = foundry.applications;
const HandlebarsActorSheet = api.HandlebarsApplicationMixin(sheets.ActorSheetV2);
const HandlebarsItemSheet = api.HandlebarsApplicationMixin(sheets.ItemSheetV2);

/**
 * ApplicationV2 re-renders the sheet contents repeatedly. Abort the previous
 * render's delegated listeners before registering listeners for the new DOM.
 * This prevents one click from being processed once per previous render.
 */
function replaceRenderListeners(application) {
  application._asoiafListenerController?.abort();
  application._asoiafListenerController = new AbortController();
  return application._asoiafListenerController.signal;
}

function isElement(target) {
  return target instanceof Element;
}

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
    context.abilities = Object.entries(CONFIG.ASOIAF.abilities).map(([key, label]) => ({
      key,
      label,
      value: this.actor.system.abilities?.[key] ?? 0,
      specialty: this.actor.system.specialties?.[key] ?? 0
    }));
    context.items = this.actor.items.contents;
    return context;
  }

  _onRender(context, options) {
    super._onRender(context, options);
    const signal = replaceRenderListeners(this);

    this.element.addEventListener("click", async (event) => {
      if (!isElement(event.target)) return;
      const button = event.target.closest(
        "[data-roll-ability], [data-delete-item], [data-health-change], [data-create-item]"
      );
      if (!button || !this.element.contains(button)) return;

      // Prevent rapid double-clicks while an asynchronous document operation runs.
      if (button.disabled || button.dataset.busy === "true") return;
      button.dataset.busy = "true";
      button.disabled = true;
      event.preventDefault();

      try {
        if (button.hasAttribute("data-roll-ability")) {
          await this.actor.rollAbility(button.dataset.rollAbility);
        } else if (button.hasAttribute("data-delete-item")) {
          const itemId = button.dataset.deleteItem;
          // A stale DOM element must not issue a second delete for a missing Item.
          if (this.actor.items.get(itemId)) {
            await this.actor.deleteEmbeddedDocuments("Item", [itemId]);
          } else {
            ui.notifications.warn("Este item já foi removido ou não existe mais.");
          }
        } else if (button.hasAttribute("data-health-change")) {
          await this.actor.applyHealthChange(Number(button.dataset.healthChange));
        } else if (button.hasAttribute("data-create-item")) {
          const type = button.dataset.createItem;
          const labels = { weapon: "Nova arma", armor: "Nova armadura", equipment: "Novo equipamento" };
          if (!Object.hasOwn(labels, type)) {
            ui.notifications.warn("Tipo de equipamento inválido.");
            return;
          }
          await this.actor.createEmbeddedDocuments("Item", [{ name: labels[type], type }]);
        }
      } catch (error) {
        console.error("[ASOIAF RPG] Falha ao executar ação da ficha:", error);
        ui.notifications.error("Não foi possível concluir a ação. Consulte o console (F12).");
      } finally {
        if (button.isConnected) {
          button.disabled = false;
          delete button.dataset.busy;
        }
      }
    }, { signal });

    this.element.addEventListener("change", async (event) => {
      if (!isElement(event.target)) return;
      const field = event.target;
      if (field.dataset.saving === "true") return;

      let update;
      if (field.name === "name") {
        update = { name: field.value };
      } else if (field.name?.startsWith("system.")) {
        let value = field.type === "checkbox" ? field.checked : field.value;
        if (field.type === "number") value = Number(value);
        update = { [field.name]: value };
      } else {
        return;
      }

      field.dataset.saving = "true";
      try {
        await this.actor.update(update);
      } catch (error) {
        console.error("[ASOIAF RPG] Falha ao salvar campo da ficha:", error);
        ui.notifications.error("Não foi possível salvar este campo.");
      } finally {
        delete field.dataset.saving;
      }
    }, { signal });
  }

  async _preClose(options) {
    this._asoiafListenerController?.abort();
    return super._preClose(options);
  }
}

export class AsoiafItemSheet extends HandlebarsItemSheet {
  static DEFAULT_OPTIONS = {
    classes: ["asoiaf-rpg", "sheet", "item"],
    position: { width: 560, height: 640 },
    window: { resizable: true }
  };
  static PARTS = { main: { template: "systems/asoiaf-rpg-foundry/templates/item-sheet.hbs" } };

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    context.item = this.item;
    context.system = this.item.system;
    return context;
  }

  _onRender(context, options) {
    super._onRender(context, options);
    const signal = replaceRenderListeners(this);

    this.element.addEventListener("change", async (event) => {
      if (!isElement(event.target)) return;
      const field = event.target;
      if (field.dataset.saving === "true") return;

      let update;
      if (field.name === "name") {
        update = { name: field.value };
      } else if (field.name?.startsWith("system.")) {
        const value = field.type === "checkbox"
          ? field.checked
          : field.type === "number" ? Number(field.value) : field.value;
        update = { [field.name]: value };
      } else {
        return;
      }

      field.dataset.saving = "true";
      try {
        await this.item.update(update);
      } catch (error) {
        console.error("[ASOIAF RPG] Falha ao salvar item:", error);
        ui.notifications.error("Não foi possível salvar este item.");
      } finally {
        delete field.dataset.saving;
      }
    }, { signal });
  }

  async _preClose(options) {
    this._asoiafListenerController?.abort();
    return super._preClose(options);
  }
}
