## La Guerrière
# The Warrior
### Changed
- The Warrior is now a **woman**: new armored model, new two-handed sword that spins in place of the light blade.
- She wields **two swords**, one in each hand, in the menu as in a run; during the whirlwind she spins crouched, legs apart, taking small steps around her supporting foot (inspired by the Cyclone of Path of Exile 2).
- The whirlwind leaves glowing threads of wind behind the blades, to convey speed.
- The weapons levitating around the survivor are twice as large.
- Her color variants no longer repaint her whole body: only the pauldrons, bracers, belt, fabric and knee guards.

## Nouveaux territoires, tourbillon et progression sans fin
# New territories, whirlwind and endless progression
### Added
- **River Plain**, a new territory: the rivers can only be crossed by the bridges, and enemies go around them to reach you. They appear on the minimap. Temporary scenery.
- **Stone Passes**, a new mountain territory: trails between the cliffs, crevasses to cross by bridges, dead ends wide enough to turn around.
- Weapons unlocked during a run float around the survivor and turn toward their target.
- The Forge gains upgrades with no maximum rank: "Eternal Blade", "Eternal Rampart" and, at the end of each branch, +4% damage per rank (the price doubles with each rank).
- Crew: drag with the mouse to rotate the survivor on the pedestal.
- Settings > Graphics: "Show FPS" switch.
### Changed
- **The Warrior no longer stops**: the sword spins continuously, and attack speed makes it spin faster.
- The "fire rate" is now called **attack speed** (shots, spells and whirlwind).
- No more solar systems: planets are conquered one by one, each harder than the last, endlessly.
- A planet now requires 6 territories; those already conquered stay that way.
- A gentler start: fewer, slower and less dangerous enemies, more experience. A basic enemy no longer dies in a single hit.
### Fixed
- Survivors are much less dark, and the four new ones are twice as large during a run.
- The Artificer finally holds the plasma cannon the right way round.
- The Technomancer's staff stays head first while running.

## Nouveaux personnages et armes en main
# New characters and weapons in hand
### Added
- New models for the Scout, the Artificer, the Technomancer and the Warrior, with their animations.
- Weapons visible in hand: rifle (Recruit), spear (Scout), plasma cannon (Artificer), electric staff (Technomancer).
- Menu: front light on the survivor.
### Fixed
- Crew: long names no longer overflow the card.

## Parametres : onglet Son
# Settings: Sound tab
- Interface: centered text and side margin (14 px) on all menu cards (save titles and lines reduced to fit in the card) (survivors, territories, saves) and a wider margin on the status plate: the text no longer touches the corners of the frame.
- Interface: large titles (>= 28 pt) move to Cinzel Decorative like the mock-up (title, menu, names); inner margins of the WEAPON and SAVE plates (the text no longer touches the corners).
- Hub: the player appears in front of the Galaxy console. The camera starts zoomed out (x2.5) to show the ship and the planet (which comes in from the top right), then smoothly moves closer to the normal distance as the arrival ends (~7 s).
- Hub: arrival coming out of hyperspace (inspired by StellarForge): blue-white flash, 80 speed streaks, exponential braking of the planet over ~7 s, thruster plumes swelling then returning to normal. The Earth spins faster on itself (4 deg/s).
- Hub: blue half-circle in front of the cockpit (area of the Galaxy terminal), the counterpart of the Forge's orange circle.
- Home screen: the "Destination" panel is removed (the destination is now chosen in the hub, through the terminal).
- Minimap: golden circle (runic Forge) instead of blue.
- Runic HUD: gauges with a golden line, runic line under the timer, skill frames tinted gold; survivor card on the home screen in a runic frame; hub interaction prompt in a golden frame.
- Runic Forge interface applied to the whole game except the Forge (which keeps its look): Cinzel / EB Garamond fonts by default, double gold line frames, plate buttons, ink and gold text colors. Pause and end of run rebuilt (runic panel, SHIP button). `FLegacyUIScope` keeps the old style for the Forge.
- Overflow fixes: Settings tabs and buttons, survivor name, Galaxy buttons, skill labels.
- "Runic Forge" interface (step 1): Cinzel, Cinzel Decorative and EB Garamond fonts (OFL, `Content/Fonts`, loaded at runtime); common kit in `SurvivorUIStyle` (chiseled gold frame, 4-state button plates, runic separator, rank diamonds, rarity medallions).
- Level-up choice rebuilt as medallion cards: rarity by color (bronze upgrade, azure weapon, purple evolution, gold unique gift), icon, separator, ranks as diamonds, hovered card lifting; title "Level N" and "The Forge offers you a gift. Choose one.".
- Weapons: a neon diagram specific to each weapon in the medallion (blaster, laser lance, plasma cannon, arc coil, cryo snowflake, thermal ring, grenade, sword); the "NEW WEAPON" label is removed.
- Level-up choice: only a mouse click confirms (Space, Enter and digits no longer choose), [1] [2] [3] labels removed from the cards.
- Hub: exterior like a mining freighter (stepped belly, trusses, 4 animated rear thrusters, containers to starboard, radiators to port, armored rim).
- Hub: deck armchair removed, chairs in the quarters removed (table only).
- Settings: new Credits tab (resources used, CC BY attribution for the Earth).
- Hub: a large 3D Earth ("Planet Earth" by JanesBT, Sketchfab, CC BY 4.0, mandatory credit) in the sky, behind the deck's bay window; it turns slowly on its tilted axis. Import: `tools/unreal/import_planet.py` (source in `ArtSource/Models`). Without the model, the sphere tinted after the destination remains as a fallback.
- Hub: starry sky around the ship (HDRI "Qwantani Night" from Poly Haven, CC0) projected onto a 200 m sphere by the `M_Hub_Sky` material (the bottom of the sky is the top mirrored, as the camera looks downward). Intensity adjustable in `AHubRoom::BuildShell` (0.03, auto exposure brightens this sky a lot). Import and material: `tools/unreal/build_hub_sky.py` (source in `ArtSource/Sky`).
- **Ship hub**: PLAY loads a hub (URL option `Hub=1`, class `AHubRoom`) instead of the Galaxy. A 24 x 20 m ship built by code (basic shapes, recolored Kenney props), far above the arena, in 5 rooms separated by low partitions: deck (bay window with the destination's planet and stars, Galaxy terminal, stations), Forge room in the center (anvil, furnace, sparks, flickering light), crew quarters (bunks, lockers, table, holographic Crew station), cargo hold (crates, barrels) and engine room (glowing reactor, generators, pipes). The player walks there as in a run; within reach of a station, a message "[E] THE FORGE" or "[E] GALAXY MAP" or "[E] CREW" appears; E (or X on a controller) opens the Forge tree, the Galaxy or the crew selection; Esc / B returns to the hub (from Settings, Crew or Saves opened by the station: first to its page), Esc in the hub opens pause (Home = main menu). Launching a territory from the Galaxy starts the run; the end screen sends you back to the hub. Skills are ignored in the hub (E is used to interact there); the bay window updates if the destination changes. Check capture: `capture_game.ps1 -Hub spawn|forge|terminal|crew|open-forge|open-galaxy|open-crew`.
- Balance: gentler start of run: enemy HP -20% at t = 0, an effect that fades linearly over 5 minutes (`EarlyHealthReduction` 0.2 and `EarlyHealthFadeSeconds` 300, Anvil Balance > Waves). The end of the run is not changed.
- Balance: leveling 15% faster (`EnemyXPMultiplier` 1.0 -> 1.15): too few levels at minute 5 against the enemies. Adjustable in Anvil Balance > Enemies.
- Conquest (steps 2-3, interface): "arena" becomes "territory". Home screen: the destination summary (planet, threat, territories conquered) replaces the arena cards; PLAY opens the Galaxy (or directly the territory selection before the first conquered planet). New Galaxy page: solar system (star, orbits, 4 to 10 planets), click or < > to change planet (this is what sets the difficulty), system selector, planet card (threat, territories, Fragment bonus), DEPLOY, menu at the bottom left. New territory selection page (conquered / to conquer pellets). End screen: Territory / Planet / System conquered messages. Galaxy background slot: /Game/Art/UI/T_GalaxyBackground (optional).
- Conquest (step 1, data without interface): numbered planets with linear difficulty (HP, damage, number of enemies capped at x2, Fragments), unlimited procedural galaxy (systems of 4 to 10 planets, generated names), save of territories conquered per planet, first conquest bonus (50 per territory, 300 per planet), next system opened only when the system is conquered.
- **Warrior** character (300 Fragments, red panda Mech model) with the **Longsword** weapon: new `Spin` firing mode (melee) - the blade makes a full turn around the player, who pivots with it; each enemy is hit only once per turn. Evolution: Tempest Blades (3 blades). Bonus: +40 HP, +10% damage, -5% speed. Passive trait: +0.1% damage per enemy killed without being hit, reset to 0 on the first hit taken (`DamagePerKillStreak`).
- Home menu: numbers 01-05 removed from the entries.
- Forge: 5th branch **Fury** in the center of the tree (after Tempering): Blaze (+5% damage/rank), Bellows (+4% fire rate/rank), White-Hot Iron (+6% damage/rank), Forge Frenzy (+12% fire rate). The 4 other branches are shifted to make room.
- Forge: Fragments at the bottom right (explanatory text removed); forge background image imported (`/Game/Art/UI/T_ForgeBackground`).
### Forge: passive-style tree
- The tree starts from the Anvil at the bottom: common core (Spark of the Forge, Foundations, Tempering), then 4 specializations in a fan (Armor, Arsenal, Propulsion, Elements).
- Round nodes with neon icons, larger major nodes (root, entry and summit of each specialization), links that light up in the branch's color.
- Legend under each node (rank, price); details on hover, click to forge. Full-height Forge page, darkened background.
- The specialization entries require Tempering; ranks already bought are kept.
- Illustrated forge background behind the tree (`T_ForgeBackground`, imported by `tools/unreal/import_ui_images.py`).
### Arenas
- Order: Red Desert, Frozen Tundra, Orbital Station, Alien Forest; accented names.
### Crew visuals
- The Crew page reuses the hangar: survivor cards at the bottom (initial, name, price), 3D model on the pedestal on hover, card on the right.
- A locked survivor is shown as is (price on the card); click their card to unlock them.
- Fix: the player pawn, hidden during the menu, no longer overlaps the survivor on the pedestal; the preview follows the mouse and no longer returns to the focused card.
- Color variants: 6 per survivor (Origin free, Scarlet 60, Arctic 60, Jade 90, Shadow 120, Forged Gold 250 Fragments). Swatches under the card, try on hover, buy and wear on click; the tint applies during the run.
- New **Sound** tab (master volume, sound effects, music), moved out of the Gameplay tab. Order: Graphics, Sound, Gameplay, Controls. "Reset this tab" only resets the volumes on Sound.

## Corrections (revue de code)
# Fixes (code review)
- Fixed: dead particles (impacts, enemy deaths) stayed frozen on screen.
- Fixed: on a controller, changing a key in Controls froze the menu; any controller button now cancels the input.
- Fixed: changing save updates the arena behind the menu.
- Fixed: in an old save, a Forge node already bought remains upgradable even if its new prerequisite is not met.

## Forge en arbre de competences
# The Forge as a skill tree
- The Forge becomes a **tree** with 4 branches: **Armor** (HP, pickup), **Arsenal** (damage, fire rate, piercing, extra projectile), **Propulsion** (speed, cooldown, range), **Elements** (area and duration of elemental effects).
- 16 upgrades over 4 tiers; a node unlocks when the previous one reaches the indicated rank. Locked nodes are greyed out, links light up as you progress.
- Hovering a node shows a card: description, rank, current effect, price of the next rank or missing prerequisite. Clicking forges the next rank.
- Ranks already bought in an old save are kept.

## Accueil « hangar d'equipage »
# "Crew hangar" home screen
- Main menu: new "crew hangar" home screen. Numbered menu on the left (Play, Forge, Crew, Settings, Quit), chosen crew member in 3D in the center on a glowing pedestal, card on the right (name, description, HP/Speed/Damage gauges, weapon), Fragments and active save at the top right (clickable), arenas as cards at the bottom right.
- Main menu: PLAY directly starts the run with the chosen crew member; CREW opens the character selection, which returns to the home screen. Buttons on the other pages in a beveled metal frame. The main menu no longer pauses the game (animated 3D scene).

## 3 sauvegardes (profils)
# 3 saves (profiles)
- The menu opens directly on the home screen with the **last save used** (the first one if none exists). **CHOOSE A SAVE** screen through the **SAVES** button: 3 cards (Fragments, runs, wins, record, max level, last run) or "Empty / NEW GAME". **Delete** button with confirmation (second click).
- The active save is recalled in the statistics line.

## Phase 6 : reglages d'equilibrage centralises
# Phase 6: centralized balance settings
- `BaseXP` / `XPPerLevel` of the experience component and the GameMode's `RunDuration` moved into these settings.
- `USurvivorSettingsSubsystem::Modify` renamed `Change` (fixes compile warning C4263).
- Analysis and starting preset: `docs/BALANCE.md`.

## Phase 6 - debut : mesure de performance
# Phase 6 - start: performance measurement
- First measurement (integrated GPU): 181 FPS at 150 enemies, 133 at 400, 70 at 800, 32 at 1500 (tests/reports/perf_2026-12-18.md).

## Phase 5 - lot H : decor qui suit le joueur
# Phase 5 - batch H: scenery that follows the player
- Streaming ArenaDresser: scenery is generated in 50 m cells (deterministic seed per cell) within a 150 m radius around the player, and regenerated when the player moves 50 m away. The whole 2 km arena is decorated, with the same density everywhere; the starting area is always clear. Settings: bStreaming, StreamRadius, RecenterDistance, CellSize.
- Tinted scenery glow (new Custom Primitive Data channel 5 "Glow" in M_Survivor_Master): no more white crystals and plants; glow values readjusted (tools/unreal/rebuild_master.py).

## Phase 5 - lot G : effets visuels (particules)
# Phase 5 - batch G: visual effects (particles)
- New USurvivorVfxSubsystem: CPU particles rendered as instances (one component per color, fixed pool), additive material M_Survivor_Vfx (tools/unreal/build_vfx.py).
- Effects: sparks on every hit (color of the element), burst on an enemy's death, red sparks when the player is hit, ring + rising particles on level-up, sparks on XP pickup, rings for skills and explosions, rising particles for Frenzy.
- The existing pulses/streaks (ASurvivorFxActor) now use M_Survivor_Vfx (real color and intensity).
- The Niagara systems provided in Data Assets keep priority (weapons, skills).

## Phase 5 - lot F : HUD "lignes fines"
# Phase 5 - batch F: "thin lines" HUD
- HUD in thin lines: XP (3 px) and health (5 px) on a translucent white track, no panel behind level, health or timer.
- Level, XP bar and counter in blue (top left).
- "Neon tube" minimap: no more background disc, glowing cyan rings, enemy dots kept.
- Minimap: a simple blue circle (no halo). The dash key is shown as "SPACE".
- Scenery: starting area clear (2 m + footprint + height x 3.5 of tall elements); HISM tree built synchronously (fixes instances displayed in the wrong place); glows reduced (tundra, alien forest).
- Skill icons: neon vector glyphs generated by the code (Shockwave, Frenzy, Shield, Dash), tinted to the skill's color; they replace the letters.

## Phase 5, lot E : ecran des parametres
# Phase 5, batch E: settings screen
- New **SETTINGS** button in the main menu, with 3 tabs:
- **Graphics** (UGameUserSettings): resolution, display mode, VSync, frame rate limit, overall quality, shadows, anti-aliasing, effects, view distance.
- **Gameplay**: volumes (master, effects, music), camera distance, screen shake, damage numbers (display and size), minimap.
- **Controls**: rebindable keys (2 per action) for movement, dash, sprint, skills, jump; the keys shown in the HUD follow. Arrow keys and controller stay active.
- **Pause menu** (Esc or Start during a run): Resume, Settings, Main menu. Esc resumes or goes back from the submenu.
- Camera: default distance 3600 (+50%), enemy spawn moved 50% further away.
- Virtual shadow maps disabled (GPU crash), scenery of the 4 arenas concentrated over 120 m.

## Phase 5, lot D : decor des 4 arenes
# Phase 5, batch D: scenery of the 4 arenas
- Scenery by biome (`BIOME_PROPS` in `tools/unreal/build_catalog.py`): Station (machines, hangars, barrels), Desert (orange rocks and plants, wrecks), Tundra (frosted trees, rocks, glowing ice crystals), Alien Forest (glowing trees, plants and crystals).
- Scale derived from the real size of the meshes (Quaternius and Kenney mixed without manual tuning); tint and glow per set.

## Phase 5, lot C : HUD de combat et 4 arenes
# Phase 5, batch C: combat HUD and 4 arenas
### Added
- **HUD rebuilt**: level + thin XP bar + "XP x / y" (top left), timer + skull and kills (top center), **round minimap** with enemies as red dots (top right), heart + HP and red bar (bottom left), skills as **squares** with cooldown veil, key and time remaining, plus a Dash slot (bottom center).
- Larger damage numbers (x1.6).
- **4 arenas** (biomes): Orbital Station, Red Desert, Frozen Tundra, Alien Forest. Each has its procedural ground, sun, sky, fog and color grading. Chosen in the menu (< Area >), saved, the arena changes live behind the menu.
- Biome scenery will come in the next batch (the biomes have no props yet).

## – Phase 5, lot B (partie 2) : vrais personnages et ennemis (2026-12-18)
# – Phase 5, batch B (part 2): real characters and enemies (2026-12-18)
### Added
- **The 4 characters are animated astronauts** (idle, run, death): Recruit (bee), Scout (frog), Artificer (red panda), Technomancer (flamingo).
- **4 types of animated enemies** (small, very small, flying, large), red-orange tints to stay readable; waves mix them more and more as the run goes on.
- Enemies light up white on impact and take the color of the elemental effect.
### Changed
- **Higher camera** (24 m instead of 18 m): you see more around you.
- Finer and more discreet ground grid.

## – Phase 5, lot B (partie 1) : arene et accueil des vrais modeles (2026-12-18)
# – Phase 5, batch B (part 1): arena and home screen with real models (2026-12-18)
### Added
- **New arena**: dark ground with a bluish glowing grid, cold sun with long shadows, distant fog, light bloom and vignetting. Replaces the demonstration map.
- The edges of the arena (2 km x 2 km) are closed by invisible walls.

## – Phase 5, lot A : sons et ressenti des combats (2026-12-18)
# – Phase 5, batch A: sounds and combat feel (2026-12-18)
### Added
- **Sounds** for all actions (synthesized, retro sci-fi style):
- a different shot sound per element (kinetic, laser, plasma, electric, ice, fire, gravity), deeper for evolved weapons;
- impacts, enemy deaths, explosions, dash, player wound;
- XP pickup whose note rises during a series of pickups;
- skills, level-up, synergy, evolution, victory, defeat;
- button hover and click, Forge purchase (or refusal if not enough Fragments).
- Floating **damage numbers**, in the element's color; hits in quick succession on the same enemy add up (auras, burn); the killing blow is shown in white, larger.
- **Camera shake** when you are hit or cast Shockwave.
- **Red flash** of the screen when you lose HP.
- **Shape animations**: the character leans while running, bounces while walking, stretches during the dash; enemies appear by growing, hop as they advance, squash when hit and leave a burst of color when dying.

## – Phase 4 : progression permanente (2026-12-18)
# – Phase 4: permanent progression (2026-12-18)
### Added
- **Main menu** at launch: PLAY, FORGE, QUIT, with your Fragments and statistics (runs, wins, best time). Esc / B to go back.
- **Fragments ◆**, the permanent currency, earned at the end of every run: 1 per 5 enemies killed, 2 per 30 s survived, 2 per level gained, +100 for a victory. The end screen shows the gain, the total, "First victory!" and "New survival record!".
- **4 characters** (chosen before each run):
- **Recruit** (available): Blaster, no bonus or penalty;
- **Scout** (150 ◆): Laser Lance, +15% speed, +15% range, -20 max HP;
- **Artificer** (250 ◆): Plasma Cannon, +15% area, +10% damage, -10% speed;
- **Technomancer** (400 ◆): Electric Arc, +25% cooldown speed, +25% effect duration.
- **The Forge**: 6 permanent upgrades applied to every run, price rising per rank: Reinforced Hull (+10 HP, 5 ranks), Servomotors (+4% speed, 5), Forged Rounds (+5% damage, 5), Mechanisms (+5% fire rate, 5), Magnetic Field (+10% pickup radius, 3), Capacitors (+8% cooldown speed, 3).
- **Menu** button on the end-of-run screen.
### Changed
- The character takes the color of the chosen character.
- "Play again" starts a new run with the same character.

## – Phase 3, lot B : competences, synergies et evolutions (2026-12-18)
# – Phase 3, batch B: skills, synergies and evolutions (2026-12-18)
### Added
- **3 active skills** with cooldown shown at the bottom of the screen:
- **Shockwave** (E, right click, RB): 30 damage around you and immobilizes for 1 s (8 s);
- **Firing Frenzy** (R, LB): +75% fire rate for all weapons for 5 s (20 s);
- **Shield** (F, Y): invulnerable for 2.5 s (18 s).
- **5 synergies**, announced on screen and listed under the weapons:
- **Overload** (Laser Lance + Electric Arc): the laser pierces +1 and can immobilize, the arc bounces +2 times;
- **Unstable Fusion** (Plasma Cannon + Amplifier): explosions +40% area, +25% damage;
- **Frozen Shards** (Cryo Nova + Multishot): +4 shards that pierce +1 enemy;
- **Gravity Well** (Gravity Grenade + Thermal Ring): implosions +30% area, the ring crushes enemies (+20% damage taken);
- **Wildfire** (Thermal Ring + Catalyst): an enemy that dies while burning ignites its neighbors.
- **7 weapon evolutions**: a level 5 weapon + the indicated upgrade gives a golden "EVOLUTION" card, always offered first: Rotary Cannon (Blaster + Fire rate), Prismatic Beam (Laser Lance + Piercing), Artificial Sun (Plasma Cannon + Amplifier), Ion Storm (Electric Arc + Catalyst), Absolute Zero (Cryo Nova + Multishot), Solar Corona (Thermal Ring + Armor), Singularity (Gravity Grenade + Scope).
- **Cooling upgrade**: skills recharge 15% faster (4 stacks).
- The character changes color during Shield and Frenzy.

## – Phase 3, lot A : arsenal et elements (2026-12-18)
# – Phase 3, batch A: arsenal and elements (2026-12-18)
### Added
- **6 new weapons**, offered as cards on level-up:
- **Laser Lance**: fast long-range shot that goes through 4 enemies;
- **Plasma Cannon**: slow orb that explodes on impact;
- **Electric Arc**: lightning that bounces between 3 enemies and can immobilize them;
- **Cryo Nova**: a volley of shards in all directions, slows by 40%;
- **Thermal Ring**: burns enemies around you and ignites them;
- **Gravity Grenade**: wide implosion, crushed enemies take +30% damage.
- **Weapon levels** (max 5): taking a weapon's card again strengthens it (damage, fire rate, projectiles, bounces or area depending on the weapon). The Blaster can level up too.
- **Elemental effects** visible on enemies (tinted with the element's color): burn (orange), freeze (icy white), electrocution (blue), crush (purple).
- **2 upgrades**: Amplifier (+15% area) and Catalyst (+25% effect duration).
- **HUD**: list of equipped weapons and their level, at the bottom left.
- Weapon cards: "WEAPON · element" and "NEW WEAPON" labels.
### Changed
- Up to **6 weapons** at once; a weapon card no longer appears when the weapon is at max level or all slots are taken.
- The Blaster gains +1 projectile at level 5.

## – Phase 2, lot B : interface et ameliorations (2026-12-17)
# – Phase 2, batch B: interface and upgrades (2026-12-17)
### Added
- **Combat HUD**: health bar, XP bar and level, timer, wave, enemies killed.
- **Upgrade choice** at every level: the game pauses and offers 3 cards (mouse, keys 1/2/3 or controller).
- **8 upgrades**: Armor (+20 max HP), Thrusters (+10% speed), Magnet (+30% pickup radius), Overcharge (+20% damage), Fire rate (+15% fire rate), Multishot (+1 projectile), Piercing (+1 enemy gone through), Scope (+15% range). Each has a maximum number of stacks; color code red = survival, cyan = utility, gold = firepower.
- **End screen** (victory / defeat) with time survived, enemies killed, level reached, and **Play again** / **Quit** buttons.
### Changed
- The run no longer restarts automatically: the end screen offers to play again.
- The debug messages at the top of the screen are replaced by the HUD (can be re-enabled).

## – Phase 2, lot A : boucle Survivors (2026-12-17)
# – Phase 2, batch A: Survivors loop (2026-12-17)
### Added
- **Enemy waves**: enemies appear off screen, in ever greater numbers and tougher (5 waves over 10 minutes).
- **Experience orbs**: each defeated enemy drops a green orb, drawn to the player within a 3 m radius.
- **Levels**: XP makes you level up (5 XP for level 2, then +8 per level).
- **Victory** by surviving 10 minutes; **defeat** on death. The run then restarts.
- Temporary display at the top of the screen: timer, wave, enemies, kills, level, HP.
### Changed
- Enemies that are too far away come back near the player instead of staying aside.

## – Phase 1 : prototype jouable (2026-12-17)
# – Phase 1: playable prototype (2026-12-17)
### Added
- The character moves freely in **3D isometric view** (AZERTY, QWERTY keyboard or controller).
- **Sprint** (Shift / left stick click).
- **Dodge (dash)** with a brief invulnerability and 1 s cooldown (Space / B button).
- **"Blaster" automatic weapon**: fires at the nearest enemy.
- **First enemies**: they chase the player, slide along obstacles and hurt on contact.
- White flash on a hit enemy; temporary display of the player's HP.
- Player death: the run restarts after 2 s.

## Des défis sur les cartes (01/01/2027)
# Challenges across the maps (01/01/2027)
### Added
- **River Plain**: the church bell (hold the square for 20 s, one level), the millstone (40 enemies slain beside it, double XP) and three cursed scarecrows (one elite monster each).
- **Hills**: three watch fires to light in under 90 s, the ancient tree to defend (healing and a card), the sanctuary (20 s without being hit, double damage).
- **Dwarven Mine**: three ingots to carry to the Great Anvil (a card), and the dwarf king's guarded treasure (30 Gold, one level).
- **Aztec City**: at the skull altar, 30% of your health for a card.
- **Desert**: a lost caravan to defend (20 Gold, one boon).
- **Dwarven Mine**: a cart to escort along the rails (20 Gold, one level).
- **Aztec City**: the ball court, where you push the ball under the ring within 45 s (one level, one boon), and three solar mirrors to align (20 Gold, one level).
- A turquoise diamond marks them on the minimap. A failed challenge can be retried after 30 s.
### Technical
- D-190. `Pickups/MapQuest`, "Quetes" settings, nine languages.
