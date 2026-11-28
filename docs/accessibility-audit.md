# Accessibility audit

**Standard:** WCAG 2.2 AA · **Date:** 28 November 2026 · **Scope:** every page (home, blog, blog post, about, tools, deck library, deck editor with all card types and tabs, presenter, accessibility menu), desktop 1280 px and iPhone 13.

**Method:** axe-core 4.14 automated scan on every page in both sizes, keyboard-only walk-through, reflow at 320 px, target-size measurement, contrast calculation for every design token and deck preset, and a check of what screen readers announce on navigation and card flips. Not done: testing with a real screen reader (VoiceOver, NVDA) and with real users. Automated tools catch only part of the problems, so both are still recommended.

## Result

| | Before | After |
|---|---|---|
| axe WCAG violations (rule types) | 7 | **0** |
| Pages without their own title | all | 0 |
| Keyboard skip link | no | yes |

## Findings and fixes

### Perceivable
| # | Issue | WCAG | Severity | Fix |
|---|---|---|---|---|
| 1 | "Coming soon" tools faded with opacity: text 3.2:1 | 1.4.3 | 🔴 Critical | Full-strength text; a dashed border shows the state |
| 2 | Form field borders 1.3:1, hard to see | 1.4.11 | 🟡 Major | New `--color-field` token (4.0:1) for inputs and switches |
| 3 | Light-blue start of the "talking" gradient 2.8:1 | 1.4.3 | 🟡 Major | Gradient starts at `--color-sky-text` (4.6:1) |
| 4 | Ocean preset button label 3.6:1 | 1.4.3 | 🟢 Minor | Darker Ocean card back (5.2:1) |
| 5 | Unticked stacks in the editor faded to 4.2:1 | 1.4.3 | 🟢 Minor | Line-through and muted colour, no opacity |
| 6 | Blog list jumped from h1 to h3 | 1.3.1 | 🟢 Minor | Post cards use h2 on the blog page, h3 on home |
| 7 | Editor page had no h1 (the title is an input) | 1.3.1 | 🟢 Minor | Hidden h1 "Edit deck: …" |

### Operable
| # | Issue | WCAG | Severity | Fix |
|---|---|---|---|---|
| 8 | No way to skip the header | 2.4.1 | 🟡 Major | "Skip to main content" link, first Tab stop |
| 9 | Every page had the same browser title | 2.4.2 | 🟡 Major | Per-page titles, including post and deck names |
| 10 | After clicking a link, focus stayed on the old page | 2.4.3 | 🟡 Major | Focus moves to the new page's heading |
| 11 | Focus outline invisible on the navy footer | 2.4.7 | 🟡 Major | White outline on footer links |
| 12 | "Delete" link and footer links under 24 px tall | 2.5.8 | 🟢 Minor | Padding brings them to 24 px |

### Understandable / Robust
| # | Issue | WCAG | Severity | Fix |
|---|---|---|---|---|
| 13 | Flip cards' names didn't include the visible prompt; the turned-away face was still reachable | 2.5.3, 4.1.2 | 🔴 Critical | Name = what's visible, turned-away face hidden mid-flip; new prompts announced through a live region |
| 14 | Card back text read as "WHOWho?6 left" (no spaces) | 2.5.3 | 🟡 Major | Explicit spaces between the parts |
| 15 | "⋯" card button announced as "⋯" | 4.1.2 | 🟡 Major | Named "Card colour and teacher note" |
| 16 | Accessibility menu: "A−/A+" names didn't contain the visible text; panel added extra banner/contentinfo landmarks | 2.5.3, 1.3.1 | 🟢 Minor | Screen-reader text inside the buttons; plain containers |
| 17 | Deck thumbnail link duplicated "Present" and hid its text | 2.5.3 | 🟢 Minor | Thumbnail removed from the tab order; "Present/Edit/Duplicate/Delete" include the deck name for screen readers |

## Colour contrast (after fixes)

| Element | Foreground | Background | Ratio | Required |
|---|---|---|---|---|
| Body text | #1C2150 | #F6F8FC | 14.3:1 | 4.5:1 ✅ |
| Secondary text | #5A6082 | #FFFFFF | 6.1:1 | 4.5:1 ✅ |
| Links | #2B3189 | #F6F8FC | 10.4:1 | 4.5:1 ✅ |
| White on navy (buttons, footer) | #FFFFFF | #2B3189 | 11.0:1 | 4.5:1 ✅ |
| Eyebrow (magenta, 12 px) | #9D50A0 | #F6F8FC | 4.8:1 | 4.5:1 ✅ |
| Gradient word start | #1276B6 | #F6F8FC | 4.6:1 | 3:1 ✅ |
| Form field borders | #767F9C | #FFFFFF | 4.0:1 | 3:1 ✅ |
| Accessibility button icon | #FFFFFF | #9D50A0 | 5.1:1 | 3:1 ✅ |
| All 7 deck presets, card text | | | 8.8–21:1 | 4.5:1 ✅ |

Teachers can choose any colours for their own decks. The editor doesn't yet warn about low-contrast choices; that's a possible next step.

## Keyboard

| Element | Tab | Enter / Space | Escape | Notes |
|---|---|---|---|---|
| Skip link | 1st stop | Jumps to main content | | |
| Header, links, buttons | In visual order | Activate | | Visible navy outline (white on navy) |
| Flip card | Focusable | Flip / next card | | Presenter: Space flips all, ← back, R shuffle, F fullscreen, 1–9 one stack |
| Accessibility menu | Focusable | Opens; focus moves into the panel | Closes; focus returns to the button | Options are switches with on/off state |
| Editor tabs, segmented buttons | Focusable | Select | | Selected state exposed (`aria-selected`, `aria-pressed`) |

## Screen reader (expected announcements)

| Element | Announced as |
|---|---|
| Face-down card | "WHO Who? 6 left. Face-down card, activate to flip, button" |
| Revealed card | "a lost tourist. Who?: card 1 of 6. Activate for the next card, button", and the prompt is read out when it appears |
| Page change | New page title, then focus on its heading |
| Accessibility options | "High contrast, Black text, strong borders, switch, off" |
| Save state in the editor | "Saving…" / "Saved" (status) |

## Still to do

1. Test with VoiceOver (iPhone, Mac) and NVDA (Windows), and with a few real users who rely on assistive technology.
2. Warn teachers in the deck editor when their chosen text and background colours are low contrast.
3. Add alt text guidance in the image card editor (the field exists; a short hint would help teachers write good descriptions).
