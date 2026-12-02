---
name: "FITTER Editorial Styling System"
description: "Warm editorial fashion-house design system for FITTER, an AI personal stylist platform pairing body-spec analysis with shoppable outfit curation."
---

## Overview

FITTER (피터) is an AI personal stylist service where users upload a photo and enter their height and weight to receive tailored outfit looks linked to shoppable apparel items. The design system pairs the warmth of a print fashion lookbook with the clarity of a modern fitting studio. Generous editorial typography, crisp tonal card layers, and deep crimson accents guide users effortlessly from body-spec input to curated looks without visual noise.

## Colors

The palette pairs a deep editorial crimson primary with an indigo-slate secondary and warm linen-tinted surfaces. Light mode is the default experience, evoking high-end lookbook paper (`#FFF8F7` and `#FFFFFF` elevated cards), while dark mode provides an evening atelier alternative.

- **Primary:** Deep Crimson (`#7D1017` / `#9E2A2B`) anchors primary CTAs, active tabs, and fit-match highlights.
- **Secondary:** Indigo Slate (`#5A5C79`) supports secondary badges, garment category tags, and neutral controls.
- **Surfaces:** Layered warm paper tones (`surface`, `surface-container-lowest`, `surface-container-low`, `surface-container`) separate input studios from lookbook cards without heavy borders.

```yaml
colors:
  accent: "#9E2A2B"
  success: "#1B5E4A"
  warning: "#B45309"
  light:
    primary: "#7D1017"
    on-primary: "#FFFFFF"
    primary-container: "#9E2A2B"
    on-primary-container: "#FFDAD7"
    secondary: "#5A5C79"
    on-secondary: "#FFFFFF"
    secondary-container: "#DCDDFF"
    on-secondary-container: "#2B2E48"
    tertiary: "#00464C"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#005F67"
    on-tertiary-container: "#CBF9FF"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FFF8F7"
    on-background: "#251918"
    surface: "#FFF8F7"
    surface-dim: "#ECD5D3"
    surface-bright: "#FFF8F7"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#FFF0EF"
    surface-container: "#FFE9E7"
    surface-container-high: "#FAE3E1"
    surface-container-highest: "#F4DDDB"
    on-surface: "#251918"
    surface-variant: "#FCDBD8"
    on-surface-variant: "#58413F"
    outline: "#8B716F"
    outline-variant: "#DFBFBC"
    inverse-surface: "#3B2D2C"
    inverse-on-surface: "#FFEDEB"
    inverse-primary: "#FFB3AE"
  dark:
    primary: "#FFB3AE"
    on-primary: "#68000C"
    primary-container: "#9E2A2B"
    on-primary-container: "#FFB9B4"
    secondary: "#C2C4E5"
    on-secondary: "#2B2E48"
    secondary-container: "#444763"
    on-secondary-container: "#DFE0FF"
    tertiary: "#8BD2DB"
    on-tertiary: "#00363B"
    tertiary-container: "#005F67"
    on-tertiary-container: "#8FD6DF"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#1C1010"
    on-background: "#F4DDDB"
    surface: "#1C1010"
    surface-dim: "#1C1010"
    surface-bright: "#443635"
    surface-container-lowest: "#160B0B"
    surface-container-low: "#251918"
    surface-container: "#291D1C"
    surface-container-high: "#342726"
    surface-container-highest: "#403130"
    on-surface: "#F4DDDB"
    surface-variant: "#58413F"
    on-surface-variant: "#DFBFBC"
    outline: "#A78A88"
    outline-variant: "#58413F"
    inverse-surface: "#F4DDDB"
    inverse-on-surface: "#3B2D2C"
    inverse-primary: "#AB3333"
```

## Typography

**Hahmlet** brings contemporary Korean-editorial serif character to display headlines and lookbook titles. **Noto Sans KR** handles UI labels, body copy, and product descriptions with clean geometric balance. **Space Mono** renders measurements (`174 cm`, `66 kg`), match percentages, and prices with crisp tabular alignment.

```yaml
typography:
  display-lg:
    fontFamily: "Hahmlet"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 58px
    letterSpacing: -0.8px
  display-lg-mobile:
    fontFamily: "Hahmlet"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.4px
  headline-lg:
    fontFamily: "Hahmlet"
    fontSize: 36px
    fontWeight: 600
    lineHeight: 46px
    letterSpacing: -0.5px
  headline-lg-mobile:
    fontFamily: "Hahmlet"
    fontSize: 26px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "Hahmlet"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.2px
  title-lg:
    fontFamily: "Noto Sans KR"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Noto Sans KR"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Noto Sans KR"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 25px
    letterSpacing: 0px
  body-md:
    fontFamily: "Noto Sans KR"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Noto Sans KR"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Noto Sans KR"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
  mono-md:
    fontFamily: "Space Mono"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Space Mono"
    fontWeight: 400
    fontSize: 12px
    lineHeight: 16px
    letterSpacing: 0.1px
```

## Layout & Spacing

Desktop screens use a centered 12-column grid (max-width `1280px`) with `24px` page margins and `16px` compact lookbook gutters so the 4-card shoppable product strip and 3-column lookbook scan cleanly above and below the fold. Mobile viewports collapse to a single-column fluid layout with `16px` side margins.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on tonal layering (`surface` -> `surface-container-lowest` `#FFFFFF` for floating studio docks and lookbook cards -> `surface-container-low` for secondary input wells) paired with subtle `1px` `outline-variant` hairlines. Avoid heavy drop shadows; reserve a soft warm-tinted ambient shadow (`0 12px 32px -8px rgba(37, 25, 24, 0.08)`) solely for the floating body-spec input dock.

## Shapes

Cards and lookbook containers use `16px` (`rounded-lg`) corners for tactile editorial warmth, while all primary and secondary CTA buttons, filter chips, and status badges use full pill radii (`9999px`, `rounded-full`). Input fields and garment thumbnails step down to `12px` (`rounded-md`) or `8px` (`rounded`).

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Interactions feel crisp and tailored. Button hovers and chip selections respond within `120ms`, while the recommendation drawer and lookbook card transitions decelerate smoothly over `260ms`. Only `transform`, `opacity`, and color properties animate.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 260ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Calm, knowledgeable personal stylist — encouraging, specific about fit and proportion, never pushy or overly technical.
- **Terminology:** Use consistent Korean terms: "체형 분석" (body analysis), "추천 코디" (recommended outfit), "연관 상품" (linked items), "AI 스타일링 시작하기" (start AI styling).
- **Action labels:** Verb-driven and outcome-focused (e.g., "AI 코디 추천받기", "상품 보러가기", "체형 정보 수정").
- **Numbers & units:** Always pair measurements with units in tabular monospace (`172 cm`, `63 kg`, `94% 핏 매칭`, `129,000원`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
