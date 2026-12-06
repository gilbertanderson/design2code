#!/usr/bin/env node
// engine-tokens.mjs - turn design2code tokens into game-engine UI files.
//
// Input is the JSON token object that theme-convert already loads from theme.ts:
//   npx tsx -e "import('./theme.ts').then(m => console.log(JSON.stringify(m.theme ?? m.default)))" > tokens.json
//
// Usage:
//   node engine-tokens.mjs tokens.json --format unity-uss,unity-cs,unreal,godot --out ./out
//   options: --umg-dpi 96|72 (default 96)   --namespace Game.UI (Unity C#, default GameUI)
//
// No dependencies. Values come only from the token file; nothing is invented.
// Anything an engine cannot express is listed in the report instead of being guessed.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const ALL = ['unity-uss', 'unity-cs', 'unreal', 'godot'];

// ---------- args ----------
const argv = process.argv.slice(2);
const opt = (name, dflt) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? argv[i + 1] : dflt;
};
const input = argv.find((a, i) => !a.startsWith('--') && !(i > 0 && argv[i - 1].startsWith('--')));
if (!input) {
  console.error('usage: node engine-tokens.mjs tokens.json --format unity-uss,unreal --out dir');
  process.exit(2);
}
let formats = (opt('format', 'all')).split(',').map(s => s.trim()).filter(Boolean);
if (formats.includes('all')) formats = ALL;
const bad = formats.filter(f => !ALL.includes(f));
if (bad.length) { console.error(`unknown format(s): ${bad.join(', ')}`); process.exit(2); }
const outDir = opt('out', '.');
const umgDpi = Number(opt('umg-dpi', '96'));
if (![72, 96].includes(umgDpi)) { console.error('--umg-dpi must be 72 or 96'); process.exit(2); }
const namespace = opt('namespace', 'GameUI');

const raw = JSON.parse(readFileSync(input, 'utf8'));
const tokens = raw.theme ?? raw.default ?? raw;
if (!tokens.colors) { console.error('tokens have no colors'); process.exit(1); }

// ---------- helpers ----------
const notes = [];

/** Parse #rgb, #rgba, #rrggbb, #rrggbbaa, rgb(), rgba() into 0-255 channels + 0-1 alpha. */
export function parseColor(v) {
  const s = String(v).trim();
  let m = s.match(/^#([0-9a-f]{3,8})$/i);
  if (m) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = [...h].map(c => c + c).join('');
    if (h.length !== 6 && h.length !== 8) return null;
    const n = i => parseInt(h.slice(i, i + 2), 16);
    return { r: n(0), g: n(2), b: n(4), a: h.length === 8 ? +(n(6) / 255).toFixed(4) : 1 };
  }
  m = s.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)$/i);
  if (m) {
    let a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    return { r: Math.round(+m[1]), g: Math.round(+m[2]), b: Math.round(+m[3]), a };
  }
  return null;
}

/** sRGB 0-255 channel to linear 0-1 (IEC 61966-2-1 piecewise curve, as Unreal uses for FColor -> FLinearColor). */
export function srgbToLinear(c) {
  const x = c / 255;
  return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
}

const hex2 = n => n.toString(16).padStart(2, '0').toUpperCase();
const toHex = ({ r, g, b, a }) => `#${hex2(r)}${hex2(g)}${hex2(b)}${a < 1 ? hex2(Math.round(a * 255)) : ''}`;
const f4 = n => +n.toFixed(4);
const px = v => {
  if (typeof v === 'number') return v;
  const m = String(v).trim().match(/^(-?[\d.]+)(px)?$/);
  return m ? parseFloat(m[1]) : null;
};
const kebab = s => String(s).replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/[\s_/.]+/g, '-').toLowerCase();
const snake = s => kebab(s).replace(/-/g, '_');
const pascal = s => kebab(s).split('-').filter(Boolean).map(w => w[0].toUpperCase() + w.slice(1)).join('');

/** Flatten colors into [{ path: ['primary','main'], value }]. */
function flatColors(colors, prefix = []) {
  const out = [];
  for (const [k, v] of Object.entries(colors || {})) {
    if (v && typeof v === 'object') out.push(...flatColors(v, [...prefix, k]));
    else out.push({ path: [...prefix, k], value: v });
  }
  return out;
}
const colorList = flatColors(tokens.colors).map(c => {
  const rgba = parseColor(c.value);
  if (!rgba) notes.push(`color ${c.path.join('.')} = "${c.value}" is not hex or rgb(a); skipped`);
  return { ...c, rgba };
}).filter(c => c.rgba);

/** Typography styles as [{ name, fontFamily, sizePx, weight, letterSpacingPx, lineHeight }]. */
function typeList() {
  const t = tokens.typography || {};
  const src = { ...(t.variants || {}) };
  for (const [k, v] of Object.entries(t)) {
    if (k !== 'variants' && v && typeof v === 'object' && 'fontSize' in v && !(k in src)) src[k] = v;
  }
  return Object.entries(src).map(([name, s]) => {
    const sizePx = px(s.fontSize);
    if (sizePx === null) notes.push(`typography ${name}: fontSize "${s.fontSize}" is not px; skipped`);
    let ls = null;
    if (s.letterSpacing !== undefined) {
      const str = String(s.letterSpacing).trim();
      if (str.endsWith('%') && sizePx !== null) ls = f4((parseFloat(str) / 100) * sizePx);
      else ls = px(str);
      if (ls === null) notes.push(`typography ${name}: letterSpacing "${s.letterSpacing}" not convertible; dropped`);
    }
    return {
      name,
      fontFamily: s.fontFamily ?? t.fontFamily ?? null,
      sizePx,
      weight: s.fontWeight === undefined ? null : Number(s.fontWeight),
      letterSpacingPx: ls,
      lineHeight: s.lineHeight ?? null,
    };
  }).filter(s => s.sizePx !== null);
}
const typeStyles = typeList();

/** Numeric scales (spacing, radius, ...) as [{ name, value }] in px. */
function scale(obj, label) {
  return Object.entries(obj || {}).map(([k, v]) => {
    const n = px(v);
    if (n === null) notes.push(`${label}.${k} = "${v}" is not px; skipped`);
    return { name: k, value: n };
  }).filter(s => s.value !== null);
}
const spacing = scale(tokens.spacing, 'spacing');
const radius = scale(tokens.radius, 'radius');
const layout = tokens.layout || {};
const safeArea = scale(layout.safeArea, 'layout.safeArea');

const files = [];
const emit = (name, content) => files.push({ name, content });

// ---------- Unity UI Toolkit (USS + TSS) ----------
function unityUss() {
  let s = '/* GameTheme.uss - generated by design2code. Do not edit by hand; re-run the pipeline. */\n';
  if (layout.referenceWidth && layout.referenceHeight) {
    s += `/* Designed at ${layout.referenceWidth}x${layout.referenceHeight}: set PanelSettings > Scale Mode = Scale With Screen Size, Reference Resolution = ${layout.referenceWidth}x${layout.referenceHeight}. */\n`;
  }
  s += ':root {\n';
  for (const c of colorList) s += `    --color-${c.path.map(kebab).join('-')}: ${c.rgba.a < 1 ? `rgba(${c.rgba.r}, ${c.rgba.g}, ${c.rgba.b}, ${c.rgba.a})` : toHex(c.rgba)};\n`;
  for (const t of typeStyles) {
    s += `    --font-size-${kebab(t.name)}: ${t.sizePx}px;\n`;
    if (t.letterSpacingPx !== null) s += `    --letter-spacing-${kebab(t.name)}: ${t.letterSpacingPx}px;\n`;
  }
  for (const x of spacing) s += `    --spacing-${kebab(x.name)}: ${x.value}px;\n`;
  for (const x of radius) s += `    --radius-${kebab(x.name)}: ${x.value}px;\n`;
  for (const x of safeArea) s += `    --safe-area-${kebab(x.name)}: ${x.value}px;\n`;
  s += '}\n';

  const fams = new Set();
  for (const t of typeStyles) {
    s += `\n.text-${kebab(t.name)} {\n    font-size: var(--font-size-${kebab(t.name)});\n`;
    if (t.letterSpacingPx !== null) s += `    letter-spacing: var(--letter-spacing-${kebab(t.name)});\n`;
    if (t.weight !== null && t.weight >= 600) s += '    -unity-font-style: bold;\n';
    if (t.fontFamily) {
      fams.add(t.fontFamily);
      s += `    /* font: ${t.fontFamily}${t.weight ? ` ${t.weight}` : ''} -> add -unity-font-definition: url("project://database/Assets/...") for this font asset */\n`;
    }
    s += '}\n';
    if (t.lineHeight !== null) notes.push(`unity-uss: line-height ${t.lineHeight} on ${t.name} has no USS equivalent; dropped`);
    if (t.weight !== null && t.weight !== 400 && t.weight !== 700) notes.push(`unity-uss: weight ${t.weight} on ${t.name} needs its own font asset (USS only has normal/bold)`);
  }
  if (fams.size) notes.push(`unity-uss: create Font Assets for ${[...fams].join(', ')} and set -unity-font-definition (fonts cannot be resolved by name)`);
  emit('GameTheme.uss', s);
  emit('GameTheme.tss', '@import url("unity-theme://default");\n@import url("GameTheme.uss");\n');
}

// ---------- Unity C# (uGUI / runtime code) ----------
function unityCs() {
  const ind = '        ';
  let s = `// UITokens.cs - generated by design2code. Do not edit by hand; re-run the pipeline.\nusing UnityEngine;\n\nnamespace ${namespace}\n{\n    public static class UITokens\n    {\n`;
  s += '        public static class Colors\n        {\n';
  for (const c of colorList) {
    const { r, g, b, a } = c.rgba;
    s += `${ind}    public static readonly Color32 ${pascal(c.path.join('-'))} = new Color32(${r}, ${g}, ${b}, ${Math.round(a * 255)});\n`;
  }
  s += '        }\n\n        public static class FontSizes\n        {\n';
  for (const t of typeStyles) s += `${ind}    public const float ${pascal(t.name)} = ${t.sizePx}f;\n`;
  s += '        }\n';
  const block = (title, list) => {
    if (!list.length) return;
    s += `\n        public static class ${title}\n        {\n`;
    for (const x of list) s += `${ind}    public const float ${pascal(x.name)} = ${x.value}f;\n`;
    s += '        }\n';
  };
  block('Spacing', spacing);
  block('Radius', radius);
  block('SafeArea', safeArea);
  if (layout.referenceWidth && layout.referenceHeight) {
    s += `\n        // Set CanvasScaler to Scale With Screen Size with this reference resolution.\n        public static readonly Vector2 ReferenceResolution = new Vector2(${layout.referenceWidth}f, ${layout.referenceHeight}f);\n`;
  }
  s += '    }\n}\n';
  emit('UITokens.cs', s);
}

// ---------- Unreal (DataTables + row structs) ----------
function unreal() {
  const header = `// UITokenRows.h - generated by design2code. Row structs for the DT_UI* DataTables.
// Add to your game module, build, then import each DT_UI*.json as a DataTable using the matching row struct.
#pragma once

#include "CoreMinimal.h"
#include "Engine/DataTable.h"
#include "UITokenRows.generated.h"

USTRUCT(BlueprintType)
struct FUIColorToken : public FTableRowBase
{
	GENERATED_BODY()

	// Linear color, ready for UMG brushes and materials.
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "UI Tokens")
	FLinearColor Color = FLinearColor::White;

	// Original sRGB hex from Figma, for reference.
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "UI Tokens")
	FString Hex;
};

USTRUCT(BlueprintType)
struct FUITypeToken : public FTableRowBase
{
	GENERATED_BODY()

	// UMG font size (already converted for the project's Font Resolution setting).
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "UI Tokens")
	float Size = 16.f;

	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "UI Tokens")
	int32 Weight = 400;

	// UMG letter spacing is in 1/1000 em.
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "UI Tokens")
	int32 LetterSpacing = 0;

	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "UI Tokens")
	FString FontFamily;
};

USTRUCT(BlueprintType)
struct FUISizeToken : public FTableRowBase
{
	GENERATED_BODY()

	// Slate units (pixels at DPI scale 1.0).
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "UI Tokens")
	float Value = 0.f;
};
`;
  emit('UITokenRows.h', header);

  emit('DT_UIColors.json', JSON.stringify(colorList.map(c => ({
    Name: pascal(c.path.join('-')),
    Color: { R: f4(srgbToLinear(c.rgba.r)), G: f4(srgbToLinear(c.rgba.g)), B: f4(srgbToLinear(c.rgba.b)), A: f4(c.rgba.a) },
    Hex: toHex(c.rgba),
  })), null, 2) + '\n');

  const sizeFactor = umgDpi === 96 ? 0.75 : 1;
  emit('DT_UITypography.json', JSON.stringify(typeStyles.map(t => ({
    Name: pascal(t.name),
    Size: f4(t.sizePx * sizeFactor),
    Weight: t.weight ?? 400,
    LetterSpacing: t.letterSpacingPx === null ? 0 : Math.round((t.letterSpacingPx / t.sizePx) * 1000),
    FontFamily: t.fontFamily ?? '',
  })), null, 2) + '\n');
  if (umgDpi === 96) notes.push('unreal: font sizes multiplied by 0.75 for the legacy 96 DPI Font Resolution; pass --umg-dpi 72 if the project uses 72 DPI (Project Settings > Engine > User Interface > UMG Fonts)');
  for (const t of typeStyles) if (t.lineHeight !== null) notes.push(`unreal: line-height ${t.lineHeight} on ${t.name} goes in the text block's Line Height Percentage by hand; not in the DataTable`);

  const sizes = [
    ...spacing.map(x => ({ Name: `Spacing${pascal(x.name)}`, Value: x.value })),
    ...radius.map(x => ({ Name: `Radius${pascal(x.name)}`, Value: x.value })),
    ...safeArea.map(x => ({ Name: `SafeArea${pascal(x.name)}`, Value: x.value })),
  ];
  if (sizes.length) emit('DT_UISizes.json', JSON.stringify(sizes, null, 2) + '\n');
  if (layout.referenceWidth && layout.referenceHeight) {
    notes.push(`unreal: designed at ${layout.referenceWidth}x${layout.referenceHeight}; set the DPI Scale Curve so that resolution maps to 1.0 (Project Settings > Engine > User Interface)`);
  }
}

// ---------- Godot 4 (Theme resource) ----------
function godot() {
  const g = n => +(n / 255).toFixed(4);
  let s = '[gd_resource type="Theme" format=3]\n\n[resource]\n';
  const body = typeStyles.find(t => ['body1', 'body'].includes(t.name));
  if (body) s += `default_font_size = ${Math.round(body.sizePx)}\n`;
  for (const c of colorList) s += `Tokens/colors/${snake(c.path.join('-'))} = Color(${g(c.rgba.r)}, ${g(c.rgba.g)}, ${g(c.rgba.b)}, ${f4(c.rgba.a)})\n`;
  for (const x of spacing) s += `Tokens/constants/spacing_${snake(x.name)} = ${Math.round(x.value)}\n`;
  for (const x of radius) s += `Tokens/constants/radius_${snake(x.name)} = ${Math.round(x.value)}\n`;
  for (const x of safeArea) s += `Tokens/constants/safe_area_${snake(x.name)} = ${Math.round(x.value)}\n`;
  for (const t of typeStyles) s += `Tokens/font_sizes/${snake(t.name)} = ${Math.round(t.sizePx)}\n`;
  emit('ui_theme.tres', s);
  notes.push('godot: values live on the custom theme type "Tokens"; read them with get_theme_color("primary_main", "Tokens") or map them onto Button/Label items in the Theme editor');
  if (typeStyles.some(t => t.fontFamily)) notes.push('godot: fonts are not set; assign FontFile resources per type in the Theme editor');
  if (layout.referenceWidth && layout.referenceHeight) {
    notes.push(`godot: designed at ${layout.referenceWidth}x${layout.referenceHeight}; set display/window/size/viewport_width/height to match and stretch mode to canvas_items`);
  }
}

const gens = { 'unity-uss': unityUss, 'unity-cs': unityCs, unreal, godot };
const results = [];
for (const f of formats) {
  const before = files.length;
  try { gens[f](); results.push({ format: f, ok: true, files: files.slice(before).map(x => x.name) }); }
  catch (e) { results.push({ format: f, ok: false, error: e.message }); }
}

mkdirSync(outDir, { recursive: true });
for (const { name, content } of files) writeFileSync(join(outDir, name), content);

console.log(JSON.stringify({ outDir, results, notes: [...new Set(notes)] }, null, 2));
process.exit(results.some(r => !r.ok) ? 1 : 0);
