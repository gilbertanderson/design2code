# App and web UI

Read this for Visual and Critique work on websites, web apps, mobile apps and desktop apps.

## Layout and hierarchy

- One primary action per screen, visually dominant; secondary actions quieter.
- A spacing scale (4 or 8 px base) and a grid, used everywhere. Inconsistent spacing reads as broken even when users cannot say why.
- Group related items by proximity and alignment before reaching for boxes and lines.
- Design mobile first for responsive web, then add breakpoints (for example 600, 900, 1200 px) where the layout actually breaks.

## Type and color

- A small type ramp (H1 to H6, body, caption, button) with one or two families. Body text 16 px on web is a safe default.
- Color roles, not raw colors: primary, secondary, error, warning, success, text primary and secondary, background, divider. Name them as tokens from the start so `/design2code` can export them to MUI, Tailwind or CSS.
- Plan dark mode as a second set of values for the same roles, not a separate design.

## Components and states

Use an existing system where it fits (MUI, Material 3, Apple HIG, the team's own) instead of drawing every control from scratch. Every interactive component needs default, hover, focus, pressed, disabled, and where relevant loading, error and empty states.

## Accessibility (WCAG 2.2 AA)

- Contrast: 4.5:1 for normal text, 3:1 for large text and for UI component boundaries and icons.
- Target size: at least 24 by 24 CSS px (AA); 44 pt on iOS and 48 dp on Android are the platform norms.
- Visible keyboard focus on everything interactive, in a logical order.
- Do not use color alone to carry meaning; pair it with text or an icon.
- Labels on every form field, errors explained in text next to the field.

## Content

Write real copy in the designs, never lorem ipsum: button labels as verbs ("Claim plot", not "Submit"), error messages that say what happened and what to do, empty states that point to the first action.
