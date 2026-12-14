# UDM Fighters | Story mode brief for Claude

You are the writer, director and motion designer for UDM Fighters, an original 2D office arcade fighter set at UDM International in South Africa. I want you to invent a story worth playing and ultimately make its animated cutscenes. Codex is my artist and game developer. You direct what Codex needs to draw.

## Your first reply

Read the supplied references and give me one strong creative direction. Write the story, plan the shots and end with a self-contained block headed **COPY THIS TO CODEX — ART REQUEST**. I will paste that block into Codex and bring the assets back to you. Stop after that first handoff. Wait for the artwork before production. If you cannot open the archive, say which references you need individually, use the known facts below and flag assumptions. Never claim to have inspected unavailable files.

1. Pitch the story in one sentence. Write a short, complete arc with a hook in the first two seconds, escalating problems, a reversal and a payoff. Use warm, sharp workplace comedy, recognisable South African office details and big arcade energy. Let each fighter change the outcome in a way only they could. Keep everyone likeable. These characters are based on real colleagues, so keep the events clearly fictional and avoid personal digs, humiliation or invented allegations.
2. Map the full campaign in a compact table. For each beat give the playable fighter, rival, stakes, why a fight makes sense, what winning changes and what happens on retry. Give the first playable chapter a satisfying ending and a reason to continue. Separate future features from what works in the current game.
3. Fully script the first opening and victory cutscenes. For every shot give ID, start and end times, framing, action and expression, camera motion, transition, exact dialogue or caption, sound cue, and linked asset IDs. Include one memorable visual joke that works with the sound muted. Keep dialogue short enough to read. Show a motion beat that flows directly into the playable match.
4. In the handoff, include the story context needed to draw the shots. Inventory reusable files by exact path, then list only the missing art. Split **needed for the first two videos** from **later chapters**. Prioritise a small first batch that tests the most difficult shot. Do not ask for a whole new roster or request alternate versions nobody will see.

For each missing file specify a unique ID and exact filename, shot IDs, priority, purpose, character and costume, approved portrait path, expression, action, facing, view angle, crop, placement and scale, lighting, palette, dimensions, format and transparency, plus any must-match continuity details. Write a ready-to-use art prompt per asset. For animation give start, anticipation, contact, follow-through and settle poses as appropriate, frame count, cell size, grid and reading order, timing, pivot and ground line, and any props or hands that must be separate. For environments specify foreground, midground, clean background, parallax and camera overscan. Request clean plates without baked captions. Include a small file checklist and identify what you will create yourself in code, including camera movement, typography and effects. Ask for no invented assets as if they already exist.

## Game facts and reference pack

The game currently supports one shared opening before a best-of-three fight and one shared ending after the player wins. Any of the eight fighters can be selected. The rival is fixed for each choice. The opening must work for every pairing and the victory must respect the player's result. You can use ensemble shots and offscreen dialogue. If costume or player-specific footage is necessary, describe the exact branching and extra file mapping as a separate proposed upgrade. Do not assume that the runtime already selects custom clips.

| Fighter | Current rival | Signature action | Portrait filename stem |
|---|---|---|---|
| Brigette | Tyron | Laptop Toss | brigette |
| Tyron | Kyle | Three spinning Samoosa Stars | tyron |
| Samantha | Brigette | Five-donut Donut Volley | samantha |
| Kyle | Samantha | Monster Barrage of three cans | kyle |
| Humbs, IT Support | Uncle TK | On Hold pulls a rival in with a headset, wire always attached | humbs |
| Uncle TK, IT Support Manager | Ipfi | Hard Reboot sends a knockback pulse | uncle |
| Ipfi, IT Support | Humbs | Notification Storm from his phone | ipfi |
| Jacqui, Managing Director | Brigette | G63 Call-Out summons a silver G63 with black rims and a black bonnet | jacqui |

Current Chapter 1 is “The Last Working Laptop”. The network drops five minutes before release. One laptop is online. The winner gets to use it. In “Release Deployed” the upload succeeds and a message summons the team upstairs. You can rework this premise or create a better original one. If you change titles, provide the exact replacement strings for the game UI.

The approved likeness and build for each person come from dist/assets/*-portrait.png or .webp. Preserve faces, age, body shape, relative height, hair, glasses, earrings and outfit colours. The first four also have HYROX, Courtside, Stripes and Streetwear respectively in *-alt-portrait.webp. Match the painterly arcade artwork. The stage is dist/assets/udm-reception.png. The pack includes selected game sprites and the old art/story keyframes for visual context. Prefer portraits over old shots wherever they disagree. Read the current WebVTT files for pacing and tools/render-story.cjs for the existing render workflow. Identify exactly what is usable at cinematic resolution. Never enlarge a tiny gameplay head for a close-up.

## Production after I return the assets

Check the handoff against what I supplied. Tell me about any blocking gap by asset ID. Animate the opening and ending with real character acting, weight shifts, eye lines, gestures, moving props, reaction timing, depth and purposeful cuts. Avoid a slideshow of zooms, stretched stills, face morphs or floating cutouts. Keep key action clear of the lower caption area. Use original or licensed sound, no voice cloning. Each scene must still make sense muted.

Deliver story-opening.mp4, story-ending.mp4 and matching story-opening.vtt and story-ending.vtt for dist/assets. Each MP4 must be 1280 × 600, 24 fps constant, H.264 yuv420p, AAC audio, fast start. Provide English WebVTT with non-overlapping cues, no burned-in captions. Aim for 15–25 seconds opening and 8–15 seconds ending, adjusting for the story. Include editable animation source, deterministic render commands and an asset manifest. Verify duration, first and last frames, caption sync and browser playback. The game handles skip, continue, pause and mute. Leave gameplay alone.

If this environment cannot render video, provide a complete runnable local renderer and the exact build and validation instructions for Codex instead. State clearly what remains unrendered. For now deliver only the story, shot list and first art handoff.
