# UDM Fighters recovery brief

This note records the requests and decisions needed to continue work after the prior temporary workspace disappeared.

## Current repository state

- Repository: `kyleADHD/udm-fighters`, default branch `main`.
- Current pushed baseline when this note was written: `dacf2ba` (`Update fighters, animations, specials and balance, and add Stage Six art batches`).
- The checkout was clean at that commit. The later combat edits and their generated cross sprites were never committed, and are absent from this clone.
- The later user-provided alternate-outfit guidance is recorded below. No new alternate-outfit art was approved or added.

## Work requested after the pushed baseline

The user observed that fighters only punch with one hand, cannot jump past an opponent and continue fighting from the other side, and cannot build convincing combos. They asked to improve those three parts of the game.

### Punches and combos

- Give each fighter a readable alternating-hand punch. The follow-up should visibly use the rear/opposite hand and retain the fighter's established face, body shape, outfit and art style.
- Let the player chain attacks with consistent timing and clear hit confirmation. A proposed sequence from the prior review was Player 1 `F → F → G` and Player 2 `J → J → K`, for jab, rear-hand cross and kick. Follow-ups should require a landed hit, and a block should stop the chain.
- Show a brief combo count during a successful chain. Make CPU opponents capable of following up too.
- Keep the existing special moves and charge system working.

### Jumping past an opponent

- Allow fighters to pass one another during a jump. Restore normal ground spacing after they land.
- Turn fighters toward the opponent on the new side so movement, guard, attacks and hit direction work correctly.
- Preserve existing jump, damage and knockdown behavior.

## Character and outfit guidance

The user asked that character likeness stay faithful. They previously said not to overdo changes or make Brigette look funny. Keep established faces and body types consistent across portraits, standard sprites, damage sprites and outfits. Brigette had been called out as needing a natural, slightly fuller upper body while preserving her likeness. Avoid a glossy or heavily retouched look.

The user later gave these alternate-outfit ideas, then redirected the work with “no ill give you outfits for now just do the rest and ill guide you after this.” Treat the outfits as recorded input for future guidance. Do not generate or apply alternate-outfit art until the user provides that follow-up.

- **Humbs** — maroon Adidas tracksuit with white Stan Smith shoes.
- **Ipfi** — black suit, red shirt and dress shoes.
- **Uncle TK** — blue suit, navy T-shirt underneath, reading glasses and brown dress shoes.
- **Jacqui** — workout clothes inspired by Brigette’s HYROX outfit, shorts instead of long leggings, white Nike running shoes. Represent her requested augmented bust naturally and respectfully, without exaggeration.

Brigette’s likeness had remained under review. The user approved TK and Ipfi’s artwork for the game earlier. Keep already approved artwork intact unless the user asks for a revision.

## Source files and references

- Main game logic: `dist/game.js`.
- Controls and labels: `dist/index.html` and `dist/style.css`.
- Fighter identity references: `dist/assets/{brigette,tyron,samantha,kyle,humbs,uncle,ipfi,jacqui}-portrait.*`.
- Existing combat frames and outfit assets are in `dist/assets/`. Four fighters already have alternate outfits: Brigette, Tyron, Samantha and Kyle. Do not overwrite these with speculative designs.
- Relevant combat logic includes `inputFor`, `canCancelAttack`, `beginAttack`, `impact`, `updateFighter`, `advanceCombat`, `fighterPose`, and `drawFighter` in `dist/game.js`.

## Lost draft details and recovery cautions

The previous temporary workspace contained draft changes for attack queuing, rear-hand cross poses, jump-over spacing and automatic turning, a combo counter, and a generated cross atlas with damaged variants. A local combat check was reported as passing 160 cases across both player slots. Those source edits, test script, screenshots and generated atlas files are not in the current clone. The image-generation tool returned HTTP 403 while attempting to recreate the cross atlas after the workspace changed. Do not describe those drafts as present or merged. Recreate the gameplay changes against the current branch, then recreate and review the sprite assets before committing them.

The previous preview used `https://3c41b967d344819199e1d130a9dc0f5d--3000--preview.chatgpt.site/`. It may need to be started again in a live environment.
