export const ORIGINAL_CSS_SNIPPET = `.page-wrapper {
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
}`

export const CORRECTED_CSS_SNIPPET = `.page-wrapper {
  overflow: visible; /* Allow root viewport to act as .filter-bar scrollport */
}

.filter-bar {
  position: sticky;
  top: 0;            /* Required inset offset to activate sticky clamping */
  z-index: 15;       /* Keep sticky filter bar above .gallery (z-index: 10) */
}

.race-card {
  position: relative; /* Establish containing block for each card's .badge */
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
  z-index: 20;       /* Paint floating CTA above .gallery (10) and .filter-bar (15) */
}`

export const BUG_BREAKDOWNS = [
  {
    id: 'bug-1',
    number: 'Bug 1',
    title: 'Badges positioned relative to the wrong ancestor',
    selector: '.race-card / .badge',
    symptom:
      'All 12 status badges vanish from their individual race cards and pile on top of one another at the top-right corner of .gallery.',
    cause:
      '.race-card defaults to position: static. Because .badge uses position: absolute, it walks up the DOM tree looking for the nearest positioned ancestor and finds .gallery (position: relative).',
    fix: 'Add position: relative to .race-card so each card establishes the containing block for its own .badge.',
    before: `.race-card {\n  width: 280px;\n  padding: 16px;\n}`,
    after: `.race-card {\n  position: relative;\n  width: 280px;\n  padding: 16px;\n}`,
  },
  {
    id: 'bug-2',
    number: 'Bug 2',
    title: 'Sticky filter missing its inset offset',
    selector: '.filter-bar',
    symptom:
      'The category filter bar scrolls off the top of the screen with the page instead of sticking at the top edge.',
    cause:
      'position: sticky requires at least one non-auto inset (top, right, bottom, or left) to engage sticky clamping. With top: auto, the browser treats it like a normal relative box.',
    fix: 'Declare top: 0 on .filter-bar (and set z-index: 15 so it stays above .gallery at z-index: 10 while scrolling).',
    before: `.filter-bar {\n  position: sticky;\n}`,
    after: `.filter-bar {\n  position: sticky;\n  top: 0;\n  z-index: 15;\n}`,
  },
  {
    id: 'bug-3',
    number: 'Bug 3',
    title: 'Ancestor overflow interfering with viewport-based sticky behaviour',
    selector: '.page-wrapper',
    symptom:
      'Even after adding top: 0, .filter-bar still scrolls off-screen because .page-wrapper intercepts the sticky lookup as a non-scrolling scrollport.',
    cause:
      'overflow: hidden on .page-wrapper creates a scroll container that expands to fit all its children (scrollHeight === clientHeight). Because the user scrolls the root window—not .page-wrapper—the sticky bar stays fixed at top: 0 of .page-wrapper and rides off-screen with it.',
    fix: 'Change .page-wrapper to overflow: visible so the sticky element resolves its scrollport to the root viewport. (Note: overflow: hidden does not disable sticky universally; sticky breaks here specifically because .page-wrapper becomes the nearest relevant scrollport.)',
    before: `.page-wrapper {\n  overflow: hidden;\n}`,
    after: `.page-wrapper {\n  overflow: visible;\n}`,
  },
  {
    id: 'bug-4',
    number: 'Bug 4',
    title: 'Register button appearing behind the gallery due to stacking order',
    selector: '.register-btn / .gallery',
    symptom:
      'As you scroll through the upcoming races, the floating "Register Now" button disappears behind the .gallery container and race cards.',
    cause:
      'Both .gallery (position: relative; z-index: 10) and .register-btn (position: fixed; z-index: 5) live in the same root stacking context (since .page-wrapper creates neither a stacking context nor a fixed containing block). Because 10 > 5, .gallery paints over .register-btn.',
    fix: 'Raise .register-btn to z-index: 20—a small, intentional tier above .gallery (10) and .filter-bar (15)—while verifying no ancestor uses transform, filter, perspective, or contain.',
    before: `.register-btn {\n  position: fixed;\n  bottom: 20px;\n  right: 20px;\n  z-index: 5;\n}`,
    after: `.register-btn {\n  position: fixed;\n  bottom: 20px;\n  right: 20px;\n  z-index: 20;\n}`,
  },
]

export const POSITION_COMPARISON_ROWS = [
  {
    position: 'static',
    normalFlow: 'Yes',
    referencePoint: 'Normal document flow (inset offsets ignored)',
    typicalUse: 'Default layout for document sections and unpositioned wrappers',
  },
  {
    position: 'relative',
    normalFlow: 'Yes',
    referencePoint: 'Original position in normal flow; forms padding-box containing block',
    typicalUse: 'Containing block for absolute children (e.g., .race-card) and minor nudges',
  },
  {
    position: 'absolute',
    normalFlow: 'No',
    referencePoint: 'Nearest qualifying containing block (nearest non-static ancestor or transform/filter/contain ancestor)',
    typicalUse: 'Card status badges (.badge), tooltips, and corner dismiss controls',
  },
  {
    position: 'fixed',
    normalFlow: 'No',
    referencePoint: 'Viewport (unless an ancestor sets transform, filter, perspective, backdrop-filter, or layout/paint contain)',
    typicalUse: 'Floating registration button (.register-btn), persistent modals, and back-to-top actions',
  },
  {
    position: 'sticky',
    normalFlow: 'Yes',
    referencePoint: 'Normal flow until threshold, then clamped to nearest relevant scrollport within its parent block',
    typicalUse: 'Sticky category/filter bar (.filter-bar) and sticky table headers',
  },
]

export const ANALYTICAL_QUESTIONS = [
  {
    id: 'q1',
    question:
      'Q1. Why does an absolutely positioned element look for its nearest positioned ancestor?',
    answerParagraphs: [
      'When an element receives position: absolute, CSS removes it completely from normal document flow so it occupies no layout space among siblings. Because it is no longer laid out sequentially inside its immediate parent’s content flow, the browser needs an explicit coordinate system—called a containing block—to resolve offsets like top: 8px and right: 8px as well as percentage widths or heights.',
      'By specification, an absolutely positioned element walks up its ancestor chain and binds to the padding box of the nearest ancestor whose position is anything other than static (relative, absolute, fixed, or sticky), or an ancestor that establishes an absolute containing block via properties such as transform, perspective, filter, backdrop-filter, or contain (layout/paint/strict/content). If no qualifying ancestor exists, it falls back to the initial containing block at the root viewport dimensions.',
      'This lookup model is deliberate: UI components often nest internal layout wrappers (such as text blocks or flex containers) inside a card. Leaving those inner wrappers static while setting position: relative only on .race-card lets .badge anchor directly to the card boundary regardless of inner markup depth. In the buggy RACEDAY CSS, omitting position: relative on .race-card caused .badge to skip the card and attach to .gallery (position: relative), piling every badge into the top-right corner of the gallery.',
    ],
    codeExample: `/* Without position: relative on .race-card, .badge jumps to .gallery */\n.gallery { position: relative; }     /* Unintended containing block */\n.race-card { position: relative; }   /* Correct containing block for .badge */\n.badge { position: absolute; top: 8px; right: 8px; }`,
  },
  {
    id: 'q2',
    question:
      'Q2. Explain why overflow: hidden on an ancestor can stop position: sticky from working.',
    answerParagraphs: [
      'A common misconception is that overflow: hidden universally disables position: sticky everywhere. In reality, CSS Positioned Layout binds a sticky element to the scrollport of its nearest ancestor scroll container (and constrains its travel within its immediate containing block).',
      'Under CSS Overflow, setting overflow: hidden (or overflow: auto / scroll, or even overflow-x: hidden which forces overflow-y to auto) causes that ancestor to establish a scroll container—even though hidden suppresses visible scrollbars and blocks user scrolling. Once .page-wrapper has overflow: hidden, .filter-bar stops searching upward for the root viewport (window) and attaches its sticky logic to .page-wrapper instead.',
      'Because .page-wrapper has min-height: 100vh without a fixed height cap, it expands vertically to fit all content (scrollHeight === clientHeight), so .page-wrapper never scrolls internally. The user scrolls the outer document viewport instead, which moves the entire .page-wrapper—and the stuck-at-top-0 .filter-bar inside it—straight off the top of the screen. Switching .page-wrapper to overflow: visible (and declaring top: 0 on .filter-bar) lets the root viewport serve as the scrollport. Where horizontal clipping is ever needed without forming a scroll container, overflow-x: clip avoids trapping sticky elements.',
    ],
    codeExample: `/* Buggy: .page-wrapper creates a non-scrolling scrollport */\n.page-wrapper { overflow: hidden; }\n.filter-bar { position: sticky; } /* also missing top: 0 */\n\n/* Fixed: root viewport acts as scrollport */\n.page-wrapper { overflow: visible; }\n.filter-bar { position: sticky; top: 0; z-index: 15; }`,
  },
  {
    id: 'q3',
    question:
      'Q3. What is a stacking context, and how can an element with z-index: 1000 still appear behind another element?',
    answerParagraphs: [
      'A stacking context is an isolated three-dimensional z-axis rendering group in CSS. Within a stacking context, descendants are sorted and painted according to their local z-index values, and the entire group is composited atomically as a single flat layer inside its parent stacking context. New stacking contexts are created by the root <html> element, positioned elements with a non-auto z-index (and position: fixed or sticky elements regardless of z-index), flex/grid items with a non-auto z-index, and CSS properties such as opacity < 1, transform != none, filter != none, perspective, backdrop-filter, isolation: isolate, or contain: layout/paint.',
      'Because stacking contexts are strictly hierarchical and sealed, an element’s z-index is only ever compared against siblings inside its own stacking context—never globally across the page. If Parent A has position: relative; z-index: 5 and Parent B has position: relative; z-index: 10 in the root context, a child inside Parent A with z-index: 1000 still renders behind Parent B because Parent A’s entire atomic layer (5) paints beneath Parent B (10).',
      'In RACEDAY, .page-wrapper has no stacking-context triggers, so .gallery (position: relative; z-index: 10) and .register-btn (position: fixed; z-index: 5) compete directly in the root stacking context. Raising .register-btn to z-index: 20 (and .filter-bar to z-index: 15) creates a clear, minimal hierarchy (10 < 15 < 20) without resorting to arbitrary values like 99999, while keeping ancestors free of transform or filter properties that would also hijack fixed positioning.',
    ],
    codeExample: `/* Isolated stacking contexts: 1000 inside layer 5 still paints behind layer 10 */\n.panel-a { position: relative; z-index: 5; }\n.panel-a .tooltip { position: absolute; z-index: 1000; } /* trapped inside 5 */\n.panel-b { position: relative; z-index: 10; }          /* paints above all of .panel-a */`,
  },
]
