---
name: design2code
description: Design-to-code pipeline - extract design tokens from Figma and generate web themes (MUI, Tailwind, SCSS, CSS, styled-components), React icons and Storybook stories, or game engine UI (Unity UI Toolkit USS + C#, Unreal DataTables, Godot Theme) with engine-ready SVG/PNG icons. Reads MUI Figma plugin styles and can emit/import the plugin's theme JSON. Use when the user gives a Figma URL and wants tokens/theme/icons generated end-to-end for a web app or a Unity, Unreal or Godot game.
---

# Design2Code

Full orchestration instructions live in [SUPERPOWER.md](./SUPERPOWER.md) — read it in full before executing, then follow its pipeline: parse args and pick the target (web, unity, unreal, godot) → `figma-extract` → parallel `theme-convert` + `figma-icons` → `theme-stories` (web only) → summary report.

For a game target, also read [game-targets.md](./game-targets.md). Engine formats are produced by [scripts/engine-tokens.mjs](./scripts/engine-tokens.mjs), not written by hand.

The four sub-skills it calls are not separately registered as top-level skills, so read their instructions directly from these files rather than invoking them by name:

- [figma-extract/SKILL.md](./figma-extract/SKILL.md)
- [theme-convert/SKILL.md](./theme-convert/SKILL.md)
- [figma-icons/SKILL.md](./figma-icons/SKILL.md)
- [theme-stories/SKILL.md](./theme-stories/SKILL.md)
