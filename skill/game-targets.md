# Game engine targets

design2code was built for web apps, where the design file becomes a React theme. Game UI goes one step further: the tokens have to land inside an engine, which has its own units, color spaces and font handling. This file is the reference for that step. `SUPERPOWER.md` and the sub-skills point here when `--target` is `unity`, `unreal` or `godot`.

## What changes for games

| Concern | Web target | Game targets |
| --- | --- | --- |
| Theme output | MUI, Tailwind, SCSS, CSS, styled-components | Unity USS/TSS, Unity C#, Unreal DataTables, Godot Theme |
| Icons | React `.tsx` components | Plain `.svg` files or `.png` at 1x/2x/4x, plus `icons.manifest.json` |
| Preview | Storybook stories | None by default; look at tokens in the engine itself |
| Scale | CSS px, responsive breakpoints | A fixed reference resolution (the Figma frame size) that the engine scales from |
| Extra tokens | Usually none | `radius`, `layout.safeArea`, `layout.referenceWidth/Height`, and game color groups such as `rarity`, `status`, `focus` |

## Picking the target

`--target web|unity|unreal|godot`. If it is not given, detect it from the working directory:

| Found | Target |
| --- | --- |
| `ProjectSettings/ProjectVersion.txt` and an `Assets/` folder | `unity` |
| any `*.uproject` file | `unreal` |
| `project.godot` | `godot` |
| `package.json` or nothing above | `web` (the original behaviour) |

If more than one matches, ask which one. Never mix web and engine formats unless `--format` names both.

Default formats per target, used when `--format` is absent:

| Target | Formats | Default output folder |
| --- | --- | --- |
| `unity` | `unity-uss,unity-cs` | `Assets/UI/Theme/` |
| `unreal` | `unreal` | `Source/<Module>/UI/` for the header, `Content/UI/Tokens/` for the JSON (copy the JSON in, then import) |
| `godot` | `godot` | `res://ui/theme/` (that is, `ui/theme/` in the project) |

## Running the generator

All engine formats come from one script, so the numbers are computed rather than written by hand:

```bash
npx tsx -e "import('./theme.ts').then(m => console.log(JSON.stringify(m.theme ?? m.default)))" > tokens.json
node <skill-dir>/scripts/engine-tokens.mjs tokens.json --format unity-uss,unity-cs --out Assets/UI/Theme
```

Options: `--format unity-uss,unity-cs,unreal,godot|all`, `--out <dir>`, `--umg-dpi 96|72` (Unreal, default 96), `--namespace <C# namespace>` (Unity, default `GameUI`).

The script prints JSON with `results` (files per format) and `notes` (everything the engine could not take). Show every note to the user: the notes are the honest list of what still needs a human, and nothing is guessed to hide them. A worked example is in `examples/game/` of the repo.

## Per-engine details

### Unity (UI Toolkit and uGUI)

- `GameTheme.uss` puts every token on `:root` as a USS custom property (`--color-rarity-epic`, `--font-size-h1`, `--spacing-md`, ...), plus a `.text-<variant>` class per type style. Use them with `var(--color-primary-main)`. USS does not allow `var()` inside other functions, so the script writes whole colors, never channels.
- `GameTheme.tss` imports Unity's default runtime theme and then `GameTheme.uss`. Assign it as the Theme Style Sheet on your PanelSettings asset.
- `UITokens.cs` has the same values as `Color32` and `float` constants for uGUI, gameplay code and UI Toolkit code that sets styles at runtime.
- Scale: set PanelSettings (or the uGUI CanvasScaler) to Scale With Screen Size with the reference resolution set to the Figma frame size. Then Figma px map 1:1.
- Not carried over: line height (no USS property), font weights other than normal and bold (each weight needs its own Font Asset), and font files (fonts cannot be resolved by family name; set `-unity-font-definition` per class).

### Unreal (UMG and CommonUI)

- `UITokenRows.h` declares `FUIColorToken`, `FUITypeToken` and `FUISizeToken` row structs. Add it to a game module and build once.
- `DT_UIColors.json`, `DT_UITypography.json`, `DT_UISizes.json`: drag each into the Content Browser and pick the matching row struct. Read them from widgets with Get Data Table Row, or from CommonUI style assets.
- Colors are converted from Figma's sRGB to linear `FLinearColor` with the standard sRGB curve, which is what Unreal's color pickers store. The original hex is kept in `Hex`.
- Font size: UMG measures points against a Font Resolution setting (Project Settings > Engine > User Interface > UMG Fonts). At the legacy 96 DPI setting a Figma px value must be multiplied by 0.75; at 72 DPI it carries over 1:1. The script assumes 96 unless given `--umg-dpi 72`. Ask the user which one the project uses if it is not obvious from `Config/DefaultEngine.ini`.
- Letter spacing is converted to UMG's unit of 1/1000 em.
- Scale: set the DPI Scale Curve so the Figma frame resolution maps to a scale of 1.0.
- Not carried over: line height (set Line Height Percentage on the text block) and the font assets themselves.

### Godot 4

- `ui_theme.tres` is a Theme resource. Every token sits on a custom theme type called `Tokens` (`Tokens/colors/rarity_epic`, `Tokens/constants/spacing_md`, `Tokens/font_sizes/h1`), and `default_font_size` comes from `body1` or `body` when present.
- Read values in GDScript with `get_theme_color("rarity_epic", "Tokens")`, `get_theme_constant("spacing_md", "Tokens")`, `get_theme_font_size("h1", "Tokens")`, or map them onto `Button`, `Label` and other types in the Theme editor. The script does not guess that mapping, because which token styles which control is a design decision.
- Set it project-wide with Project Settings > GUI > Theme > Custom.
- Scale: set the viewport size to the Figma frame size and the stretch mode to `canvas_items`.
- Not carried over: fonts (assign FontFile resources) and line height.

## Icons for engines

`figma-icons --target svg|png` (set automatically from `--target`):

| Engine | Default | Why |
| --- | --- | --- |
| Unity | `png` at 1x and 2x | SVG import needs the `com.unity.vectorgraphics` package; use `--icon-format svg` if it is installed |
| Unreal | `png` at 1x and 2x | No built-in SVG importer |
| Godot | `svg` | Godot imports SVG natively and rasterizes it at import time |

Each run also writes `icons.manifest.json` (`[{ name, file, width, height, scale }]`) so a sprite atlas or icon registry can be built from it. Packing the atlas itself is left to the engine (Unity Sprite Atlas, Unreal texture groups, Godot AtlasTexture).

## Naming conventions for game UI files in Figma

These are conventions, not requirements: `figma-extract` maps whatever groups the file has. Following them makes the output read well.

| Figma variable or style | Token | Engine name example |
| --- | --- | --- |
| `Rarity/Common` ... `Rarity/Legendary` | `colors.rarity.*` | `--color-rarity-legendary`, `RarityLegendary` |
| `Status/Health`, `Status/Mana`, `Status/Stamina` | `colors.status.*` | `--color-status-health` |
| `Focus/Ring` | `colors.focus.ring` | gamepad and keyboard focus outline |
| `Background/HUD` (usually semi-transparent) | `colors.background.hud` | |
| Collection `Radius` (FLOAT) | `radius.*` | `--radius-md` |
| Collection `Layout`: `Safe Area/X`, `Safe Area/Y` (FLOAT) | `layout.safeArea.*` | `--safe-area-x` |
