# Design2Code Superpower

> Transform Figma designs into production-ready code: design tokens → multiple formats → React icons → Storybook stories, or straight into Unity, Unreal and Godot game UI

**Try it:** [gilbertanderson.com/design2code](https://gilbertanderson.com/design2code/) runs the theme converter in your browser · **Read the write-up:** [I taught Claude Code to turn a Figma file into a design system](https://medium.com/@gilbertanderson/i-taught-claude-code-to-turn-a-figma-file-into-a-design-system-6b348ccd2274) · **More of my work:** [gilbertanderson.com](https://gilbertanderson.com/)

## Overview

**design2code** is a superpower (collection of focused skills) that automates the design-to-code pipeline:

```
Figma File → Design Tokens → Multi-Format Output → React Icons → Storybook Stories
```

**What it generates:**
- Design tokens (colors, typography, spacing)
- Framework-specific themes (MUI, Tailwind, SCSS, CSS, styled-components)
- React icon components with proper props and accessibility
- Storybook stories showcasing your design system
- **For games:** Unity UI Toolkit stylesheets and C# constants, Unreal DataTables, a Godot Theme, and engine-ready SVG/PNG icons

## Quick Start

```bash
# Full pipeline
/design2code https://www.figma.com/file/YOUR_FILE_ID/YourDesign?node-id=NODE_ID

# With format selection
/design2code https://figma.com/file/... --format mui,tailwind

# Skip optional features
/design2code https://figma.com/file/... --no-icons --no-stories

# Game UI (run from the game project folder, or pass --target)
/design2code https://figma.com/file/... --target unity
```

## Installation

The skill lives in the `skill/` folder of this repo. Clone the repo, then copy `skill/` into Claude Code's skills folder under the name `design2code`:

```bash
git clone https://github.com/gilbertanderson/design2code.git
cp -r design2code/skill ~/.claude/skills/design2code
```

On Windows (PowerShell), the skills folder is `$env:USERPROFILE\.claude\skills`:

```powershell
git clone https://github.com/gilbertanderson/design2code.git
Copy-Item -Recurse design2code\skill "$env:USERPROFILE\.claude\skills\design2code"
```

After copying, `~/.claude/skills/design2code/SKILL.md` should exist, and `/design2code` is available in Claude Code. To update later, pull the repo and copy `skill/` over again.

The four sub-skills (`figma-extract`, `theme-convert`, `figma-icons`, `theme-stories`) are inside `skill/` and are used by `/design2code`. They are not available as their own slash commands. To run one by itself, copy its folder from `skill/` into the skills folder as well, for example `skill/figma-extract` into `~/.claude/skills/figma-extract`.

### Companion skill: /design

`design-skill/` is a separate skill for the design work that comes before the code. It opens with a short /goal interview (what you are designing, platform and input, stage, deliverable), then helps with research and personas, user flows and wireframes, mockups and critique, for games as well as apps and websites. When the design is approved it hands off to `/design2code`, and it sets up Figma token names that design2code exports without hand work, and for games it covers how Figma, Blender, the engine and an assistant like Aura AI divide the work.

```bash
cp -r design2code/design-skill ~/.claude/skills/design
```

```powershell
Copy-Item -Recurse design2code\design-skill "$env:USERPROFILE\.claude\skills\design"
```

On claude.ai, zip the `design-skill` folder and upload it as a skill.

**Repository layout**

```
design2code/
├── README.md
├── design-skill/           # companion /design skill: copy into ~/.claude/skills/design
│   ├── SKILL.md
│   └── references/         # game-ui, app-web-ui, ux-process, critique
├── skill/                  # the skill: copy this folder into ~/.claude/skills/design2code
│   ├── SKILL.md            # entry point for /design2code
│   ├── SUPERPOWER.md       # full pipeline instructions
│   ├── game-targets.md     # Unity / Unreal / Godot reference
│   ├── scripts/engine-tokens.mjs  # tokens → engine files (no dependencies)
│   ├── figma-extract/SKILL.md
│   ├── theme-convert/SKILL.md
│   ├── figma-icons/SKILL.md
│   └── theme-stories/SKILL.md
└── examples/
    ├── mui-plugin/         # fixtures from the MUI Figma plugin
    └── game/               # game UI token fixture + generated engine files
```

**Prerequisites:**
- **Figma Desktop MCP** (preferred) OR Figma API token
- Node.js 16+ (for TypeScript validation)
- Optional: Storybook 7+ (for story viewing)
- For game targets: Unity 2021.2+ (UI Toolkit runtime) or 6, Unreal Engine 5, or Godot 4

**Figma Desktop MCP Setup:**
1. Install Figma Desktop app
2. Configure MCP server in Claude Code settings
3. Open your Figma file in Desktop app

**Figma API Token (fallback):**
1. Go to Figma Settings → Account → Personal Access Tokens
2. Generate new token
3. Use with `--api-token` flag

## Sub-Skills

This superpower orchestrates 4 independent sub-skills:

| Skill | Purpose | Can Use Standalone |
|-------|---------|-------------------|
| `/figma-extract` | Figma → theme.ts | ✅ Yes |
| `/theme-convert` | theme.ts → formats | ✅ Yes |
| `/figma-icons` | Figma → React icons | ✅ Yes |
| `/theme-stories` | themes → Storybook | ✅ Yes |

## Usage

### Full Pipeline

```bash
/design2code <figma-url>
```

Runs complete pipeline:
1. Extracts design tokens → `theme.ts`
2. Generates format files (auto-detected from package.json)
3. Extracts icons → `icons/*.tsx`
4. Generates Storybook stories

### Format Selection

```bash
# MUI only
/design2code <figma-url> --format mui

# Multiple formats
/design2code <figma-url> --format mui,tailwind,scss

# All formats
/design2code <figma-url> --format all
```

**Available formats:**
- `mui` - Material-UI (theme.mui.ts + theme.mui.json)
- `mui-plugin` - MUI Figma plugin import JSON (theme.mui-plugin.json)
- `tailwind` - Tailwind CSS (tailwind.config.js)
- `scss` - Sass variables (theme.scss)
- `css` - CSS custom properties (theme.css)
- `styled` - styled-components (theme.styled.ts)
- `unity-uss`, `unity-cs`, `unreal`, `godot`, `all-engines` - game engine formats (see [Game UI](#game-ui-unity-unreal-godot))

### Optional Features

```bash
# Skip icons
/design2code <figma-url> --no-icons

# Skip stories
/design2code <figma-url> --no-stories

# Design tokens and formats only
/design2code <figma-url> --no-icons --no-stories
```

### With Validation

```bash
# Run Storybook MCP validation
/design2code <figma-url> --validate
```

Requires:
- Storybook v10.3+
- @storybook/addon-mcp installed
- Storybook dev server running

### API Token Fallback

```bash
# Use REST API instead of MCP
/design2code <figma-url> --api-token figd_abc123...
```

Use when:
- Figma Desktop MCP unavailable
- Working in headless environment
- Desktop app not installed

## Game UI (Unity, Unreal, Godot)

Game UI designers mostly work in Figma too, but the result has to be rebuilt inside an engine, with its own units, color spaces and font rules. With `--target`, design2code takes the same Figma tokens there.

```bash
/design2code <figma-url> --target unity     # GameTheme.uss + GameTheme.tss + UITokens.cs, PNG icons
/design2code <figma-url> --target unreal    # UITokenRows.h + DT_UIColors/Typography/Sizes.json, PNG icons
/design2code <figma-url> --target godot     # ui_theme.tres, SVG icons
```

The target is auto-detected when you run from a Unity, Unreal or Godot project folder. Engine files come from `skill/scripts/engine-tokens.mjs`, which does the conversions in code instead of by hand:

- **Unity:** every token as a USS custom property (`var(--color-rarity-epic)`), a `.text-<variant>` class per type style, a TSS theme for PanelSettings, and the same values as `Color32`/`float` constants for uGUI.
- **Unreal:** row structs plus DataTable JSON. Colors are converted from Figma's sRGB to linear `FLinearColor`, font sizes are adjusted for the project's UMG Font Resolution (`--umg-dpi 96|72`), and letter spacing is converted to 1/1000 em.
- **Godot 4:** a Theme resource with every token on a `Tokens` theme type, read with `get_theme_color("rarity_epic", "Tokens")`.
- **Icons:** plain `.svg`, or `.png` at 1x/2x exported from Figma, plus `icons.manifest.json` for atlases.
- **Game tokens:** corner radius, safe-area margins and the reference resolution (the Figma frame size the engine scales from) are picked up when the file defines them. Color groups such as `Rarity/*`, `Status/*` and `Focus/Ring` come through as ordinary groups.

Whatever an engine cannot take (USS has no line height, fonts must be imported as assets, and so on) is listed in the run report rather than guessed. You can try the converter without Figma:

```bash
node skill/scripts/engine-tokens.mjs examples/game/tokens.json --format all --out /tmp/engine-out
```

Setup steps per engine and the suggested Figma naming for game UI files are in [skill/game-targets.md](skill/game-targets.md).

**Works with the rest of a game pipeline.** Figma is the source of the tokens. Blender renders can supply 3D icons and item portraits (export transparent PNGs at 1x and 2x and name them like the Figma icons). Unity, Unreal and Godot receive the generated files, and an in-engine assistant such as Aura AI can build the screens from them in Unity or Unreal (for Godot, Aura offers a playtesting agent rather than a builder). The companion `/design` skill writes the handoff spec that assistant needs: engine and version, token file locations, screens with every state, gamepad focus order and the reference resolution.

## MUI Figma Plugin Support

design2code follows the conventions of the [MUI Importer & Exporter](https://github.com/mui/hackathon-figma-plugin) Figma plugin, so a design file prepared with the plugin can feed the pipeline and a generated theme can be loaded back into Figma.

**What the plugin expects in the Figma file**
- Palette: local *paint styles* named `Group/Field` (`Primary/Main`, `Primary/Contrast`, `Text/Primary`, `Divider`, ...) for `primary secondary error warning info success common grey text divider background action`. Importing a palette creates these styles, plus `Group/States/*` for the six palette groups.
- Typography: local *text styles* named `Typography/H1` ... `Typography/Overline` (13 variants: h1-h6, subtitle1/2, body1/2, button, caption, overline). **These must already exist**: importing typography only updates them and does nothing if they are missing.

**One-time plugin setup** (the plugin is a hackathon prototype with no published release; these steps come from its repo layout, `package.json`, and `manifest.json`, and were not run end to end here)
1. `git clone https://github.com/mui/hackathon-figma-plugin.git && cd hackathon-figma-plugin`
   (A fork, [gilbertanderson/mui-figma-sync-plugin](https://github.com/gilbertanderson/mui-figma-sync-plugin), exists for AI-assisted improvements; at the time of writing its `master` has the same code as upstream, so use the MUI repo until the fork diverges.)
2. `yarn install && yarn build` (webpack writes `dist/code.js` and `dist/ui.html`)
3. In Figma Desktop: Plugins → Development → Import plugin from manifest... → choose `manifest.json`
4. Run it from Plugins → Development → MUI Importer & Exporter. It shows two buttons: **Upload theme** (takes a `.json` file) and **Export theme** (downloads `data.json`). The plugin closes after each action, so reopen it for the next one.

**Workflow A: Figma file → code**
1. In the plugin, click **Export theme**; save the download, for example as `exported-theme.json`.
2. `/design2code --from-mui-json exported-theme.json --format mui,tailwind` (no Figma access needed), or run `/design2code <figma-url>` and the extractor reads the same paint/text styles directly.

**Workflow B: code/tokens → Figma file**
1. `/design2code <figma-url> --format mui,mui-plugin` (or `/theme-convert theme.ts --format mui-plugin`) writes `theme.mui-plugin.json`.
2. Make sure the 13 `Typography/*` text styles exist in the target file.
3. Open the plugin, click **Upload theme**, choose `theme.mui-plugin.json`. A notification confirms the import.

**Limits and troubleshooting**
- Typography import ignores `lineHeight`, `spacing`, `shape`, `breakpoints`, and `palette.mode`; they never round-trip through Figma. design2code does still read line height from the text styles.
- The plugin fails on function-valued typography and on plain `em` font sizes, so generated JSON uses `px` only.
- Fonts used in the theme must be available in Figma, or typography import errors.
- Colours must be hex, `rgb(a)`, or `hsl(a)`; named colours and `var(--x)` fail for that style.
- Palette keys outside the supported list, and style names deeper than two levels, are ignored.
- Examples: `examples/mui-plugin/` (fixtures from the plugin repo). See `skill/SUPERPOWER.md` for pipeline flags.

## Output Files

After running `/design2code`, you'll have:

```
project/
├── theme.ts                    # Base TypeScript design tokens
├── theme.mui.ts                # Material-UI theme
├── theme.mui.json              # Material-UI JSON
├── theme.mui-plugin.json       # Import file for the MUI Figma plugin
├── tailwind.config.js          # Tailwind config
├── theme.scss                  # Sass variables
├── theme.css                   # CSS custom properties
├── theme.styled.ts             # styled-components
├── icons/
│   ├── SearchIcon.tsx          # Icon components
│   ├── CloseIcon.tsx
│   └── index.ts                # Barrel export
├── Colors.stories.tsx          # Storybook stories
├── Typography.stories.tsx
├── Spacing.stories.tsx
└── Icons.stories.tsx
```

## Using Generated Files

### TypeScript Theme

```typescript
import { theme } from './theme';

function MyComponent() {
  return (
    <button style={{
      backgroundColor: theme.colors.primary.main,
      padding: theme.spacing.md,
      fontFamily: theme.typography.fontFamily,
    }}>
      Click me
    </button>
  );
}
```

### Material-UI

```typescript
import { ThemeProvider } from '@mui/material/styles';
import { theme } from './theme.mui';

function App() {
  return (
    <ThemeProvider theme={theme}>
      <Button color="primary">MUI Button</Button>
    </ThemeProvider>
  );
}
```

### Tailwind CSS

```jsx
// tailwind.config.js is auto-generated
// Use utility classes:
<button className="bg-primary hover:bg-primary-dark text-white px-md py-sm">
  Tailwind Button
</button>
```

### Icons

```typescript
import { SearchIcon, CloseIcon } from './icons';

<SearchIcon size={24} color={theme.colors.primary.main} aria-label="Search" />
<CloseIcon size={16} color="currentColor" />
```

### Storybook

```bash
# View generated stories
npm run storybook

# Navigate to "Design Tokens" section
# See: Colors, Typography, Spacing, Icons
```

## Standalone Sub-Skills

Use individual skills for specific tasks:

### Extract Design Tokens Only

```bash
/figma-extract https://figma.com/file/...
```

Generates: `theme.ts`

### Convert Existing Theme

```bash
/theme-convert theme.ts --format tailwind
```

Works on any `theme.ts` file (not just from Figma).

### Extract Icons Only

```bash
/figma-icons https://figma.com/file/...
```

Generates: `icons/*.tsx`

### Generate Stories

```bash
/theme-stories theme.ts icons/
```

Generates: `*.stories.tsx`

## Error Handling

The superpower includes comprehensive error handling:

### MCP Unavailable

```
❌ Figma Desktop MCP not available

Resolution:
  1. Ensure Figma Desktop app is running
  2. Open your Figma file
  3. Check MCP config in Claude Code settings
  
Fallback: /design2code <url> --api-token YOUR_TOKEN
```

### Partial Failures

```
⚠️  Pipeline partially completed

✓ Design tokens extracted
✓ Formats generated (2/3)
✗ Stories failed - Storybook not installed

Partial success - review generated files
```

### Format-Specific Errors

```
⚠️  Generated 2/3 formats

✓ theme.mui.ts
✓ tailwind.config.js
✗ theme.scss - Parse error

2 formats ready to use
```

## Troubleshooting

### Figma Connection Issues

**Problem:** MCP connection fails

**Solutions:**
1. Verify Figma Desktop is running
2. Check file is open in Desktop app
3. Review MCP config: `~/.config/claude/mcp.json`
4. Try API token fallback: `--api-token`

### No Formats Generated

**Problem:** Only theme.ts created, no format files

**Solutions:**
1. Check package.json has framework dependencies
2. Specify formats explicitly: `--format mui,tailwind`
3. Use `--format all` to generate everything

### Stories Don't Load

**Problem:** Stories not visible in Storybook

**Solutions:**
1. Install Storybook: `npx storybook@latest init`
2. Check `.storybook/main.js` includes `*.stories.tsx`
3. Restart dev server: `npm run storybook`
4. Verify imports are correct

### Icons Look Broken

**Problem:** Icon SVGs not rendering correctly

**Solutions:**
1. Check Figma URL points to icon frames/components
2. Verify viewBox is correct in generated components
3. Test with simple color: `<Icon color="#FF0000" />`
4. Report persistent issues

### Validation Fails

**Problem:** `--validate` flag doesn't work

**Solutions:**
1. Ensure Storybook v10.3+: `npm list storybook`
2. Install MCP addon: `npx storybook add @storybook/addon-mcp`
3. Start dev server: `npm run storybook`
4. Check server running on port 6006

## Performance

**Small files (≤10 variables, ≤5 icons):**
- Execution time: 10-20 seconds
- No subagent batching

**Large files (>50 variables, >15 icons):**
- Execution time: 60-120 seconds
- Parallel subagent batching
- Progress updates during execution

**Tips for faster execution:**
- Extract specific nodes instead of entire file
- Skip optional features if not needed
- Use --format flag to limit output formats

## Examples

### Design System Extraction

```bash
# Extract complete design system
/design2code https://figma.com/file/ABC123/DesignSystem?node-id=1-2 --format all

# Generates all formats + icons + stories
# ~30 seconds for typical design system
```

### Component Library

```bash
# Extract design tokens + MUI theme + icons
/design2code https://figma.com/file/ABC123/Components --format mui --no-stories

# Skip stories for component-only library
# Focus on theme and icon extraction
```

### Tailwind Project

```bash
# Extract for Tailwind project
/design2code https://figma.com/file/ABC123/TailwindDesign --format tailwind,css

# Generates tailwind.config.js + CSS fallback
# No MUI or styled-components
```

### Design Token Update Workflow

```bash
# 1. Extract latest design tokens
/figma-extract https://figma.com/file/ABC123/Tokens

# 2. Convert to formats
/theme-convert theme.ts --format mui,tailwind

# 3. Regenerate stories
/theme-stories theme.ts icons/ --validate

# Incremental updates without full pipeline
```

## Contributing

Found a bug or want to improve a sub-skill?

1. Identify affected sub-skill
2. Edit relevant `SKILL.md` file:
   - `skill/figma-extract/SKILL.md`
   - `skill/theme-convert/SKILL.md`
   - `skill/figma-icons/SKILL.md`
   - `skill/theme-stories/SKILL.md`
3. Test sub-skill independently
4. Test full pipeline

## Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md) for technical details.

## Version Compatibility

| Tool | Minimum Version | Recommended |
|------|----------------|-------------|
| Figma Desktop MCP | Any | Latest |
| Storybook | v7.0 (CSF 3.0) | v10.3+ (for MCP) |
| Material-UI | v5.0 | v5.latest |
| Tailwind CSS | v3.0 | v3.latest |
| React | v16.8 (hooks) | v18+ |
| TypeScript | v4.0 | v5+ |
| Node.js | v16 | v20+ |

## License

MIT. See [LICENSE](LICENSE).

## Support

- **Documentation:** This README + the SKILL.md files in `skill/`
- **Issues:** [Open an issue on this repository](https://github.com/gilbertanderson/design2code/issues)
- **Examples:** See `examples/` directory

---

**Built with [Claude Code](https://github.com/anthropics/claude-code)** by [Gilbert Anderson](https://gilbertanderson.com/)
