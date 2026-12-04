# Neon Clash

Open dist/index.html in Chrome or Edge. Choose Vs CPU or Local 2P, then start a match. Each player has a dedicated set of keyboard controls shown below the arena. A special costs 40 charge. Charge recovers slowly over time and builds faster through combat. Win two rounds to take the match. Escape pauses play.

The prototype uses plain JavaScript, CSS and Canvas. The roster and move timings live near the top of dist/game.js. Ember and Volt use provisional sprite atlases. Replace the atlases and adjust the pose anchors in drawFighter when the roster is ready. On touchscreens, play the CPU with the on-screen controls. After landing a jab you can cancel into a kick or special, and after landing a kick you can cancel into a special. The browser version loads all art and sound from dist/assets.

## Asset shortlist

| Area | Asset and fit | License |
| --- | --- | --- |
| Fallback stage | [Industrial Parallax Background by Ansimuz](https://opengameart.org/content/industrial-parallax-background). Four seamless skyline layers leave a clear strip for the fight. The platform is drawn in Canvas to align with the collision floor. | CC0 |
| Alternate arenas | [YPalmer's Dojo Stage](https://ypalmer.itch.io/dojo-stage-game-asset) is hand-drawn for a fighting game and comes as three layers or one flattened image. [Warped Sci-Fi Lab by Ansimuz](https://opengameart.org/content/warped-sci-fi-lab) offers a seamless indoor alternative. | CC0 |
| Stage building blocks | [Background Elements](https://kenney.nl/assets/background-elements) supplies modular silhouettes. [Pixel Platformer](https://kenney.nl/assets/pixel-platformer) gives a pixel-scale tile base, and [Platformer Pack Medieval](https://kenney.nl/assets/platformer-pack-medieval) supplies castle shapes for a different stage direction. | CC0 |
| Effects used in this build | [Particle Pack](https://kenney.nl/assets/particle-pack) for hit flashes and [Smoke Particles](https://kenney.nl/assets/smoke-particles) for landing dust. Cinder Shot and Arc Rush are rendered in Canvas. | CC0 |
| Animated effects alternative | [Pimen's Battle VFX Hit Spark](https://pimen.itch.io/battle-vfx-hit-spark) offers one sample animation and a larger paid set. Its spritesheets and editable Aseprite sources fit a sprite-based art pipeline. | Custom terms permit commercial use and modification and prohibit standalone redistribution |
| Interface and controls used in this build | [UI Pack – Sci-Fi](https://kenney.nl/assets/ui-pack-sci-fi) supplies the timer frame. [Input Prompts](https://kenney.nl/assets/input-prompts) supplies keyboard icons. [Input Prompts Pixel](https://kenney.nl/assets/input-prompts-pixel) is a pixel-art alternative. | CC0 |
| Audio used in this build | [Impact Sounds](https://kenney.nl/assets/impact-sounds) provides separate punch, kick, block and K.O. bell clips. [UI Audio](https://kenney.nl/assets/ui-audio) handles menu feedback. [Voiceover Pack (Fighter)](https://kenney.nl/assets/voiceover-pack-fighter) supplies round calls and Fight. [Sci-Fi Sounds](https://kenney.nl/assets/sci-fi-sounds) provides special-move cues. | CC0 |

## Original art

The three assets below were made with built-in ImageGen. The motion atlas used the combat atlas as its visual reference.

<details>
<summary>Foundry prompt</summary>

Stylized concept art, playable stage background for an original browser 2D arcade fighting game, ultra-wide panoramic aspect ratio approximately 2.13:1. An abandoned steel foundry suspended above an industrial city during a thunderstorm, seen from a fixed straight side-on game camera. One enormous central octagonal furnace with molten amber light, substantial rain-streaked iron arches, overhead hanging chains at far left and right, dark cyan mist, subtle red emergency lamps, epic painterly realistic brushed metal, strong depth, dark moody charcoal and burned copper. Low detail and mid-dark contrast along the lower middle in the fighter silhouette region. Make a continuous completely flat horizontal steel catwalk across the entire foreground, playing surface exactly 80 percent down the frame, with visible riveted front fascia below. Keep center fairly open and upper area dark for HUD. Premium contemporary arcade game production art. No people, characters, weapons, logos, writing, HUD, text or borders.

</details>

<details>
<summary>Combat pose atlas prompt</summary>

Create a professional 2D side-view arcade fighting game sprite sheet for testing animation. Transparent background with embedded alpha, 4 columns and 2 rows exactly, 8 full body independent sprites, equal grid cells, no labels or grid lines. Flat consistent side-on camera, each sprite faces RIGHT in every cell. Top four cells same original amber and graphite foundry fighter, adult brawler wearing arm wraps, orange sleeveless industrial jacket, black trousers and respirator. Bottom four cells same original cyan and navy armored brawler with short white hair and heavy gauntlets. For EACH row: column 1 is a compact fighting stance with both hands up, column 2 is a committed forward straight punch with one arm extended, column 3 is a waist-high sidekick to the right, column 4 is a compact defensive crouch with raised blocking arms. Put the lower supporting boot at the same baseline and supporting hip near the horizontal center in each cell. Every limb and head is entirely within its cell with wide gutters. Match the same fighter proportions and colors across its row. Painterly cel-shaded high-detail game sprite art with bold clear silhouettes and directional rim lights. No stage, text, shadows, weapons, or special effects.

</details>

<details>
<summary>Motion atlas prompt</summary>

Use the reference sprite atlas as a STRICT identity and style reference for the same fighters. Generate a new transparent alpha PNG atlas of locomotion/action poses keeping the exact original clothing, faces, art line work, realism, body size, and same right-facing view. Layout exactly 4 equal columns x 2 equal rows with wide transparent gutters. Top row is the original amber fighter, bottom row the original cyan fighter. Each row, column 1: walking right in guard, front foot extended forward, rear foot behind. Column 2: second step, rear foot has passed ahead, body still guarding. Column 3: jump, knees tucked with arms in guard. Column 4: stagger, torso recoils backward left, one foot still planted. Full figure visible in every cell, no overlap, minimal blank space at the top and bottom of atlas. Align the supporting boots on the same baseline in each of its row's cells. Embed true alpha transparency. No text, no floor, no shadows, no props, no grid lines.

</details>
