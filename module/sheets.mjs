const { api, sheets } = foundry.applications;
const HandlebarsActorSheet = api.HandlebarsApplicationMixin(sheets.ActorSheetV2);
const HandlebarsItemSheet = api.HandlebarsApplicationMixin(sheets.ItemSheetV2);

function replaceRenderListeners(application) {
  application._asoiafListenerController?.abort();
  application._asoiafListenerController = new AbortController();
  return application._asoiafListenerController.signal;
}
function isElement(target) { return target instanceof Element; }
function captureSheetPosition(application) {
  const root = application.element;
  const scrollables = [...root.querySelectorAll(".asoiaf-sheet, .window-content, [data-scrollable]")];
  const positions = scrollables.map((element, index) => ({ index, top: element.scrollTop, left: element.scrollLeft }));
  const active = root.contains(document.activeElement) ? document.activeElement : null;
  const focus = active ? {
    name: active.getAttribute("name"),
    specialtyIndex: active.dataset.specialtyIndex,
    specialtyField: active.dataset.specialtyField,
    selectionStart: typeof active.selectionStart === "number" ? active.selectionStart : null,
    selectionEnd: typeof active.selectionEnd === "number" ? active.selectionEnd : null
  } : null;
  return { positions, focus };
}
function restoreSheetPosition(application, snapshot) {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const root = application.element;
    const scrollables = [...root.querySelectorAll(".asoiaf-sheet, .window-content, [data-scrollable]")];
    for (const saved of snapshot.positions) {
      const element = scrollables[saved.index];
      if (element) { element.scrollTop = saved.top; element.scrollLeft = saved.left; }
    }
    if (snapshot.focus) {
      const selector = snapshot.focus.name
        ? `[name="${CSS.escape(snapshot.focus.name)}"]`
        : snapshot.focus.specialtyIndex !== undefined
          ? `[data-specialty-index="${CSS.escape(snapshot.focus.specialtyIndex)}"][data-specialty-field="${CSS.escape(snapshot.focus.specialtyField || "")}"]`
          : null;
      const field = selector ? root.querySelector(selector) : null;
      if (field) {
        field.focus({ preventScroll: true });
        if (snapshot.focus.selectionStart !== null && typeof field.setSelectionRange === "function") {
          field.setSelectionRange(snapshot.focus.selectionStart, snapshot.focus.selectionEnd);
        }
      }
    }
  }));
}
const clamp = (n,min,max) => Math.min(max,Math.max(min,Number(n)||0));

export class AsoiafActorSheet extends HandlebarsActorSheet {
  static DEFAULT_OPTIONS = {
    classes:["asoiaf-rpg","sheet","actor"],
    position:{width:1040,height:900},
    window:{resizable:true}
  };
  static PARTS = {main:{template:"systems/asoiaf-rpg-foundry/templates/actor-sheet.hbs"}};

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const actor = this.actor;
    const specialties = Array.isArray(actor.system.specialtyDetails) ? actor.system.specialtyDetails : [];
    context.actor = actor;
    context.system = actor.system;
    context.isHouse = actor.type === "house";
    context.isCharacter = ["character","npc"].includes(actor.type);
    context.derived = actor.getDerivedStats?.() ?? {};
    context.portraitImage = actor.img || "icons/svg/mystery-man.svg";
    context.tokenImage = actor.prototypeToken?.texture?.src || context.portraitImage;
    if (context.isCharacter) {
      // Max values are intentionally editable: attribute growth may increase them,
      // but opening the sheet must never overwrite a player's current/max resources.
      context.houseOptions = game.actors
        .filter(candidate => candidate.type === "house")
        .sort((a,b) => a.name.localeCompare(b.name, game.i18n.lang))
        .map(house => ({ uuid: house.uuid, name: house.name, selected: house.uuid === actor.system.houseUuid }));
      context.healthDerivedMax = context.derived.healthMax;
      context.experienceBalance = actor.getExperienceBalance?.() ?? {total:actor.system.experience||0,spent:actor.system.experienceSpent||0,available:0};
      context.composureDerivedMax = context.derived.composureMax;
    }
    context.abilities = Object.entries(CONFIG.ASOIAF.abilities).map(([key,label]) => ({
      key,label,
      value:actor.system.abilities?.[key] ?? 2,
      legacyBonus:actor.system.specialties?.[key] ?? 0,
      specialties:specialties.filter(entry=>entry.ability===key)
    }));
    context.abilityOptions = Object.entries(CONFIG.ASOIAF.abilities).map(([key,label])=>({key,label}));
    context.specialtyDetails = specialties.map((entry,index)=>({...entry,index}));
    context.items = actor.items.contents;
    context.inventoryItems = actor.items.filter(item=>["weapon","armor","equipment"].includes(item.type));
    context.weapons = actor.items.filter(item=>item.type==="weapon");
    context.equippedWeapons = actor.items.filter(item=>item.type==="weapon"&&item.system.equipped);
    context.armorItems = actor.items.filter(item=>item.type==="armor");
    context.equipment = actor.items.filter(item=>item.type==="equipment");
    context.qualities = actor.items.filter(item=>item.type==="quality");
    context.drawbacks = actor.items.filter(item=>item.type==="drawback");
    context.injuries = actor.items.filter(item=>item.type==="injury");
    context.wounds = actor.items.filter(item=>item.type==="wound");
    return context;
  }

  async _updateActorPreservingScroll(update) {
    const snapshot = captureSheetPosition(this);
    await this.actor.update(update);
    restoreSheetPosition(this, snapshot);
  }

  _onRender(context, options) {
    super._onRender(context,options);
    const signal=replaceRenderListeners(this);
    this.element.addEventListener("click",async event=>{
      if(!isElement(event.target)) return;
      const imageControl=event.target.closest("[data-select-image]");
      if(imageControl && this.element.contains(imageControl)) {
        event.preventDefault();
        const field=imageControl.dataset.selectImage;
        const allowedFields=new Set(["img","prototypeToken.texture.src"]);
        if(!allowedFields.has(field)) {
          ui.notifications.warn("Campo de imagem não permitido.");
          return;
        }
        const current=field==="img" ? this.actor.img : this.actor.prototypeToken?.texture?.src;
        try {
          new FilePicker({
            type:"image",
            current:current || "",
            callback:async path=>{
              try {
                await this.actor.update({[field]:path});
                ui.notifications.info(field==="img" ? "Retrato atualizado." : "Imagem do token atualizada.");
              } catch(error) {
                console.error("[ASOIAF RPG] Falha ao salvar imagem:",error);
                ui.notifications.error("Não foi possível salvar a imagem selecionada.");
              }
            }
          }).render(true);
        } catch(error) {
          console.error("[ASOIAF RPG] Não foi possível abrir o seletor de imagens:",error);
          ui.notifications.error("Não foi possível abrir o seletor de imagens do Foundry.");
        }
        return;
      }
      const button=event.target.closest("[data-combat-initiative],[data-combat-attack],[data-intrigue-action],[data-intrigue-start],[data-intrigue-end],[data-combat-recover],[data-roll-ability],[data-delete-item],[data-create-item],[data-add-specialty],[data-delete-specialty],[data-destiny-action],[data-open-item]");
      if(!button || !this.element.contains(button) || button.disabled || button.dataset.busy==="true") return;
      event.preventDefault();
      button.dataset.busy="true"; button.disabled=true;
      try {
        if(button.hasAttribute("data-intrigue-start")) {
          await this.actor.startIntrigue();
        } else if(button.hasAttribute("data-intrigue-end")) {
          await this.actor.endIntrigue();
        } else if(button.hasAttribute("data-combat-recover")) {
          await this.actor.applyHealthChange(Number(this.actor.system.health?.max||this.actor.getDerivedStats().healthMax));
          ui.notifications.info("Dano temporário de Saúde removido. Injúrias e Feridas permanecem.");
        } else if(button.hasAttribute("data-combat-initiative")) {
          await this.actor.rollCombatInitiative();
        } else if(button.hasAttribute("data-intrigue-action")) {
          const targetToken=[...game.user.targets][0];
          if(!targetToken?.actor) { ui.notifications.warn("Selecione um alvo no canvas antes de iniciar uma ação de intriga."); return; }
          const ability=button.dataset.intrigueAction;
          const acceptedFrustration=Number(this.element.querySelector("[name=acceptedFrustration]")?.value||0);
          await this.actor.rollIntrigueAction(targetToken.actor,ability,{acceptedFrustration});
        } else if(button.hasAttribute("data-combat-attack")) {
          const targetToken=[...game.user.targets][0];
          if(!targetToken?.actor) { ui.notifications.warn("Selecione um alvo no canvas do Foundry antes de atacar."); return; }
          await this.actor.rollCombatAttack(targetToken.actor,button.dataset.combatAttack);
        } else if(button.hasAttribute("data-open-item")) {
          const item=this.actor.items.get(button.dataset.openItem);
          if(item) item.sheet.render(true);
        } else if(button.hasAttribute("data-roll-ability")) {
          const ability=button.dataset.rollAbility;
          const selected=this.element.querySelector(`[data-specialty-for="${ability}"]`)?.value || null;
          const difficulty=this.element.querySelector("[name='testDifficulty']")?.value;
          const modifier=this.element.querySelector("[name='testModifier']")?.value;
          await this.actor.rollAbility(ability,{specialtyId:selected,difficulty:difficulty===""?null:difficulty,modifier});
        } else if(button.hasAttribute("data-delete-item")) {
          const id=button.dataset.deleteItem;
          if(this.actor.items.get(id)) await this.actor.deleteEmbeddedDocuments("Item",[id]);
          else ui.notifications.warn("Este item já foi removido ou não existe mais.");
        } else if(button.hasAttribute("data-create-item")) {
          const type=button.dataset.createItem;
          const labels={weapon:"Nova arma",armor:"Nova armadura",equipment:"Novo equipamento",quality:"Nova qualidade",drawback:"Novo defeito",injury:"Nova injúria",wound:"Nova ferida"};
          if(!Object.hasOwn(labels,type)) throw new Error("Tipo de item inválido.");
          await this.actor.createEmbeddedDocuments("Item",[{name:labels[type],type}]);
        } else if(button.hasAttribute("data-add-specialty")) {
          const ability=this.element.querySelector("[name='newSpecialtyAbility']")?.value;
          const name=this.element.querySelector("[name='newSpecialtyName']")?.value?.trim();
          const requested=Number(this.element.querySelector("[name='newSpecialtyRank']")?.value||1);
          if(!ability || !name) { ui.notifications.warn("Escolha uma habilidade e informe o nome da especialidade."); return; }
          const max=Number(foundry.utils.getProperty(this.actor.system,`abilities.${ability}`)||2);
          const list=[...(this.actor.system.specialtyDetails||[])];
          list.push({id:foundry.utils.randomID(),ability,name,rank:clamp(requested,1,max)});
          await this._updateActorPreservingScroll({"system.specialtyDetails":list});
        } else if(button.hasAttribute("data-delete-specialty")) {
          const id=button.dataset.deleteSpecialty;
          const list=(this.actor.system.specialtyDetails||[]).filter(entry=>entry.id!==id);
          await this._updateActorPreservingScroll({"system.specialtyDetails":list});
        } else if(button.hasAttribute("data-destiny-action")) {
          const mode=button.dataset.destinyAction;
          const prompts={
            spend:"Gastar 1 Ponto de Destino? O ponto ficará indisponível até ser recuperado pelo Narrador.",
            burn:"Queimar 1 Ponto de Destino? Esta perda é permanente.",
            invest:"Investir 1 Ponto de Destino em uma Qualidade? O ponto ficará indisponível até ser liberado pelo Narrador.",
            releaseInvested:"Liberar 1 Ponto de Destino investido?",
            refresh:"Recuperar os Pontos de Destino gastos? Faça isso somente após um objetivo de história."
          };
          if(window.confirm(prompts[mode]||"Confirmar ação?")) await this.actor.spendDestiny(mode);
        }
      } catch(error) {
        console.error("[ASOIAF RPG] Erro na ação da ficha:",error);
        ui.notifications.error("Não foi possível concluir a ação. Consulte o console (F12).");
      } finally {
        if(button.isConnected) { button.disabled=false; delete button.dataset.busy; }
      }
    },{signal});

    this.element.addEventListener("change",async event=>{
      if(!isElement(event.target)) return;
      const field=event.target;
      if(field.dataset.saving==="true") return;
      try {
        if(field.dataset.specialtyIndex!==undefined) {
          const index=Number(field.dataset.specialtyIndex);
          const key=field.dataset.specialtyField;
          const list=(this.actor.system.specialtyDetails||[]).map(entry=>({...entry}));
          if(!list[index] || !["name","rank"].includes(key)) return;
          list[index][key]=key==="rank"?clamp(field.value,1,7):field.value.trim();
          if(key==="rank") list[index].rank=Math.min(list[index].rank,Number(this.actor.system.abilities?.[list[index].ability]||2));
          await this._updateActorPreservingScroll({"system.specialtyDetails":list});
          return;
        }
        let update;
        if(field.dataset.houseLink !== undefined) {
          const linkedHouse = field.value ? await fromUuid(field.value) : null;
          if(field.value && (!linkedHouse || linkedHouse.type !== "house")) {
            ui.notifications.warn("A Casa selecionada não foi encontrada.");
            return;
          }
          update = {"system.houseUuid": field.value, "system.house": linkedHouse?.name || ""};
        }
        else if(field.name==="name") update={name:field.value};
        else if(field.name==="system.health.max") {
          const max=Math.max(1,Number(field.value)||1);
          const current=Math.min(Number(this.actor.system.health?.value||0),max);
          update={"system.health.max":max,"system.health.value":current};
        }
        else if(field.name==="system.composure.max") {
          const max=Math.max(1,Number(field.value)||1);
          const current=Math.min(Number(this.actor.system.composure?.value||0),max);
          update={"system.composure.max":max,"system.composure.value":current};
        }
        else if(field.name?.startsWith("system.")) {
          let value=field.type==="checkbox"?field.checked:field.value;
          if(field.type==="number") value=Number(value);
          update={[field.name]:value};
        } else return;
        field.dataset.saving="true";
        await this._updateActorPreservingScroll(update);
      } catch(error) {
        console.error("[ASOIAF RPG] Falha ao salvar campo:",error);
        ui.notifications.error("Não foi possível salvar este campo.");
      } finally { delete field.dataset.saving; }
    },{signal});
  }

  async _preClose(options) {
    this._asoiafListenerController?.abort();
    return super._preClose(options);
  }
}

export class AsoiafItemSheet extends HandlebarsItemSheet {
  static DEFAULT_OPTIONS={classes:["asoiaf-rpg","sheet","item"],position:{width:620,height:700},window:{resizable:true}};
  static PARTS={main:{template:"systems/asoiaf-rpg-foundry/templates/item-sheet.hbs"}};
  async _prepareContext(options) {
    const context=await super._prepareContext(options);
    context.item=this.item; context.system=this.item.system;
    return context;
  }
  async _updateItemPreservingScroll(update) {
    const snapshot = captureSheetPosition(this);
    await this.item.update(update);
    restoreSheetPosition(this, snapshot);
  }

  _onRender(context,options) {
    super._onRender(context,options);
    const signal=replaceRenderListeners(this);
    this.element.addEventListener("change",async event=>{
      if(!isElement(event.target)) return;
      const field=event.target;
      if(field.dataset.saving==="true") return;
      let update;
      if(field.name==="name") update={name:field.value};
      else if(field.name?.startsWith("system.")) {
        const value=field.type==="checkbox"?field.checked:field.type==="number"?Number(field.value):field.value;
        update={[field.name]:value};
      } else return;
      field.dataset.saving="true";
      try { await this._updateItemPreservingScroll(update); }
      catch(error) { console.error("[ASOIAF RPG] Falha ao salvar item:",error); ui.notifications.error("Não foi possível salvar este item."); }
      finally { delete field.dataset.saving; }
    },{signal});
  }
  async _preClose(options) {
    this._asoiafListenerController?.abort();
    return super._preClose(options);
  }
}
