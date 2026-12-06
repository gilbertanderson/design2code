# Game UI example

`tokens.json` is a small game UI token set (a fantasy HUD: rarity, status and focus colors, a type ramp, spacing, radius, safe area and a 1920x1080 reference resolution) in the same shape `figma-extract` writes to `theme.ts`.

`output/` is what the engine converter produces from it:

```bash
node skill/scripts/engine-tokens.mjs examples/game/tokens.json --format all --out examples/game/output
```

| File | Engine |
| --- | --- |
| `GameTheme.uss`, `GameTheme.tss`, `UITokens.cs` | Unity |
| `UITokenRows.h`, `DT_UIColors.json`, `DT_UITypography.json`, `DT_UISizes.json` | Unreal (96 DPI Font Resolution) |
| `ui_theme.tres` | Godot 4 |

The values are sample data, not from a real Figma file.
