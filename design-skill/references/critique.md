# Critique

Read this when reviewing a screen, flow, mockup, Figma file, screenshot or live product. The goal is a review the user can act on, not a list of opinions.

## How to review

1. Restate what the design is for, who uses it and on what device, from the goal. Judge it against that, not against a generic ideal.
2. Walk the key tasks through the design as the persona would, screen by screen. Most real problems show up as a step where the user would hesitate, misread or get stuck.
3. Check it against the lenses below that apply.
4. Rank the findings and write them up in the format at the end.

## Lenses

**Usability heuristics (Nielsen's 10):** visibility of system status; match with the real world; user control and freedom; consistency and standards; error prevention; recognition rather than recall; flexibility and efficiency; aesthetic and minimalist design; help users recognize, diagnose and recover from errors; help and documentation.

**Visual:** hierarchy (is the most important thing the most prominent?), alignment and spacing consistency, type ramp, color used by role, density appropriate to the context.

**Accessibility:** contrast, target size, focus visibility and order, color-only meaning, text scaling. Numbers are in [app-web-ui.md](app-web-ui.md) and [game-ui.md](game-ui.md).

**Games, additionally:** glanceability during play, readability over the brightest and darkest scenes, gamepad focus order and back behavior, input glyphs, safe area, ultrawide and largest text scale, consistent color meaning, feedback on every action.

**States and edge cases:** empty, loading, error, overflow and long-text cases, first-time use.

## Severity

- **Blocker:** a user cannot complete a key task, or the design excludes a group of users (for example unreadable contrast, unreachable with a gamepad).
- **Major:** the task is completed with real difficulty, errors or confusion.
- **Minor:** friction or inconsistency that does not stop anyone.
- **Polish:** visual refinements.

## Write-up format

Lead with a two- or three-sentence verdict: what works, and the one or two changes that would matter most. Then the findings, most severe first, each with:

- **Where:** screen and element
- **Problem:** what goes wrong and for whom
- **Why it matters:** the heuristic, guideline or task it breaks
- **Fix:** a concrete change, sketched or described

Also name what works well and should be kept, so it does not get lost in a redesign. Keep praise honest and specific; do not soften real problems on the user's own work. For a class critique assignment, follow its required structure and evaluation method instead, and write it in the user's own voice when a writing-voice skill is available.
