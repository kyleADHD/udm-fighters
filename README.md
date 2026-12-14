# UDM Fighters

Open dist/index.html in Chrome or Edge. Choose a fighter, pick Vs CPU or Local 2P, then start the match. Each player has a dedicated set of keyboard controls shown below the arena. A special costs 40 charge. Charge recovers slowly over time and builds faster through combat. Win two rounds to take the match. Escape pauses play.

The prototype uses plain JavaScript, CSS and Canvas. The roster and move timings live near the top of dist/game.js. Pick among eight fighters and set both roster slots on the fighter select screen. Player 1 starts on the left. The right side is either the CPU or Player 2. Specials cost 40 charge and require you to be on the ground. Brigette throws a spinning laptop that can be blocked or jumped. Tyron fires three small, spinning samoosas along one straight line with Samoosa Stars. Block the burst or jump over it. Samantha launches five spinning donuts at once with Donut Volley. Kyle fires three cans in quick succession along one straight line with Monster Barrage. In CPU mode the special key is H for any fighter. In Local 2P it is H for Player 1 and L for Player 2. Pose timing and ground anchors are in fighterPose and fighterAnchors in dist/game.js. On touchscreens, play the CPU with the on-screen controls. After landing a jab you can cancel into a kick or special, and after landing a kick you can cancel into a special. The browser version loads all art and sound from dist/assets.

Humbs (IT Support) throws a wired sales headset with **On Hold**. A clean hit deals 16 damage and reels the opponent into jab range. Block to take only 2 damage and avoid the pull, or jump over the headset. Uncle TK (IT Support Manager) sends a short-range, high-knockback pulse with **Hard Reboot**. Ipfi (IT Support) taps his phone to send a burst of pop-up alerts with **Notification Storm**. Jacqui (Managing Director) calls in a silver Mercedes-AMG G63 with **G63 Call-Out**. Jump over the bumper or block to avoid the knockdown.

In fighter select, choose an outfit from **Costume**. Brigette has HYROX, Tyron has Courtside, Samantha has Stripes, and Kyle has Streetwear. Each fighter starts in their original outfit and remembers your costume choice while the game page stays open.

In **Vs CPU**, choose Easy, Normal, or Hard under **CPU difficulty**. Normal is the default. Higher settings give opponents quicker decisions, more reliable defense, and more follow-ups after a hit. Brigette controls mid-range with Laptop Toss, Tyron closes in with jabs and jumps, Samantha makes space to throw donuts, and Kyle walks opponents down with kicks and close-range can bursts.

Choose **CPU vs CPU**, set both fighters and costumes, then press **Watch match** to spectate a first-to-two match. Both fighters use the selected CPU difficulty. Open `/?mode=autoplay` on a running preview to start Brigette vs Tyron in their alternate costumes automatically.

## Story mode

Choose **Story** in fighter select or open `/?mode=story`. Chapter 1, **The Last Working Laptop**, opens with a cinematic cutscene based on the fighters and reception artwork. Choose any fighter, pick a costume and CPU difficulty, and win two rounds against that fighter’s chapter rival to unlock the ending. Both videos have English captions. You can skip the opening or retry after a loss.

The ImageGen shot art and matched keyframes are in `art/story`. To rebuild the MP4s with camera motion, interpolated gestures, and the ambient score, run `node tools/render-story.cjs` with FFmpeg installed.

Clean hits play a six-frame ImageGen blood spray and send droplets onto the arena floor. At 50% health or lower, fighters switch to ImageGen sprite sheets with painted-in bruises, cuts, and clothing scuffs. The damaged sheets cover both costumes. Floor marks fade during the round, and fighters start each new round clean.

Brigette uses an open-palm strike, snap kick, hurdle jump, and open-hand parry. Tyron has a fast straight punch, a turning side kick, a high jump, and a tight boxer’s guard. Samantha uses a close hook, a push kick, a sideways leap, and a crossed-arm guard. Kyle has a slower overhand strike, a heavier heel kick, a compact hop, and a shoulder guard. The guards use the same block rules.

## Asset shortlist

| Area | Asset and fit | License |
| --- | --- | --- |
| Fallback stage | [Industrial Parallax Background by Ansimuz](https://opengameart.org/content/industrial-parallax-background). Four seamless skyline layers leave a clear strip for the fight. The platform is drawn in Canvas to align with the collision floor. | CC0 |
| Alternate arenas | [YPalmer's Dojo Stage](https://ypalmer.itch.io/dojo-stage-game-asset) is hand-drawn for a fighting game and comes as three layers or one flattened image. [Warped Sci-Fi Lab by Ansimuz](https://opengameart.org/content/warped-sci-fi-lab) offers a seamless indoor alternative. | CC0 |
| Stage building blocks | [Background Elements](https://kenney.nl/assets/background-elements) supplies modular silhouettes. [Pixel Platformer](https://kenney.nl/assets/pixel-platformer) gives a pixel-scale tile base, and [Platformer Pack Medieval](https://kenney.nl/assets/platformer-pack-medieval) supplies castle shapes for a different stage direction. | CC0 |
| Effects used in this build | [Particle Pack](https://kenney.nl/assets/particle-pack) for hit flashes and [Smoke Particles](https://kenney.nl/assets/smoke-particles) for landing dust. Laptop Toss, Samoosa Stars, Donut Volley, and Monster Barrage are rendered in Canvas. | CC0 |
| Animated effects alternative | [Pimen's Battle VFX Hit Spark](https://pimen.itch.io/battle-vfx-hit-spark) offers one sample animation and a larger paid set. Its spritesheets and editable Aseprite sources fit a sprite-based art pipeline. | Custom terms permit commercial use and modification and prohibit standalone redistribution |
| Interface and controls used in this build | [UI Pack – Sci-Fi](https://kenney.nl/assets/ui-pack-sci-fi) supplies the timer frame. [Input Prompts](https://kenney.nl/assets/input-prompts) supplies keyboard icons. [Input Prompts Pixel](https://kenney.nl/assets/input-prompts-pixel) is a pixel-art alternative. | CC0 |
| Audio used in this build | [Impact Sounds](https://kenney.nl/assets/impact-sounds) provides separate punch, kick, block and K.O. bell clips. [UI Audio](https://kenney.nl/assets/ui-audio) handles menu feedback. [Voiceover Pack (Fighter)](https://kenney.nl/assets/voiceover-pack-fighter) supplies round calls and Fight. [Sci-Fi Sounds](https://kenney.nl/assets/sci-fi-sounds) provides the Samoosa Stars throw cue. Laptop Toss uses UI Audio and Impact Sounds. | CC0 |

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

### Tyron animation sheets

The [full-body portrait](art/tyron-it-developer-manager.png) uses both photo references and follows the style of Brigette's portrait. Four transparent sprite atlases derived from it were created with built-in ImageGen.

- [Movement](dist/assets/tyron-movement.png) contains two idle poses, two walking poses, and rising and landing poses.
- [Combat](dist/assets/tyron-combat.png) contains jab and kick anticipation, extension, and recovery poses.
- [Reactions](dist/assets/tyron-reactions.png) contains guard, block recoil, stagger, K.O., and victory poses.
- [Samoosa Stars](dist/assets/tyron-rush.png) uses the original Hotfix Dash atlas for Tyron’s windup, throw, and recovery.

<details>
<summary>Portrait prompt</summary>

Create a single full-body, distinctly stylized 3D arcade game character render for Neon Clash. Tyron is the IT Developer Manager. Image 1 (color close-up) defines his likeness and outfit. Image 2 (black-and-white candid) is a second likeness reference and shows his easy smile. Image 3 (Brigette) is the rendering style reference ONLY: sculpted broad shapes, simplified painted skin, clear shading, chunky cloth folds, crisp edge silhouettes. Accurately retain Tyron’s dark brushed-back short hair with close sides, recognizable brows, eye shape, medium-brown complexion, and precisely trimmed short beard and mustache. Preserve the charcoal blazer and open-collar red shirt from his color photo. Adapt the outfit with dark flexible trousers and understated boots to suit the arcade roster. Keep natural adult proportions and a relaxed confident expression. Full-length three-quarter neutral ready stance slightly toward screen-right, hands visible, boots completely in frame, generous margins. One character only with genuine alpha transparency outside the silhouette. No floor, props, words, badges, glow, backdrop, or cast shadow.

</details>

<details>
<summary>Movement prompt</summary>

Produce one usable 2D sprite sheet for a stylized 3D arcade fighting game. Use the supplied Tyron render as a strict identity, outfit and style reference. Match his recognizable face, short brushed-back dark hair, close sides, tidy short dark beard, charcoal blazer, open-collar red shirt, dark trousers and lace-up boots. Keep natural adult proportions and broad sculpted forms with smooth painted surfaces. Orthographic camera, three-quarter profile aimed to screen RIGHT in every frame. Wide landscape canvas with EXACTLY 3 equal columns by 2 equal rows. Six full-body sprites total with generous transparent gutters, no silhouette overlap, no limbs touching cell edges. Consistent scale, grounded pivot near middle of each cell, all planted boots at the same baseline within each of the two rows. Genuine alpha transparency immediately outside the silhouettes, including between limbs. No floor, shadow, effects, background, grid, or text. In reading order, top left: neutral standing combat idle with loose fists raised. Top middle: second idle, same stance with slight body shift and front fist slightly higher. Top right: rightward walking stride, front heel extends and rear foot trailing. Bottom left: second walking pose, legs passing with opposite lead foot. Bottom middle: rising jump with knees tucked. Bottom right: descending jump with legs extended for landing. Both walking poses have a distinct leg silhouette.

</details>

<details>
<summary>Combat prompt</summary>

Produce one usable 2D sprite sheet for a stylized 3D arcade fighting game. Use the supplied Tyron render as a strict identity, outfit and style reference. Match his recognizable face, short brushed-back dark hair, close sides, tidy short dark beard, charcoal blazer, open-collar red shirt, dark trousers and lace-up boots. Keep natural adult proportions and broad sculpted forms with smooth painted surfaces. Orthographic camera, three-quarter profile aimed to screen RIGHT in every frame. Wide landscape canvas with EXACTLY 3 equal columns by 2 equal rows. Six full-body sprites total with generous transparent gutters, no silhouette overlap, no limbs touching cell edges. Consistent scale, grounded pivot near middle of each cell, all planted boots at the same baseline within each of the two rows. Genuine alpha transparency immediately outside the silhouettes, including between limbs. No floor, shadow, effects, background, grid, or text. Pose order: top left, start drawing his right fist back close to torso for a jab; top middle, fully extended standing right straight jab; top right, chamber a high side kick with one knee raised and foot tucked; bottom left, fully extended side kick to the right with the foot within the cell; bottom middle, recovering from the kick with raised knee partially retracted; bottom right, return to his compact ready pose. Preserve readable face in all poses.

</details>

<details>
<summary>Reactions prompt</summary>

Produce one usable 2D sprite sheet for a stylized 3D arcade fighting game. Use the supplied Tyron render as a strict identity, outfit and style reference. Match his recognizable face, short brushed-back dark hair, close sides, tidy short dark beard, charcoal blazer, open-collar red shirt, dark trousers and lace-up boots. Keep natural adult proportions and broad sculpted forms with smooth painted surfaces. Orthographic camera, three-quarter profile aimed to screen RIGHT in every frame. Wide landscape canvas with EXACTLY 3 equal columns by 2 equal rows. Six full-body sprites total with generous transparent gutters, no silhouette overlap, no limbs touching cell edges. Consistent scale, grounded pivot near middle of each cell, all planted boots at the same baseline within each of the two rows. Genuine alpha transparency immediately outside the silhouettes, including between limbs. No floor, shadow, effects, background, grid, or text. Pose order: top left, knees bent and forearms braced in a standing guard; top middle, blocked hit recoil with forearms crossed high; top right, stagger back to the left with hands briefly open. Bottom left, defeated K.O., on one knee with one hand braced and head lowered, unharmed appearance. Bottom middle, relaxed victory stance with easy confident smile. Bottom right, second victory pose with a modest thumbs up and that same smile. Only one figure in each cell.

</details>

<details>
<summary>Rush prompt</summary>

Produce one usable 2D sprite sheet for a stylized 3D arcade fighting game. Use the supplied Tyron render as a strict identity, outfit and style reference. Match his recognizable face, short brushed-back dark hair, close sides, tidy short dark beard, charcoal blazer, open-collar red shirt, dark trousers and lace-up boots. Keep natural adult proportions and broad sculpted forms with smooth painted surfaces. Orthographic camera, three-quarter profile aimed to screen RIGHT in every frame. Wide landscape canvas with EXACTLY 3 equal columns by 2 equal rows. Six full-body sprites total with generous transparent gutters, no silhouette overlap, no limbs touching cell edges. Consistent scale, grounded pivot near middle of each cell, all planted boots at the same baseline within each of the two rows. Genuine alpha transparency immediately outside the silhouettes, including between limbs. No floor, shadow, effects, background, grid, or text. Six frames for Hotfix Dash, a quick arcade shoulder-led rush that finishes with a forward palm strike. Top left: gathers his feet and turns his shoulder slightly. Top middle: planted, lowered dash windup with bent knees. Top right: leans forward dynamically with bent near arm and a trailing leg, beginning a sprint. Bottom left: drives forward with open palm fully extended, feet staggered. Bottom middle: follow-through, arm retracting, catching his weight on his front foot. Bottom right: recovers to ready with both hands up. Keep the sprite readable and the actual planted foot near the cell's horizontal midpoint. No lines, particles, motion trails, or extra characters.

</details>

### UDM reception arena

[The UDM reception backdrop](dist/assets/udm-reception.png) was created with built-in ImageGen using the supplied reception, exterior, and entrance photos. The earlier [Skyline Foundry backdrop](art/skyline-foundry.png) is saved with the source art.

<details>
<summary>Reception stage prompt</summary>

Create one polished 2D backdrop for Neon Clash with the visual quality of a cinematic AAA fighting game stage, panoramic 2.13:1 composition from a fixed side-view arena camera. The real UDM reception is the main reference in photo 1. Make the office genuinely recognizable: the broad full-height living green wall at center, the exact bold uppercase letters “UDM” glowing softly white with a subtle cool edge, the distinctive reception desk with vertical wood slats cut by a diagonal light stone panel, the honey-toned plank floor, left black-framed windows, white ceiling and track spotlights, and the hallway on the right. Photo 2 is the exterior architecture reference, use the orange-red brick and mature tree visible through the glass. Photo 3 is the entrance reference, borrow the dark charcoal portal and understated black metal glazing. Set the scene at blue hour with warm directional track lighting and quiet cool window light, visibly realistic materials and precise upscale art direction, like a high-end realtime game environment. Keep it a faithful office. Put the reception desk and plant wall deep in the room and leave a wide uninterrupted horizontal fighting lane in the foreground between 67% and 93% down the frame, with the fighters’ foot line at around 80%. Move the existing colorful lounge seating to the far sides, outside the lane, with muted mustard and teal upholstery. Keep the central lower wall readable behind dark blue and red character costumes and leave clean upper space for an overlaid health HUD. Show the entire room in one straight-on wide camera view, avoid tilted horizons and dramatic perspective foreshortening. No people, combat, weapons, game UI, rain indoors, smoke, neon added to the architecture, floating props or added text. Render a refined real office with architectural depth and soft, restrained reflections rather than a cyberpunk set.

</details>

### Samantha animation sheets

The [revised full-body portrait](art/samantha-it-tester.png) was created with built-in ImageGen and used for all four sprite atlases.

- [Movement](dist/assets/samantha-movement.png) covers idle, walking, and jumping.
- [Combat](dist/assets/samantha-combat.png) covers jab and kick anticipation, extension, and recovery.
- [Reactions](dist/assets/samantha-reactions.png) covers guarding, stagger, K.O., and victory.
- [Donut Volley](dist/assets/samantha-donuts.png) covers windup, release, and recovery. UDM Fighters draws the five projectiles at runtime.

<details>
<summary>Portrait prompt</summary>

Create one full-body character render for UDM Fighters, a polished stylized 3D office arcade fighting game. Image 1 is the likeness reference for Samantha, IT Tester. Preserve her recognizable smiling face, natural proportions, fuller plus-size build, dark side-parted shoulder-length hair and silver hoop earrings. Adapt her white lace-shoulder blouse from the photo with a muted plum sleeveless utility vest, dark plum wide-leg trousers and practical black boots. Image 2 is a render style reference only: softly lit sculpted forms, confident acting, simplified painted skin, clean fabric planes, clear silhouettes. Keep Samantha visibly full-figured throughout, with lifelike adult proportions and a confident easy smile. Three-quarter standing ready stance facing slightly screen-right, both hands visible, full figure including both boots, generous padding. Use a rich plum and ivory palette to distinguish her on the roster. No props, effects, logo, text, floor, background, cast shadow, or backdrop haze. Genuine clean alpha transparency around the single figure.

</details>

<details>
<summary>Portrait revision prompt</summary>

Edit image 1, the full-body stylized Samantha character, with image 2 as a face reference. Make her body subtly fuller and rounder, especially through the middle, upper arms, hips and thighs. Give her a less tapered waist and slightly more room through the plum vest and trousers as they fit her. Keep the same adult height, natural head size, recognizable face, smile, hoop earrings, hair, hands, clothes, boots, pose, and stylized 3D rendering. Retain a natural and respectful character design. Full figure, isolated on genuine alpha transparency immediately around the character. No backdrop, floor, text, or shadow.

</details>

<details>
<summary>Movement prompt</summary>

Create one 2D fighting game sprite sheet based exactly on the supplied revised Samantha 3D-style portrait. Preserve her face, dark shoulder-length hair, silver hoops, ivory lace top, plum utility vest, wide-leg plum trousers and lace-up boots. Match her updated fuller midsection, rounded relaxed waist, broad hips and full upper arms in every pose. Keep natural adult height and her consistent build, including in action poses. Use the same sculpted stylized 3D game art. Wide 1536x1024 landscape canvas with EXACTLY three equally wide columns by two equally tall rows. Six distinct full-body poses, each wholly within its cell with clear gutters and head-to-boot framing, facing screen right in a fixed three-quarter side camera. Planted soles at a consistent baseline. Real alpha transparency around each silhouette including between limbs. No cast shadow, backdrop, ground plane, effects, text, or grid markings. Top left relaxed fighting idle, hands up and planted feet. Top middle second idle, arms a little higher, feet stay planted. Top right walking stride with front heel leading and rear foot trailing. Bottom left walking second step, opposite lead foot and back boot raised. Bottom middle jumping up with knees tucked. Bottom right descending into a landing, legs reaching toward ground.

</details>

<details>
<summary>Combat prompt</summary>

Create one 2D fighting game sprite sheet based exactly on the supplied revised Samantha 3D-style portrait. Preserve her face, dark shoulder-length hair, silver hoops, ivory lace top, plum utility vest, wide-leg plum trousers and lace-up boots. Match her updated fuller midsection, rounded relaxed waist, broad hips and full upper arms in every pose. Keep natural adult height and her consistent build, including in action poses. Use the same sculpted stylized 3D game art. Wide 1536x1024 landscape canvas with EXACTLY three equally wide columns by two equally tall rows. Six distinct full-body poses, each wholly within its cell with clear gutters and head-to-boot framing, facing screen right in a fixed three-quarter side camera. Planted soles at a consistent baseline. Real alpha transparency around each silhouette including between limbs. No cast shadow, backdrop, ground plane, effects, text, or grid markings. Top left jab anticipation with right fist pulled toward ribs. Top middle fully extended standing forward jab to the right. Top right side-kick windup with one knee up and foot tucked. Bottom left fully extended waist-high side kick to the right, keep foot entirely in own cell. Bottom middle retracting the kick, knee raised. Bottom right back in neutral ready stance.

</details>

<details>
<summary>Reactions prompt</summary>

Create one 2D fighting game sprite sheet based exactly on the supplied revised Samantha 3D-style portrait. Preserve her face, dark shoulder-length hair, silver hoops, ivory lace top, plum utility vest, wide-leg plum trousers and lace-up boots. Match her updated fuller midsection, rounded relaxed waist, broad hips and full upper arms in every pose. Keep natural adult height and her consistent build, including in action poses. Use the same sculpted stylized 3D game art. Wide 1536x1024 landscape canvas with EXACTLY three equally wide columns by two equally tall rows. Six distinct full-body poses, each wholly within its cell with clear gutters and head-to-boot framing, facing screen right in a fixed three-quarter side camera. Planted soles at a consistent baseline. Real alpha transparency around each silhouette including between limbs. No cast shadow, backdrop, ground plane, effects, text, or grid markings. Top left defensive guard, both forearms up. Top middle blocked hit recoil, arms crossed high. Top right staggers back toward the left with open hands. Bottom left defeated K.O. safely kneeling with one hand down, unharmed. Bottom middle composed smiling victory stance. Bottom right second victory with a confident thumbs up.

</details>

<details>
<summary>Donuts prompt</summary>

Create one 2D fighting game sprite sheet based exactly on the supplied revised Samantha 3D-style portrait. Preserve her face, dark shoulder-length hair, silver hoops, ivory lace top, plum utility vest, wide-leg plum trousers and lace-up boots. Match her updated fuller midsection, rounded relaxed waist, broad hips and full upper arms in every pose. Keep natural adult height and her consistent build, including in action poses. Use the same sculpted stylized 3D game art. Wide 1536x1024 landscape canvas with EXACTLY three equally wide columns by two equally tall rows. Six distinct full-body poses, each wholly within its cell with clear gutters and head-to-boot framing, facing screen right in a fixed three-quarter side camera. Planted soles at a consistent baseline. Real alpha transparency around each silhouette including between limbs. No cast shadow, backdrop, ground plane, effects, text, or grid markings. Six phases of a whimsical magical pastry volley. The donuts are rendered by the game, so draw no donuts or effects here. Top left neutral guard. Top middle starts reaching both hands toward her waist. Top right winds up with cupped hands pulled back by her torso. Bottom left release with both open palms pushed toward screen right at chest height. Bottom middle hands begin to lower in the follow through. Bottom right returns to grounded guard.

</details>

### Kyle and Samantha roster update

The revised [Samantha portrait](art/samantha-it-tester.png) and linked Samantha sheets use her updated build. Kyle joins as Senior Developer. His [portrait](art/kyle-senior-developer.png) and four transparent sprite atlases were made with built-in ImageGen.

- [Kyle movement](dist/assets/kyle-movement.png) covers idle, walking, and jumping.
- [Kyle combat](dist/assets/kyle-combat.png) covers jab, kick, and recovery.
- [Kyle reactions](dist/assets/kyle-reactions.png) covers guard, hit reactions, K.O., and victory.
- [Monster Barrage](dist/assets/kyle-cans.png) covers windup, release, and recovery. The game draws all three cans in flight.

<details>
<summary>Samantha portrait revision prompt</summary>

Edit image 1, the existing full-body Samantha arcade fighter. Use image 2 for her face only. This is a deliberate, substantial plus-size silhouette revision: broaden the torso and midsection clearly, with a softly rounded, prominent abdomen, a much less tapered waist, and proportionally fuller hips, upper arms, and thighs. Keep her original height and head size. The ivory lace-sleeved top hangs naturally over the waist and the plum utility vest hangs open without a cinched waist or tight belt. Preserve her recognizable face, warm confident smile, dark side-parted bob, hoops, plum trousers and black lace-up boots. Keep her strong and agile on her feet in a neutral three-quarter ready pose. The result should be visibly broader than the reference at thumbnail scale. Preserve the polished stylized 3D arcade rendering and realistic adult proportions. One complete character with clear alpha directly around the hair, clothes and boots. No scenery, floor, text, effects or cast shadow.

</details>

<details>
<summary>Samantha movement prompt</summary>

Produce a game sprite atlas based on this exact revised Samantha. Match cheeks, smile, bob, hoop earrings, long ivory lace-sleeved top that hangs over the waist, open plum vest, plum trousers and black boots. It is critical that her notably full, rounded midsection, broad hips, full arms and legs match the reference throughout. Leave the waist broad and unbelted in every pose. Polished stylized 3D arcade game render. Exactly three equal columns by two equal rows in one landscape frame, six separate full-body sprites all fully inside their own cell with generous gutters. Right-facing three-quarter side view, same scale and consistent planted boot baseline. True alpha immediately around the silhouettes. No floor, background, grids, text, or effects. Reading order: grounded fighting idle; grounded second idle with hands a little higher; extended walking stride with right foot leading; passing walking step with opposite lead; rising jump with tucked knees; descending jump ready to land.

</details>

<details>
<summary>Samantha combat prompt</summary>

Produce a game sprite atlas based on this exact revised Samantha. Match cheeks, smile, bob, hoop earrings, long ivory lace-sleeved top that hangs over the waist, open plum vest, plum trousers and black boots. It is critical that her notably full, rounded midsection, broad hips, full arms and legs match the reference throughout. Leave the waist broad and unbelted in every pose. Polished stylized 3D arcade game render. Exactly three equal columns by two equal rows in one landscape frame, six separate full-body sprites all fully inside their own cell with generous gutters. Right-facing three-quarter side view, same scale and consistent planted boot baseline. True alpha immediately around the silhouettes. No floor, background, grids, text, or effects. Reading order: jab windup; clearly extended standing jab; kick anticipation with knee raised; fully extended waist-height side kick with foot inside cell; retracted kick with raised knee; ready stance. Natural adult anatomy. Preserve the revised build in dynamic poses.

</details>

<details>
<summary>Samantha reactions prompt</summary>

Produce a game sprite atlas based on this exact revised Samantha. Match cheeks, smile, bob, hoop earrings, long ivory lace-sleeved top that hangs over the waist, open plum vest, plum trousers and black boots. It is critical that her notably full, rounded midsection, broad hips, full arms and legs match the reference throughout. Leave the waist broad and unbelted in every pose. Polished stylized 3D arcade game render. Exactly three equal columns by two equal rows in one landscape frame, six separate full-body sprites all fully inside their own cell with generous gutters. Right-facing three-quarter side view, same scale and consistent planted boot baseline. True alpha immediately around the silhouettes. No floor, background, grids, text, or effects. Reading order: standing guard; block recoil with crossed forearms; backward stagger; safely kneeling after K.O. with one hand down; composed upright victory smile; second victory pose with relaxed thumbs-up. No injury or blood.

</details>

<details>
<summary>Samantha donuts prompt</summary>

Produce a game sprite atlas based on this exact revised Samantha. Match cheeks, smile, bob, hoop earrings, long ivory lace-sleeved top that hangs over the waist, open plum vest, plum trousers and black boots. It is critical that her notably full, rounded midsection, broad hips, full arms and legs match the reference throughout. Leave the waist broad and unbelted in every pose. Polished stylized 3D arcade game render. Exactly three equal columns by two equal rows in one landscape frame, six separate full-body sprites all fully inside their own cell with generous gutters. Right-facing three-quarter side view, same scale and consistent planted boot baseline. True alpha immediately around the silhouettes. No floor, background, grids, text, or effects. Reading order: ready stance; hands gather near waist; winds up with cupped hands drawn back; both open palms push forward at chest height releasing a magic volley; hands low and torso leaning forward in follow-through; returns to ready. No visible objects or donuts, which are rendered independently by the game.

</details>

<details>
<summary>Kyle portrait prompt</summary>

Create a new full-body UDM Fighters roster portrait. The person to render is the fair-skinned man shown alone in photos 1 and 2 and taking the mirror photo in image 3. Preserve his recognizable face, rounded cheeks, slightly asymmetrical friendly smile, short brushed brown hair with a natural high hairline, lightly stubbled jaw, and sturdy, slightly chubby natural adult build. Image 1 is the primary face and body reference; image 2 is a secondary close-up. Image 3 supplies the office outfit: white long-sleeve shirt with relaxed monochrome botanical print, slim black tie, dark trousers, black watch. Adapt these with white low-top sneakers from image 1 and neatly rolled sleeves. Image 4 is arcade rendering quality and stylization ONLY, never facial or wardrobe identity. Match UDM Fighters: expressive but clearly 3D-stylized, simplified skin and broad painted forms, strong cloth silhouettes. Standing three-quarter facing right, head tilted naturally toward camera, open relaxed hands, natural adult proportions, full height with both sneakers visible. Clean true transparent alpha around the single character. No hat, phone, signs, furniture, floor, cast shadow, text, effects, or background.

</details>

<details>
<summary>Kyle movement prompt</summary>

Create a production character sprite atlas for UDM Fighters, using the supplied Kyle portrait as a strict identity and wardrobe reference. Maintain his recognizable rounded cheeks, short brushed-back brown hair, light stubble, easy smile and slightly chubby, sturdy natural adult build with a soft midsection. Preserve the white botanical print shirt with sleeves rolled, slim black tie, round black watch, black trousers, and white low-top sneakers. Match the portrait's stylized 3D arcade art. Wide landscape 1536 by 1024 if possible. Exactly 3 equal columns by 2 equal rows, six unrelated pose cells of the same character, no silhouette crosses a cell edge. Right-facing three-quarter side view, fixed orthographic camera and scale, grounded shoes aligned within row. Room above the hair and below the shoes. Genuine transparent alpha immediately around each silhouette and in all gutters. No floor, text, logos, grid, backdrop or cast shadow. Reading order: relaxed grounded combat idle, hands loosely up; second grounded idle, arms higher and weight subtly shifted; wide walking stride with front heel leading; passing walking pose with opposite lead foot; jump rising with knees bent; jump descending with feet reaching down. Separate walking silhouettes.

</details>

<details>
<summary>Kyle combat prompt</summary>

Create a production character sprite atlas for UDM Fighters, using the supplied Kyle portrait as a strict identity and wardrobe reference. Maintain his recognizable rounded cheeks, short brushed-back brown hair, light stubble, easy smile and slightly chubby, sturdy natural adult build with a soft midsection. Preserve the white botanical print shirt with sleeves rolled, slim black tie, round black watch, black trousers, and white low-top sneakers. Match the portrait's stylized 3D arcade art. Wide landscape 1536 by 1024 if possible. Exactly 3 equal columns by 2 equal rows, six unrelated pose cells of the same character, no silhouette crosses a cell edge. Right-facing three-quarter side view, fixed orthographic camera and scale, grounded shoes aligned within row. Room above the hair and below the shoes. Genuine transparent alpha immediately around each silhouette and in all gutters. No floor, text, logos, grid, backdrop or cast shadow. Reading order: straight jab anticipation, fist near chest; fully extended side-on straight jab to screen right; kick windup with one knee up and foot tucked; waist-high fully extended side kick to screen right, boot safely inside its cell; retracting kick with knee still up; returning to neutral fighting stance.

</details>

<details>
<summary>Kyle reactions prompt</summary>

Create a production character sprite atlas for UDM Fighters, using the supplied Kyle portrait as a strict identity and wardrobe reference. Maintain his recognizable rounded cheeks, short brushed-back brown hair, light stubble, easy smile and slightly chubby, sturdy natural adult build with a soft midsection. Preserve the white botanical print shirt with sleeves rolled, slim black tie, round black watch, black trousers, and white low-top sneakers. Match the portrait's stylized 3D arcade art. Wide landscape 1536 by 1024 if possible. Exactly 3 equal columns by 2 equal rows, six unrelated pose cells of the same character, no silhouette crosses a cell edge. Right-facing three-quarter side view, fixed orthographic camera and scale, grounded shoes aligned within row. Room above the hair and below the shoes. Genuine transparent alpha immediately around each silhouette and in all gutters. No floor, text, logos, grid, backdrop or cast shadow. Reading order: grounded guard, forearms raised; block recoil with crossed forearms; hit stagger backward to screen left; safely kneeling after K.O. with one hand down and no injury; standing victory with relaxed confident smile; second victory with modest thumbs-up.

</details>

<details>
<summary>Kyle cans prompt</summary>

Create a production character sprite atlas for UDM Fighters, using the supplied Kyle portrait as a strict identity and wardrobe reference. Maintain his recognizable rounded cheeks, short brushed-back brown hair, light stubble, easy smile and slightly chubby, sturdy natural adult build with a soft midsection. Preserve the white botanical print shirt with sleeves rolled, slim black tie, round black watch, black trousers, and white low-top sneakers. Match the portrait's stylized 3D arcade art. Wide landscape 1536 by 1024 if possible. Exactly 3 equal columns by 2 equal rows, six unrelated pose cells of the same character, no silhouette crosses a cell edge. Right-facing three-quarter side view, fixed orthographic camera and scale, grounded shoes aligned within row. Room above the hair and below the shoes. Genuine transparent alpha immediately around each silhouette and in all gutters. No floor, text, logos, grid, backdrop or cast shadow. Reading order: grounded neutral guard; gathers hands toward chest; winds up with forearm drawn across chest; both hands open toward screen right at chest height launching an arcade energy-drink-can projectile burst; leaning forward slightly with hands lowering in follow-through; resetting with hands up and feet planted. Render the person only, without cans, energy effects or props, because the game draws the cans separately.

</details>
