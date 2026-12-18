# Case Study No. 19 – RACEDAY – POSITIONING FIXES FOR A CITY MARATHON INFORMATION PAGE

## 1. Introduction and Problem Statement

Modern event portals rely on layered CSS layout rules—sticky category filter bars, corner status badges on cards, and floating call-to-action (CTA) buttons—so visitors can filter listings and register from anywhere on the page. When CSS positioning properties (`static`, `relative`, `absolute`, `fixed`, `sticky`), containing blocks, scrollports, and stacking contexts are misconfigured, those elements collide, detach from their cards, fail to stick during scroll, or hide behind other sections.

In the **RACEDAY** city marathon information page, the initial stylesheet exhibited four interrelated layout and stacking failures:

1. Individual race status badges (`Popular`, `Early Bird`, `New`) detached from their `.race-card` containers and stacked over one another in the top-right corner of `.gallery`.
2. The `.filter-bar` declared `position: sticky` without an inset offset (`top: 0`) and failed to stay pinned while scrolling.
3. The `.page-wrapper` container declared `overflow: hidden`, establishing a non-scrolling scroll container that prevented viewport-based sticky behaviour even after adding `top: 0`.
4. The floating `.register-btn` (`position: fixed; z-index: 5;`) slid behind `.gallery` (`position: relative; z-index: 10;`) during page scrolling.

This case study diagnoses each CSS specification root cause, implements minimal targeted fixes in a clean **RACEDAY** marathon webpage on `/`, provides a dedicated interactive bug demonstration route on `/demo` implementing Tasks 1–4 (switchable Original Defective Mode vs. Corrected Mode), verifies computed CSS and responsive scrolling behaviour in headless Google Chrome, and answers the analytical questions required for MCA Full Stack Development – I.

---

## 2. Objectives

- Build a clean, responsive **RACEDAY** city marathon information page on `/` using React, JSX, Vite, and plain CSS without external UI libraries or case-study clutter on the main page.
- Provide a dedicated interactive `/demo` route that lets examiners switch live between **Original Defective Mode** and **Corrected Mode** and inspect Task 1–4 deliverables directly in the browser.
- Resolve all four CSS positioning and stacking defects using minimal targeted CSS declaration changes while auditing containing blocks, scrollports, and stacking contexts.
- Verify behaviour across desktop (`1440×900`), tablet (`768×1024`), and mobile (`375×812`) viewports using ESLint, Vite production build, and live Chrome inspection on both `/` and `/demo`.
- Document all five CSS `position` values, containing block rules, sticky scrollport mechanics, stacking contexts, and answers to Q1, Q2, and Q3 in `README.md`.

---

## 3. Technologies Used

| Technology | Version / Scope | Role in Project |
|---|---|---|
| React | `^19.3.1` | Component architecture (`Header`, `FilterBar`, `RaceGallery`, `RaceCard`, `DemoPage`, `App`) with distance filter and `/demo` mode state |
| Vite | `^8.4.3` | Development server, module bundling, and production build (`npm run build`) |
| JavaScript (JSX) | ES Modules | Declarative components, `window.history.pushState` / `popstate` routing (`/` and `/demo`), and filtering logic (no TypeScript) |
| Plain CSS3 | Standard CSS | Page layout, `.mode-original` overrides for `/demo`, responsive media queries, positioning, and stacking contexts in `App.css` and `index.css` |
| ESLint | `^10.17.0` | Existing flat config retained (`eslint.config.js`) for static code checks |
| Google Chrome + Playwright | Local browser verification | Live DOM/computed CSS verification, scroll testing, console error checks, and screenshot capture |

---

## 4. Project Structure

```text
raceday-positioning/
├── index.html                           # Document entry & metadata
├── package.json                         # Scripts: dev, build, lint, preview
├── eslint.config.js                     # Retained ESLint configuration
├── README.md                            # Complete Case Study No. 19 documentation
├── public/
│   └── favicon.svg                      # Site favicon linked from index.html
├── screenshots/                         # Genuine browser-captured screenshots
│   ├── 01-complete-raceday-page.png
│   ├── 02-sticky-filter-scrolling.png
│   ├── 03-card-badges-corrected.png
│   ├── 04-fixed-register-button.png
│   ├── 05-mobile-responsive-layout.png
│   ├── 06-original-bug-demo-live.png
│   ├── 06b-original-bug-cta-occluded.png
│   ├── 07-demo-corrected-and-tasks.png
│   └── 08-tablet-layout.png
└── src/
    ├── main.jsx                         # React root mount
    ├── index.css                        # Global box-sizing reset and base typography
    ├── App.jsx                          # SPA routing (/ and /demo), filter state, demo mode state, layout
    ├── App.css                          # Corrected layout, .mode-original overrides, /demo styling, responsive rules
    ├── data/
    │   └── races.js                     # Shared 6-race marathon listing dataset
    └── components/
        ├── Header.jsx                   # Context-aware header for / and /demo (mode toggle & section links)
        ├── FilterBar.jsx                # Sticky distance category filter bar (.filter-bar)
        ├── RaceGallery.jsx              # Responsive flex-wrap race gallery (.gallery)
        ├── RaceCard.jsx                 # Individual race card (.race-card) and status badge (.badge)
        └── DemoPage.jsx                 # Dedicated /demo interactive Tasks 1-4 breakdown & mode controls
```

---

## 5. Original CSS and Identified Bugs

The original defective CSS from Case Study No. 19 (reproduced live on `/demo` via `.page-wrapper.mode-original` in [`src/App.css`](src/App.css)):

```css
.page-wrapper {
  overflow: hidden;
}

.filter-bar {
  position: sticky;
}

.race-card {
  width: 280px;
  padding: 16px;
}

.badge {
  position: absolute;
  top: 8px;
  right: 8px;
}

.gallery {
  position: relative;
  z-index: 10;
}

.register-btn {
  position: fixed;
  bottom: 20px;
  right: 20px;
  z-index: 5;
}
```

### Identified Bugs

| # | Selector(s) | Observed Failure | Specification Root Cause |
|---|---|---|---|
| **Bug 1** | `.race-card` / `.badge` | Every `.badge` leaves its card and piles at the top-right corner of `.gallery`. | `.race-card` defaults to `position: static`. `.badge` (`position: absolute`) walks up the DOM tree for the nearest non-static ancestor and resolves its containing block to `.gallery` (`position: relative`). |
| **Bug 2** | `.filter-bar` | Filter bar scrolls upward out of the viewport instead of sticking. | `position: sticky` requires at least one non-`auto` inset (`top`, `right`, `bottom`, `left`). Leaving `top: auto` disables sticky clamping. |
| **Bug 3** | `.page-wrapper` | Even with `top: 0`, `.filter-bar` fails to stick to the browser viewport. | `overflow: hidden` makes `.page-wrapper` a scroll container whose height expands to fit content (`scrollHeight === clientHeight`). `.filter-bar` binds to `.page-wrapper`'s non-scrolling scrollport while the user scrolls the window. |
| **Bug 4** | `.register-btn` / `.gallery` | Floating `Register Now` button slides behind `.gallery` while scrolling. | Both `.gallery` (`z-index: 10`) and `.register-btn` (`z-index: 5`) sit in the root stacking context. Because `10 > 5`, `.gallery` paints over `.register-btn`. |

---

## 6. Corrected CSS with Comments

The corrected positioning declarations live in [`src/App.css`](src/App.css). In addition to the four starting corrections, DOM and stacking-context verification uncovered a fifth subtle requirement: because `.gallery` creates a stacking context at `z-index: 10`, `.filter-bar` also requires `z-index: 15` (above `.gallery`, below `.register-btn` at `z-index: 20`) so scrolling race cards pass cleanly **beneath** the sticky filter bar rather than painting over it.

```css
.page-wrapper {
  /* Fix 3: Keep overflow visible so the root viewport acts as .filter-bar's
     scrollport instead of trapping sticky clamping in a non-scrolling container. */
  overflow: visible;
}

.filter-bar {
  position: sticky;
  /* Fix 2 + Stacking audit: Declare top: 0 to activate sticky clamping and
     assign z-index: 15 so the bar remains above .gallery (z-index: 10). */
  top: 0;
  z-index: 15;
}

.race-card {
  /* Fix 1: Establish each card's padding box as the containing block for its .badge. */
  position: relative;
  width: 280px;
  padding: 16px;
}

.badge {
  position: absolute;
  top: 8px;
  right: 8px;
}

.gallery {
  position: relative;
  z-index: 10;
}

.register-btn {
  position: fixed;
  bottom: 20px;
  right: 20px;
  /* Fix 4: Place floating CTA above .gallery (10) and .filter-bar (15)
     using small intentional tiers rather than arbitrary huge values. */
  z-index: 20;
}
```

### Ancestor Audit Summary

- `html`, `body`, `#root`, `.page-wrapper`, and `main` have **no** `transform`, `filter`, `perspective`, `backdrop-filter`, or `contain` (`layout`/`paint`/`strict`/`content`) declarations that would trap `position: fixed` on `.register-btn` or create unintended stacking contexts.
- `.race-card` avoids `transform` on hover so card containers do not introduce extra compositing layers.

---

## 7. Explanation of All Five Position Values

| Position | Normal flow | Reference point | Typical use |
|---|---|---|---|
| `static` | Yes | Normal document flow | Default layout |
| `relative` | Yes | Original position | Containing block for absolute children |
| `absolute` | No | Nearest qualifying containing block | Card badges |
| `fixed` | No | Viewport or fixed-position containing block | Floating registration button |
| `sticky` | Yes | Normal flow and nearest relevant scrollport | Sticky filter bar |

### Detailed Summary

- **`static`**: Default value for all elements. The element stays in normal document flow and ignores `top`, `right`, `bottom`, `left`, and `z-index`.
- **`relative`**: The element stays in normal document flow and reserves its original layout space. Offsets nudge it visually from its original box without disturbing siblings, and—crucially—it establishes a containing block for `position: absolute` descendants (used on `.race-card`).
- **`absolute`**: Removes the element from normal document flow (`0` space reserved) and anchors it to the padding box of its nearest qualifying containing block (used on `.badge` inside `.race-card`).
- **`fixed`**: Removes the element from normal document flow and pins it to the layout viewport unless an ancestor establishes a fixed containing block via `transform`, `perspective`, `filter`, `backdrop-filter`, or `contain` (used on `.register-btn`).
- **`sticky`**: Hybrid positioning. The box participates in normal flow until its scroll offset reaches the declared threshold (`top: 0`), at which point it clamps to its nearest relevant scrollport—while still bounded by its parent containing block (used on `.filter-bar`).

---

## 8. Containing Block Explanation

In CSS, every positioned box computes its offsets (`top`, `right`, `bottom`, `left`) and percentage dimensions relative to a **containing block**:

1. **For `static` or `relative` elements**: The containing block is formed by the **content box** of the nearest block-container ancestor.
2. **For `absolute` elements**: The containing block is formed by the **padding box** of the nearest ancestor that has `position` set to anything other than `static` (`relative`, `absolute`, `fixed`, `sticky`), **or** an ancestor with `transform != none`, `perspective != none`, `filter != none`, `backdrop-filter != none`, `contain` (`layout`, `paint`, `strict`, `content`), or matching `will-change`. If no qualifying ancestor exists, it uses the **initial containing block** (viewport-sized box at the document origin).
3. **For `fixed` elements**: The containing block is normally the **viewport**, unless an ancestor has `transform`, `perspective`, `filter`, `backdrop-filter`, or `contain` (`layout`/`paint`/`strict`/`content`), in which case that ancestor traps the `fixed` element as its containing block.

In RACEDAY's DOM hierarchy (`.page-wrapper` → `main` → `.gallery` → `.race-card` → `.badge`), leaving `.race-card` as `position: static` caused `.badge` to bypass `.race-card` and attach to `.gallery` (`position: relative`). Adding `position: relative` to `.race-card` restored each card's padding box as its badge's containing block.

---

## 9. Sticky Positioning and Overflow Explanation

A `position: sticky` element switches between relative-like normal flow and fixed-like clamping based on the **scrollport of its nearest ancestor scroll container**—while never escaping the borders of its own containing block (parent container).

**Important specification nuance:** `overflow: hidden` does **not** universally disable `position: sticky` in every layout. Specifically:

- If `overflow: hidden` is placed on an ancestor *outside* the active scroller, or if the sticky element lives inside an inner scrollable element (`overflow: auto` / `scroll`) whose scrollport actually scrolls, `position: sticky` continues to work against that inner scrollport.
- Similarly, `overflow: clip` clips visual overflow **without** creating a scroll container, so viewport-based sticky positioning continues working.
- In RACEDAY, however, `.page-wrapper` wraps the entire page with `min-height: 100vh` (no fixed height). Setting `overflow: hidden` (or `overflow-x: hidden`, which computes `overflow-y` to `auto`) converts `.page-wrapper` into a **non-user-scrollable scroll container** whose `scrollHeight === clientHeight`. Because `.filter-bar` selects `.page-wrapper` as its nearest scrollport—and `.page-wrapper` never scrolls internally—`.filter-bar` remains at `top: 0` inside `.page-wrapper` while the root `window` scrolls the entire `.page-wrapper` upward off-screen.
- Restoring `.page-wrapper { overflow: visible; }` removes that intermediate scroll container so `.filter-bar` resolves its scrollport to the root viewport.

---

## 10. Stacking Context and `z-index` Explanation

A **stacking context** is an isolated z-axis compositing group. Every element inside a stacking context is painted according to its local stacking level, and the entire context is then flattened as a single atomic unit relative to sibling stacking contexts in its parent context.

### Triggers That Create a Stacking Context

- Root `<html>` element
- Positioned element (`relative`, `absolute`) with `z-index` other than `auto`
- `position: fixed` or `position: sticky` elements (create a stacking context even with `z-index: auto`)
- Flex or grid items with `z-index` other than `auto`
- Non-default compositing properties: `opacity < 1`, `transform != none`, `filter != none`, `backdrop-filter != none`, `perspective != none`, `isolation: isolate`, `mix-blend-mode != normal`, `contain: layout`/`paint`

### Why Small Deliberate Tiers Matter

In RACEDAY, `.page-wrapper` creates no stacking context, so `.gallery` (`z-index: 10`), `.filter-bar` (`z-index: 15`), and `.register-btn` (`z-index: 20`) are compared cleanly in the root stacking context. Using well-defined layers (`10 < 15 < 20`) completely solves both occlusion bugs without resorting to unmaintainable values such as `z-index: 999999`.

---

## 11. Answers to Q1, Q2, and Q3

### Q1. Why does an absolutely positioned element look for its nearest positioned ancestor?

When `position: absolute` is applied, the element is removed from normal document flow and no longer participates in sequential sibling layout. To interpret `top`, `right`, `bottom`, `left`, and percentage sizes, CSS must locate a **containing block**. By specification, CSS walks up the DOM ancestor chain to find the nearest ancestor whose `position` is non-`static` (`relative`, `absolute`, `fixed`, or `sticky`)—or an ancestor establishing an absolute containing block via `transform`, `filter`, `perspective`, `backdrop-filter`, or `contain`—and uses that ancestor's padding box as the coordinate origin (falling back to the initial containing block if none exists).

This design allows components to contain internal structural wrappers (headers, flex containers, text blocks) without turning every wrapper into a coordinate origin. By placing `position: relative` solely on `.race-card`, `.badge` ignores internal wrappers and anchors directly to the card corner. In the buggy CSS, `.race-card` was `static`, so `.badge` skipped it and attached to `.gallery` (`position: relative`).

```css
/* Buggy: .race-card is static, so .badge skips to .gallery */
.gallery { position: relative; }
.badge { position: absolute; top: 8px; right: 8px; }

/* Fixed: .race-card becomes the containing block */
.race-card { position: relative; }
```

### Q2. Explain why `overflow: hidden` on an ancestor can stop `position: sticky` from working.

`overflow: hidden` does not inherently switch off sticky positioning everywhere, because `position: sticky` always operates relative to its **nearest ancestor scroll container** (its scrollport). Under CSS Overflow, declaring `overflow: hidden` (or `overflow-x: hidden`, which coerces `overflow-y` to `auto`) instructs the browser to treat that ancestor as a scroll container, even though scrollbars are hidden and users cannot scroll it directly.

Because `.page-wrapper` has `min-height: 100vh` without a height cap, it grows vertically to match its content (`scrollHeight === clientHeight`) and never scrolls internally. Meanwhile, `.filter-bar` stops walking up to the root viewport (`window`) and locks onto `.page-wrapper`'s static scrollport. As the user scrolls the document window, `.page-wrapper` moves upward out of the viewport, carrying `.filter-bar` with it. Setting `overflow: visible` on `.page-wrapper` (plus `top: 0` on `.filter-bar`) restores the root viewport as the scrollport.

```css
/* Buggy: .page-wrapper intercepts scrollport lookup without scrolling */
.page-wrapper { overflow: hidden; }
.filter-bar { position: sticky; }

/* Fixed: root viewport acts as the scrollport */
.page-wrapper { overflow: visible; }
.filter-bar { position: sticky; top: 0; z-index: 15; }
```

### Q3. What is a stacking context, and how can an element with `z-index: 1000` still appear behind another element?

A **stacking context** is a self-contained three-dimensional painting hierarchy in CSS. Inside a stacking context, child `z-index` values are resolved exclusively against sibling layers within that same context, and the entire context is flattened as one atomic layer inside its parent stacking context.

Consequently, a child with `z-index: 1000` will still appear behind another element if its **parent stacking context** has a lower stack level than a competing sibling stacking context:

```css
.section-a {
  position: relative;
  z-index: 5;          /* Creates stacking context at root level 5 */
}
.section-a .tooltip {
  position: absolute;
  z-index: 1000;       /* Evaluated ONLY inside .section-a */
}
.section-b {
  position: relative;
  z-index: 10;         /* Root level 10 > 5: paints above .section-a AND .tooltip */
}
```

No `z-index` inside `.section-a`—even `1000` or `999999`—can escape its parent's atomic layer (`5`) to render in front of `.section-b` (`10`). In RACEDAY, keeping `.page-wrapper` free of stacking-context triggers allows `.gallery` (`10`), `.filter-bar` (`15`), and `.register-btn` (`20`) to sort directly in the root context.

---

## 12. Testing Performed and Results

All checks below were executed directly against the final codebase (`npm install`, `npm run lint`, `npm run build`, and headless Google Chrome automation against `npm run preview` at `http://127.0.0.1:4173`):

| Check | Scope & Method | Observed Result |
|---|---|---|
| `npm run lint` | ESLint across all `.js` / `.jsx` files (`eslint.config.js`) | **Passed** (0 errors, 0 warnings) |
| `npm run build` | Production bundle via `vite build` | **Passed** (`23 modules transformed`, CSS `9.28 kB` / JS `236.48 kB`) |
| Console & Runtime Errors | Chrome `console.error` + `pageerror` listeners across `/` and `/demo` | **Passed** (`0` console errors, `0` uncaught page errors) |
| Main Page Clean UI & Routing | Verified `/` renders zero case-study / bug-demo UI clutter, and SPA navigation (`Bug Demo` -> `/demo`, `Main Site` -> `/`, direct `/demo` load, browser Back/Forward) | **Passed** |
| Main Page Desktop (`1440×900`, `scrollY: 530`) | `getComputedStyle()`, `getBoundingClientRect()`, `.offsetParent`, `document.elementFromPoint()`, and distance filter | **Passed**: `horizontalOverflow: false`; `.filter-bar` `rect.top === 0` and topmost at center; `.register-btn` visible above `.gallery`; all 6 `.badge`s `offsetParent === own .race-card`; distance filter `6 -> 2 -> 6` |
| Main Page Tablet (`768×1024`) | 2-column grid, overflow, sticky filter, CTA stacking & badge anchoring | **Passed**: `horizontalOverflow: false`, `.filter-bar` `rect.top === 0`, CTA on top, all 6 badges anchored to own cards |
| Main Page Mobile (`375×812`) | 1-column stack, overflow, sticky filter, CTA stacking & badge anchoring | **Passed**: `horizontalOverflow: false`, `.filter-bar` `rect.top === 0`, CTA on top, all 6 badges anchored to own cards |
| `/demo` Original Defective Mode (`1440×900`, `scrollY: 540`) | Live DOM + `getComputedStyle()` + isolated `top: 0` test with `.page-wrapper { overflow: hidden }` | **Reproduced all 4 bugs**: `.page-wrapper` `overflow: hidden` (`scrollHeight === clientHeight === 4746`); `.filter-bar` `rect.top === -143` (and still `-143` in isolated `top: 0` + `overflow: hidden` test); `.race-card` `position: static`; all 6 `.badge`s `offsetParent === .gallery`; `.register-btn` `z-index: 5` occluded by `.gallery` (`elementFromPoint` hits `.gallery`) |
| `/demo` Corrected Mode (`1440×900`, `scrollY: 540`) | Mode switch + `getComputedStyle()` + `getBoundingClientRect()` | **Resolved all 4 bugs**: `.page-wrapper` `overflow: visible`; `.filter-bar` `rect.top === 0`; `.race-card` `position: relative`; all 6 `.badge`s `offsetParent === own .race-card`; `.register-btn` `z-index: 20` and topmost above `.gallery` |
| `/demo` Responsive Tablet (`768×1024`) & Mobile (`375×812`) | Both Original and Corrected modes checked for horizontal overflow and sticky behaviour | **Passed**: `horizontalOverflow: false` in both modes; Original `.filter-bar` `rect.top` `-218` (tablet) / `-75` (mobile); Corrected `.filter-bar` `rect.top === 0` at both sizes |

---

## 13. Screenshots of the Implementation

### Complete RACEDAY Page (`/`)
![Complete RACEDAY marathon portal](screenshots/01-complete-raceday-page.png)

### Sticky Filter Bar While Scrolling (`/`)
![Sticky filter bar pinned at top: 0 during scroll](screenshots/02-sticky-filter-scrolling.png)

### Badges Anchored on Individual Race Cards (`/`)
![Each race status badge positioned relative to its own race card](screenshots/03-card-badges-corrected.png)

### Fixed Register Now Button Floating Above Gallery (`/`)
![Floating Register Now button stacked above gallery at z-index: 20](screenshots/04-fixed-register-button.png)

### Responsive Tablet & Mobile Layouts (`/`)
![Responsive tablet layout (768x1024) during scroll](screenshots/08-tablet-layout.png)

![Responsive mobile layout (375x812) during scroll](screenshots/05-mobile-responsive-layout.png)

### Interactive `/demo` Route — Original Defective Mode
![Live /demo route in Original Defective Mode showing badges piled on .gallery and filter scrolled off-screen](screenshots/06-original-bug-demo-live.png)

![Live /demo route in Original Defective Mode showing Register Now (z-index: 5) clipped behind .gallery (z-index: 10)](screenshots/06b-original-bug-cta-occluded.png)

### Interactive `/demo` Route — Corrected Mode & Task 1–4 Sections
![Live /demo route in Corrected Mode showing Task 3 controls and Task 1 bug cards](screenshots/07-demo-corrected-and-tasks.png)

---

## 14. Conclusion and Learning Outcomes

Fixing layout regressions in CSS requires inspecting the underlying specification mechanics—containing blocks, scrollport resolution, and stacking context boundaries—rather than applying trial-and-error overrides or inflating `z-index` numbers.

Key takeaways from RACEDAY Case Study No. 19:
- **Containing blocks control `absolute` placement**: A single missing `position: relative` on `.race-card` shifted every `.badge` onto `.gallery`.
- **Sticky depends on its nearest scrollport and inset offset**: `position: sticky` is inactive without a non-`auto` inset (`top: 0`) and silently breaks when an un-scrolled ancestor with `overflow: hidden` intercepts the scrollport lookup.
- **Stacking contexts act as atomic layers**: Auditing `.gallery` (`z-index: 10`), `.filter-bar` (`z-index: 15`), and `.register-btn` (`z-index: 20`) within an unobstructed root stacking context resolves overlaps cleanly—including preventing `.gallery` from painting over the sticky `.filter-bar`.

---

## 15. How to Install and Run the Project

### Prerequisites
- Node.js (v18+ recommended) and npm

### Setup & Commands

```bash
# 1. Clone the repository
git clone https://github.com/VinitSurve/raceday-positioning.git
cd raceday-positioning

# 2. Install dependencies
npm install

# 3. Start the local development server (open / for the main page or /demo for the interactive bug demo)
npm run dev

# 4. Run ESLint checks
npm run lint

# 5. Build for production and preview locally
npm run build
npm run preview
```

Once running locally, visit:
- `/` — Clean corrected RACEDAY city marathon webpage
- `/demo` — Interactive Original vs. Corrected CSS positioning demo & Tasks 1–4 breakdown
