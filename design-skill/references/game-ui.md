# Game UI/UX

Read this for any screen a player sees: HUD, main and pause menus, inventory, shops, maps, dialogue, settings, onboarding. Game UI shares the basics with app UI (hierarchy, contrast, consistency) but the player's attention is on the game, the input is often a controller, and the screen may be a TV across the room. Most game UI problems come from forgetting one of those three.

## Contents
1. Types of game UI
2. Questions to settle early
3. Input and focus
4. Screen, scale and safe zones
5. Readability and feedback
6. Accessibility
7. Screens checklist
8. Figma setup and naming for handoff
9. Tools in the pipeline

## 1. Types of game UI

A common way to sort game UI is by whether it exists in the game world and whether the character could see it:

- **Non-diegetic:** classic overlay HUD (health bar, minimap, ammo counter). Clearest and fastest to read.
- **Diegetic:** in the world and seen by the character (ammo count on the gun, a wristwatch map). Immersive but harder to read, so keep critical info readable.
- **Spatial:** in the 3D world but not seen by the character (waypoints, outlines on interactable objects).
- **Meta:** effects on the screen itself (blood splatter or desaturation at low health).

Pick per element, not per game. A tactical game might use non-diegetic squad cards, spatial path lines and meta vignettes at once.

## 2. Questions to settle early

- Genre and pace: a twitch shooter needs glanceable UI in the corners; a turn-based or pausable tactics game can show much more.
- Camera: top-down, third person, first person. It decides where the action is and where the UI can safely sit.
- Input: mouse and keyboard, gamepad, touch, or all three. Design for the hardest one you support first (usually gamepad).
- Platforms and screen distance: PC monitor at arm's length versus TV at 2 to 3 meters.
- Art direction: the UI style (minimal flat, ornate fantasy, diegetic sci-fi) must match the world.
- Engine: Unity (UI Toolkit or uGUI), Unreal (UMG, CommonUI), Godot (Control nodes). It affects what is cheap to build.

## 3. Input and focus

- Every interactive element must be reachable with a gamepad's D-pad or stick, in an order that matches the layout. Sketch the focus order on wireframes as arrows.
- Make the focused element unmistakable (scale, outline, glow, sound). Use a dedicated focus token such as `Focus/Ring`.
- Show input glyphs for the active device and swap them when the player switches (Xbox, PlayStation, Switch, keyboard keys). Never hard-code "Press A".
- Keep consistent button roles: confirm, back, tab left and right on the bumpers, a context action. Back should always back out.
- Hold-to-confirm for destructive or expensive actions (sell, delete save) instead of a second dialog.
- Touch: targets at least 44pt (iOS) or 48dp (Android), thumb zones near the bottom corners, no hover-dependent info.

## 4. Screen, scale and safe zones

- Design at one reference resolution, usually 1920x1080, and let the engine scale from it (Unity Scale With Screen Size, Unreal DPI Scale Curve, Godot `canvas_items` stretch). Record it as the frame size; design2code passes it to the engine.
- Check 16:9 first, then ultrawide (21:9) and 16:10 or 4:3 for handhelds and Steam Deck. Anchor HUD elements to corners and edges, not to fixed positions.
- Keep critical UI inside a safe area away from the screen edge, since TVs can crop. Roughly the inner 90 percent is a common starting point; let players adjust it in settings. Store it as `Safe Area/X` and `Safe Area/Y` tokens.
- Text for TV distance needs to be much larger than web text. Console guidance such as the Xbox Accessibility Guidelines gives minimum sizes at 1080p; check the current numbers for the target platform rather than guessing.

## 5. Readability and feedback

- The player reads UI in glances. Use position, shape, icon and color together, so the meaning survives when one of them is missed.
- Put text and HUD over busy 3D scenes on a backing (semi-transparent panel, shadow or outline) and test it over the brightest and darkest scenes in the game.
- Use color groups consistently: one meaning per color across the whole game (`Status/Health`, `Rarity/Legendary`). Never rely on color alone (see accessibility).
- Give every action feedback within a frame or two: sound, animation, haptics. Juice is part of the UX, so note it in the design (for example "button punches to 1.05 scale, 80 ms").
- Show only what the player needs now. Hide or fade HUD elements that are not changing, and surface them on change.

## 6. Accessibility

Use the Game Accessibility Guidelines (gameaccessibilityguidelines.com) and the Xbox Accessibility Guidelines as references. The ones that most often affect UI layouts:

- Text size option and UI scale option; layouts must survive at the largest setting.
- Subtitles with speaker names, background and size options.
- Colorblind support: never color alone; add icons, patterns or labels. Check rarity and team colors with a colorblind simulator.
- Full control remapping, and no required simultaneous presses or rapid tapping without an alternative.
- Contrast of at least 4.5:1 for body text against its backing is a sound target borrowed from WCAG.
- Options to reduce screen shake, flashing and motion.

## 7. Screens checklist

For each screen, confirm the design covers:

- Default, focused, pressed, disabled and selected states for every control
- Empty, full and overflow cases (empty inventory, max stack, longest localized item name; German text runs about 30 percent longer than English)
- Gamepad focus order and the back action
- Input glyphs for every supported device
- Loading and error states (save failed, server unreachable, controller disconnected)
- How it looks at the reference resolution, at ultrawide and at the largest text scale

## 8. Figma setup and naming for handoff

Set the file up so `/design2code --target <engine>` can export it without hand work:

- One frame per screen at the reference resolution.
- Color variables or styles named `Group/Field`: `Primary/Main`, `Background/HUD`, `Text/Primary`, `Status/Health`, `Rarity/Common` to `Rarity/Legendary`, `Focus/Ring`.
- Text styles named `Typography/H1` and so on, with px sizes.
- FLOAT variables for spacing (`Spacing/md`), radius (`Radius/md`) and safe area (`Safe Area/X`, `Safe Area/Y`).
- Icons as components on one page, one per icon, at their base size.

## 9. Tools in the pipeline

Decide early which tool owns which deliverable. The usual failure is designing something in one tool that has to be rebuilt by hand in another.

| Tool | Best used for | Hands off as |
| --- | --- | --- |
| Figma | Flows, wireframes, screens at the reference resolution, tokens (colors, type, spacing, radius, safe area), icon components | `/design2code <figma-url> --target <engine>`: engine theme files, SVG or PNG icons, `icons.manifest.json` |
| Blender | 3D-rendered icons and item portraits, in-world (diegetic) screens and props, baked textures for panels | PNG renders at 1x and 2x with a transparent background, or glTF/FBX meshes for the engine's importer |
| Unity, Unreal, Godot | The final UI: layout, focus and gamepad navigation, animation and juice, scaling, performance | The shipped project |
| Aura AI (by Ramen) or a similar in-engine assistant | Building and wiring screens inside Unity or Unreal once the design and tokens exist, and playtesting them | A self-contained handoff spec (see below) |

Notes that save rework:

- **Blender icons and portraits.** Fix the camera angle, lighting and framing once and reuse them, so a full set of icons looks like one family. Render at the largest size needed and export a transparent PNG per item; keep a naming scheme that matches the icon names in Figma (`sword-iron`, not `Render_017`). Put the PNGs in the same folder layout design2code's `icons.manifest.json` expects, so the engine can build one atlas from both sources. Render at 2x and let the engine downscale, never upscale a small render.
- **Diegetic UI from Blender.** A screen on a prop is a texture plus a mesh. Design the screen in Figma at its own pixel size, render it in-engine to a texture, and treat the Blender model only as the surface it sits on. Check readability at the distance the player actually views it.
- **Engine settings are part of the design.** Record the reference resolution, the scaling mode and the safe area in the spec, since the same screen looks different under different scaling.
- **Aura AI and Godot.** Aura builds inside Unity and Unreal. For Godot it offers Aura Autopilot, an open-source playtesting agent, so Godot screens are built by hand or with another assistant and Autopilot can test them afterwards.
- **Working with Aura.** Its plans include MCP access for external agents, so Claude Code can drive it; check what the current plan covers. Give it the engine and version, the generated token files and where they are in the project, the screen list with every state, the gamepad focus order and the input glyph rules. Ask it to build one screen first, check that screen at the reference resolution and with a gamepad, then continue. Use its verification and playtest tooling to walk each screen with a gamepad, and review what it builds against the Figma design; an assistant that can only see the engine will approximate anything that is not specified.
