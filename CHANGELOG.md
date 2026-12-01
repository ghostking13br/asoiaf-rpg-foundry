## [0.7.0] - Unreleased

### Added
- Added direct Edit actions for Qualities and Drawbacks in the character sheet; each opens its existing item sheet.
- Added practical guidance distinguishing general Persuasion/Deception tests from the simplified Influence action.
- Clarified that Injuries and Wounds are character conditions and are not dependent on an active Intrigue.
- Increased inventory thumbnails and improved the layout of item and record actions.

### Fixed
- Preserve sheet scroll position and the edited field focus/selection when actor fields or specialties are saved and the sheet rerenders.

### Notes
- Intrigue formulas and the Influence/Frustration procedure are intentionally unchanged pending review of the exact rulebook pages supplied by the user.

## [0.6.0] - 2026-11-29

### Added
- Expanded the character-sheet guide with explanations for core resources, defenses, derived values, tests, modifiers, and specialty selection.
- Added a step-by-step intrigue resolution guide with a worked Influence/Disposition/Frustration example.
- Clarified the meaning and limits of Frustration, including when accepted points are applied and how accumulated points affect social tests.
- Added contextual tooltips to important character resources and intrigue controls.
- Added item-sheet guidance for weapons, armor, qualities, drawbacks, injuries, and wounds, including which fields are currently automated.

### Changed
- Improved labels and help text to distinguish calculated values, editable values, and manual/narrator-managed rules.
- Documented that the current intrigue workflow is a simplified automation aid and does not replace full intrigue exchanges and techniques.

### Compatibility
- Foundry VTT 14; verified target remains 14.371.

## [0.5.0] - 2026-11-29

### Added
- Intrigue state tracking: active scene, defender disposition, and accumulated Frustration.
- Influence resolution based on ability rank × degrees of success, reduced by disposition and accepted Frustration.
- Frustration penalty dice on Persuasion and Deception tests while an intrigue is active; Frustration clears when the scene is ended.
- Defeat warning when Frustration exceeds Will.
- XP earned/spent/available tracking and a post-combat Health recovery control that leaves Injuries and Wounds untouched.
- Expanded sheet guidance clarifying modifiers, penalties, ranks, Composure, and Frustration.

### Changed
- Replaced the generic configurable Composure-per-degree intrigue shortcut with a basic rules-based Influence/Disposition/Frustration flow.
- Clarified that full turn/action economy, movement, range, injury/wound recovery, techniques and full intrigue exchanges remain manual or future work.

### Compatibility
- Foundry VTT 14; verified target remains 14.371.

# Changelog

## 0.4.0
- Add editable manual modifiers for Combat Defense and Intrigue Defense while preserving calculated base values.
- Add a first structured intrigue action workflow: social ability test against target Intrigue Defense, degrees of success, configurable Composure impact per degree, and automatic Composure updates.
- Add character-sheet controls for Persuasion, Deception, Status, and Cunning intrigue actions against a selected canvas target.
- Add regression tests for defense modifiers and intrigue resolution.
- Intrigue impact per degree is a table-configurable automation aid, not a hard-coded claim about every edition's official damage rules; full intrigue exchanges, influence, techniques, disposition, and maneuver economy remain future work.

## 0.3.0
- Add Agility-based initiative rolls with Quickness/Rapidez specialty and write results to the matching active Foundry combatant.
- Add targeted weapon attacks using Fighting or Marksmanship, weapon specialty, training requirement penalty dice, injuries, and wound penalty dice.
- Resolve damage as weapon base damage multiplied by degrees of success, reduced by target Armor Rating; support numeric Piercing values in weapon qualities.
- Apply remaining damage to target Health and publish a detailed chat card.
- Add combat controls to character/NPC sheets and unit tests for damage calculations.
- Turn economy, movement, range validation, tie-breaking, injury/wound mitigation, and special weapon qualities remain manual or planned.


## 0.2.3
- Fix portrait and token image selection in ApplicationV2 Actor sheets by explicitly opening Foundry V14 FilePicker and persisting selected paths.
- Add independent portrait and Prototype Token image selectors to character, NPC, and noble House sheets.
- Add explicit image-selection buttons as well as clickable previews.
- Add regression coverage for image picker handlers and House sheet controls.

## 0.2.2
- Add independent character portrait and prototype-token image selectors using Foundry Actor image fields.
- Add persistent Actor UUID linking between characters/NPCs and existing noble House Actors.
- Make current and maximum Health/Composure separately editable; opening a sheet no longer overwrites custom maxima or current values.
- Align new character resource maxima with default Endurance/Will attributes.
- Expand roll explanations in chat with retained dice and evaluated formula.
- Add contextual roll guidance and clarify legacy specialty bonus column.
- Preserve existing character and item data from 0.2.1.

## 0.2.1
- Fix Foundry V14 startup failure caused by reusing a parented DataField instance in the specialty ArrayField schema.
- Create a fresh specialty entry SchemaField whenever CharacterData defines its schema.
- Add a regression test to prevent reintroducing shared DataField instances.


## 0.2.0
- Expand the character model to the 19 abilities used by SIFRP/Chronicle.
- Add multiple named specialties per ability while preserving legacy specialty bonus fields from 0.1.x.
- Implement d6 ability tests with test dice, bonus dice, penalty dice, modifiers, target difficulty, and degrees of success.
- Add derived character statistics for Health, Composure, Intrigue Defense, Combat Defense, passive Awareness/Will, armor, movement, and sprint.
- Add spend, burn, and refresh tracking for Destiny Points.
- Add separate Drawback and Wound Item types.
- Expand weapon and armor data with combat-relevant properties.
- Expand noble house identity, lineage, allies, enemies, and domain notes.
- Improve responsive sheets, item editing, and pt-BR/en document type localization.
- Preserve legacy specialty fields and existing Actor/Item document types.

## 0.1.1
- Fix duplicated event listeners after repeated Actor and Item sheet renders.
- Prevent rapid repeated clicks from creating duplicate rolls or embedded Items.
- Check that an embedded Item still exists before attempting deletion.
- Add error handling and user-facing notifications for sheet actions and field saves.

## 0.1.0
- Initial Foundry VTT V14 community-system prototype.
- Character, NPC, and noble house Actor types.
- Weapon, armor, equipment, quality, and injury Item types.
- Basic ability rolls and embedded inventory creation.
