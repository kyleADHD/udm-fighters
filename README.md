# Neon Clash

Open dist/index.html in Chrome or Edge. Choose Vs CPU or Local 2P, then start a match. Each player has a dedicated set of keyboard controls shown below the arena. A special costs 40 charge. Charge recovers slowly over time and builds faster through combat. Win two rounds to take the match. Escape pauses play.

The prototype uses plain JavaScript, CSS and Canvas. The roster and move timings live near the top of dist/game.js. Brigette, Head of IT, is Player 1. Press H on the ground at 40 charge or more to use Laptop Toss. The laptop spins in an arc and can be blocked or jumped. Volt is Player 2. Animation timing and sprite anchors are in brigettePose and brigetteAnchors in dist/game.js. On touchscreens, play the CPU with the on-screen controls. After landing a jab you can cancel into a kick or special, and after landing a kick you can cancel into a special. The browser version loads all art and sound from dist/assets.

## Asset shortlist

| Area | Asset and fit | License |
| --- | --- | --- |
| Fallback stage | [Industrial Parallax Background by Ansimuz](https://opengameart.org/content/industrial-parallax-background). Four seamless skyline layers leave a clear strip for the fight. The platform is drawn in Canvas to align with the collision floor. | CC0 |
| Alternate arenas | [YPalmer's Dojo Stage](https://ypalmer.itch.io/dojo-stage-game-asset) is hand-drawn for a fighting game and comes as three layers or one flattened image. [Warped Sci-Fi Lab by Ansimuz](https://opengameart.org/content/warped-sci-fi-lab) offers a seamless indoor alternative. | CC0 |
| Stage building blocks | [Background Elements](https://kenney.nl/assets/background-elements) supplies modular silhouettes. [Pixel Platformer](https://kenney.nl/assets/pixel-platformer) gives a pixel-scale tile base, and [Platformer Pack Medieval](https://kenney.nl/assets/platformer-pack-medieval) supplies castle shapes for a different stage direction. | CC0 |
| Effects used in this build | [Particle Pack](https://kenney.nl/assets/particle-pack) for hit flashes and [Smoke Particles](https://kenney.nl/assets/smoke-particles) for landing dust. Laptop Toss and Arc Rush are rendered in Canvas. | CC0 |
| Animated effects alternative | [Pimen's Battle VFX Hit Spark](https://pimen.itch.io/battle-vfx-hit-spark) offers one sample animation and a larger paid set. Its spritesheets and editable Aseprite sources fit a sprite-based art pipeline. | Custom terms permit commercial use and modification and prohibit standalone redistribution |
| Interface and controls used in this build | [UI Pack – Sci-Fi](https://kenney.nl/assets/ui-pack-sci-fi) supplies the timer frame. [Input Prompts](https://kenney.nl/assets/input-prompts) supplies keyboard icons. [Input Prompts Pixel](https://kenney.nl/assets/input-prompts-pixel) is a pixel-art alternative. | CC0 |
| Audio used in this build | [Impact Sounds](https://kenney.nl/assets/impact-sounds) provides separate punch, kick, block and K.O. bell clips. [UI Audio](https://kenney.nl/assets/ui-audio) handles menu feedback. [Voiceover Pack (Fighter)](https://kenney.nl/assets/voiceover-pack-fighter) supplies round calls and Fight. [Sci-Fi Sounds](https://kenney.nl/assets/sci-fi-sounds) provides the Arc Rush cue. Laptop Toss uses UI Audio and Impact Sounds. | CC0 |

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

### Brigette animation sheets

The [full-body roster portrait](art/brigette-head-of-it.png) served as the visual reference for four transparent sprite atlases created with built-in ImageGen.

- [Movement](dist/assets/brigette-movement.png) contains idle, walk, and jump poses.
- [Combat](dist/assets/brigette-combat.png) supplies jab and kick anticipation and extension.
- [Reactions](dist/assets/brigette-reactions.png) contains guard, block recoil, stagger, K.O., and victory poses.
- [Laptop Toss](dist/assets/brigette-laptop.png) contains pickup, windup, release, and recovery poses.

<details>
<summary>Movement prompt</summary>

Create a production sprite atlas for Neon Clash, matching the supplied final Brigette character exactly. Preserve her recognizable adult face, straight side-parted brown hair, earrings, charcoal techwear blazer, cobalt blouse, black trousers, lace-up boots and blue wristband. Match its stylized 3D arcade render with large sculpted forms and simple shaded textures. Use a fixed orthographic three-quarter side camera, facing screen right, with consistently scaled adult proportions. Exactly THREE equal columns and TWO equal rows, 6 separate sprites, each entirely inside its cell with at least 10% clear padding around all sides, including boots and hair. Align the waist to the horizontal center of each cell, with each standing pose's boots on the same baseline in its row. Wide landscape image. Real transparent alpha background in every gutter and immediately outside each silhouette. No text, grid lines, effects, objects, scenery, ground plane, or cast shadows. Top left: neutral combat idle with open palms slightly raised around chest height, knees soft, grounded. Top center: second breathing pose with the same stance, shoulders slightly higher and near palm raised. Top right: walking right, left leg extended forward heel down, right leg trailing, hands raised. Bottom left: second walking pose, legs passing close together, rear right foot about to plant in front, hands raised. Bottom center: jump ascending, knees bent, one knee forward, hands raised, balanced. Bottom right: jump descending, knees extend downward, feet ready to land. Make the walking silhouettes meaningfully different.

</details>

<details>
<summary>Combat prompt</summary>

Create a production sprite atlas for Neon Clash, matching the supplied final Brigette character exactly. Preserve her recognizable adult face, straight side-parted brown hair, earrings, charcoal techwear blazer, cobalt blouse, black trousers, lace-up boots and blue wristband. Match its stylized 3D arcade render with large sculpted forms and simple shaded textures. Use a fixed orthographic three-quarter side camera, facing screen right, with consistently scaled adult proportions. Exactly THREE equal columns and TWO equal rows, 6 separate sprites, each entirely inside its cell with at least 10% clear padding around all sides, including boots and hair. Align the waist to the horizontal center of each cell, with each standing pose's boots on the same baseline in its row. Wide landscape image. Real transparent alpha background in every gutter and immediately outside each silhouette. No text, grid lines, effects, objects, scenery, ground plane, or cast shadows. Top left: jab anticipation, right fist pulled close to shoulder, opposite palm forward. Top center: fully extended right straight jab toward screen right, face still visible, both feet grounded. Top right: kick anticipation, near knee raised in front, foot still tucked. Bottom left: fully extended waist-high side kick directed right, weight on left boot, full kick foot within its own cell. Bottom center: signature special windup, both palms close over her blue wristband at chest height, body coiled. Bottom right: signature special release, one open palm extended to screen right at chest height and fingers spread as if projecting a pulse, other palm close. Widen the gutters around the extended arm and foot. Show the character only, with no emitted energy.

</details>

<details>
<summary>Reactions prompt</summary>

Create a production sprite atlas for Neon Clash, matching the supplied final Brigette character exactly. Preserve her recognizable adult face, straight side-parted brown hair, earrings, charcoal techwear blazer, cobalt blouse, black trousers, lace-up boots and blue wristband. Match its stylized 3D arcade render with large sculpted forms and simple shaded textures. Use a fixed orthographic three-quarter side camera, facing screen right, with consistently scaled adult proportions. Exactly THREE equal columns and TWO equal rows, 6 separate sprites, each entirely inside its cell with at least 10% clear padding around all sides, including boots and hair. Align the waist to the horizontal center of each cell, with each standing pose's boots on the same baseline in its row. Wide landscape image. Real transparent alpha background in every gutter and immediately outside each silhouette. No text, grid lines, effects, objects, scenery, ground plane, or cast shadows. Top left: standing guard, elbows in, forearms braced in front of face, slight knee bend. Top center: active block recoil, forearms crossed high and shoulders tilted back a little, grounded. Top right: stagger, upper body and face recoiling back towards screen left, hands open, heels beside each other. Bottom left: defeated K.O. pose, on one knee safely with one hand braced on the ground, shoulders slumped, still conscious and unharmed in appearance, no floor shown. Bottom center: victory, upright composed smile, hands relaxed, same outfit and angle. Bottom right: second victory pose, forearm up with relaxed closed fist near shoulder, a composed pleased smile. Only one full-body character in each of the six cells.

</details>

<details>
<summary>Laptop Toss prompt</summary>

Use the supplied Brigette game character as a strict identity and wardrobe reference. Create a game sprite atlas of her signature comedic arcade move, Laptop Toss. Use a wide landscape canvas with EXACTLY THREE equal columns, TWO equal rows, six separate unlabelled full-body sprites fully contained in their own cells, with generous transparent gutters. Match the portrait's stylized 3D arcade art, adult proportions, face, shoulder-length side-parted brown hair, cobalt blouse, charcoal blazer, dark trousers, boots and wristband. Fixed three-quarter side view facing screen right. Same scale and foot baseline for all six. Top left: retrieve a clearly recognizable closed slim silver laptop and hold it low in both hands at waist. Top center: crouch slightly with the same closed laptop raised beside her right shoulder in a windup. Top right: snap her throwing arm forward horizontally at chest height, briefly showing the laptop still in her hand, fingers around laptop edge. Bottom left: fully extended empty right hand, fingers open, no laptop; she has just released the laptop. Bottom center: follow-through with arm slightly down and empty hand, body leaned forward. Bottom right: reset to a ready stance with both hands raised and empty. Feet planted. No extra objects or laptops floating in the air, no effects, no floor, no shadow, no text, real alpha transparency directly around each character.

</details>
