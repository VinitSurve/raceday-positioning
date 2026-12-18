const BUG_EXPLANATIONS = [
  {
    id: 'bug-1',
    number: 'Bug 1',
    title: 'Race badges positioned relative to the wrong ancestor',
    originalCss: `.race-card {\n  width: 280px;\n  padding: 16px;\n}\n\n.badge {\n  position: absolute;\n  top: 8px;\n  right: 8px;\n}`,
    symptom:
      'All six status badges detach from their individual race cards and pile on top of each other in the top-right corner of .gallery.',
    cause:
      '.race-card has no position value, so it defaults to position: static. Because .badge uses position: absolute, it walks up the DOM tree to the nearest positioned ancestor and finds .gallery (position: relative).',
    fix: 'Add position: relative to .race-card so each card establishes the containing block for its own .badge.',
  },
  {
    id: 'bug-2',
    number: 'Bug 2',
    title: 'Sticky filter bar missing its inset offset',
    originalCss: `.filter-bar {\n  position: sticky;\n}`,
    symptom:
      'When scrolling down past the hero, .filter-bar scrolls straight off the top of the screen instead of sticking.',
    cause:
      'position: sticky remains inactive unless at least one inset property (top, right, bottom, or left) is set to a non-auto value. With top: auto, it behaves like normal relative positioning. It also needs a z-index above .gallery (z-index: 10) so cards slide under it.',
    fix: 'Declare top: 0 and z-index: 15 on .filter-bar (paired with overflow: visible on .page-wrapper).',
  },
  {
    id: 'bug-3',
    number: 'Bug 3',
    title: '.page-wrapper overflow interfering with viewport sticky positioning',
    originalCss: `.page-wrapper {\n  overflow: hidden;\n}`,
    symptom:
      'Even when top: 0 is present on .filter-bar, it fails to stick to the browser viewport during page scrolling.',
    cause:
      'overflow: hidden turns .page-wrapper into a scroll container (the nearest relevant scrollport for .filter-bar). Because .page-wrapper expands to fit all content (scrollHeight === clientHeight), it never scrolls internally while the window scrolls the entire wrapper upward. (Note: overflow: hidden does not universally disable sticky everywhere—sticky works against whatever nearest scrollport scrolls, which here is a non-scrolling wrapper.)',
    fix: 'Set .page-wrapper to overflow: visible so .filter-bar resolves sticky clamping against the root browser viewport.',
  },
  {
    id: 'bug-4',
    number: 'Bug 4',
    title: 'Register Now button appearing behind the gallery',
    originalCss: `.gallery {\n  position: relative;\n  z-index: 10;\n}\n\n.register-btn {\n  position: fixed;\n  bottom: 20px;\n  right: 20px;\n  z-index: 5;\n}`,
    symptom:
      'While scrolling through the race gallery, the floating Register Now button disappears underneath .gallery.',
    cause:
      'Both .gallery (position: relative; z-index: 10) and .register-btn (position: fixed; z-index: 5) belong to the same root stacking context (no ancestor sets transform, filter, perspective, or contain). Because 10 > 5, .gallery paints over .register-btn.',
    fix: 'Raise .register-btn to z-index: 20—using a small intentional tier above .gallery (10) and .filter-bar (15).',
  },
]

const CORRECTED_CSS = `.page-wrapper {
  /* Bug 3 fix: keep overflow visible so the browser viewport acts as
     .filter-bar's scrollport rather than a non-scrolling wrapper. */
  overflow: visible;
}

.filter-bar {
  position: sticky;
  /* Bug 2 fix: declare top: 0 to enable sticky clamping and set
     z-index: 15 so .gallery (z-index: 10) passes cleanly beneath it. */
  top: 0;
  z-index: 15;
}

.race-card {
  /* Bug 1 fix: establish each card as the containing block for .badge. */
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
  /* Bug 4 fix: paint above .gallery (10) and .filter-bar (15). */
  z-index: 20;
}`

const POSITION_COMPARISON = [
  {
    position: 'static',
    normalFlow: 'Yes',
    referencePoint: 'Normal document flow (top, right, bottom, left, and z-index are ignored)',
    typicalUse: 'Default layout for standard sections, headings, and flow containers',
  },
  {
    position: 'relative',
    normalFlow: 'Yes',
    referencePoint: 'Original position in normal flow; forms padding-box containing block',
    typicalUse: 'Containing block for absolute children (.race-card) and minor visual offsets',
  },
  {
    position: 'absolute',
    normalFlow: 'No',
    referencePoint:
      'Nearest qualifying containing block (nearest non-static ancestor, or ancestor with transform, filter, perspective, backdrop-filter, or contain)',
    typicalUse: 'Card status badges (.badge), corner tags, and anchored overlays',
  },
  {
    position: 'fixed',
    normalFlow: 'No',
    referencePoint:
      'Browser viewport (unless an ancestor sets transform, filter, perspective, backdrop-filter, or layout/paint contain)',
    typicalUse: 'Floating CTA buttons (.register-btn), persistent controls, and modals',
  },
  {
    position: 'sticky',
    normalFlow: 'Yes',
    referencePoint:
      'Normal flow until threshold (e.g., top: 0), then clamped to nearest relevant scrollport within its parent box',
    typicalUse: 'Sticky filter bars (.filter-bar) and sticky table headers',
  },
]

function DemoPage({ demoMode, onDemoModeChange }) {
  return (
    <div className="demo-documentation">
      {/* Task 3: Live Mode Switcher & Scroll Verification Guide */}
      <section className="demo-section" id="task-3" aria-labelledby="task-3-heading">
        <div className="demo-section-head">
          <div>
            <p className="demo-kicker">TASK 3 • INTERACTIVE BUG &amp; FIX DEMO</p>
            <h2 id="task-3-heading">Compare Original Defective CSS vs Corrected CSS Live</h2>
            <p className="demo-lead">
              Toggle modes below or in the header to switch the actual CSS declarations on the
              RACEDAY gallery above, then scroll through the races to inspect each defect and
              fix in the browser.
            </p>
          </div>

          <div className="demo-controls" role="group" aria-label="Switch demo positioning mode">
            <button
              type="button"
              className={`demo-switch-btn ${demoMode === 'original' ? 'is-bug-active' : ''}`}
              onClick={() => onDemoModeChange('original')}
              aria-pressed={demoMode === 'original'}
            >
              Original Defective Mode
            </button>
            <button
              type="button"
              className={`demo-switch-btn ${demoMode === 'corrected' ? 'is-fix-active' : ''}`}
              onClick={() => onDemoModeChange('corrected')}
              aria-pressed={demoMode === 'corrected'}
            >
              Corrected Mode
            </button>
            <a href="#races" className="demo-jump-link">
              Scroll to Gallery ↑
            </a>
          </div>
        </div>

        <div className="demo-checklist">
          <div className="demo-check-item">
            <strong>1. Card Badges</strong>
            <span>
              Original: piled onto <code>.gallery</code> top-right • Corrected: anchored on each card
            </span>
          </div>
          <div className="demo-check-item">
            <strong>2. Sticky Filter Bar</strong>
            <span>
              Original: scrolls off-screen • Corrected: sticks at <code>top: 0</code> (<code>z: 15</code>)
            </span>
          </div>
          <div className="demo-check-item">
            <strong>3. Ancestor Overflow</strong>
            <span>
              Original: <code>overflow: hidden</code> creates non-scrolling scrollport • Corrected:{' '}
              <code>overflow: visible</code>
            </span>
          </div>
          <div className="demo-check-item">
            <strong>4. Register Button Stacking</strong>
            <span>
              Original: <code>z-index: 5</code> behind <code>.gallery</code> (<code>10</code>) •
              Corrected: <code>z-index: 20</code> on top
            </span>
          </div>
        </div>
      </section>

      {/* Task 1: Identify Four Bugs */}
      <section className="demo-section" id="task-1" aria-labelledby="task-1-heading">
        <div className="demo-section-head">
          <div>
            <p className="demo-kicker">TASK 1 • BUG IDENTIFICATION</p>
            <h2 id="task-1-heading">Four Original CSS Positioning Bugs &amp; Causes</h2>
          </div>
        </div>

        <div className="demo-bug-grid">
          {BUG_EXPLANATIONS.map((bug) => (
            <article key={bug.id} className="demo-bug-card">
              <div className="demo-bug-top">
                <span className="demo-bug-chip">{bug.number}</span>
                <h3>{bug.title}</h3>
              </div>

              <pre className="demo-code-block">
                <code>{bug.originalCss}</code>
              </pre>

              <p className="demo-bug-text">
                <strong>Observed behaviour:</strong> {bug.symptom}
              </p>
              <p className="demo-bug-text">
                <strong>Technical cause:</strong> {bug.cause}
              </p>
              <p className="demo-bug-text demo-bug-text--fix">
                <strong>Fix:</strong> {bug.fix}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Task 2: Corrected CSS with Comments */}
      <section className="demo-section" id="task-2" aria-labelledby="task-2-heading">
        <div className="demo-section-head">
          <div>
            <p className="demo-kicker">TASK 2 • CORRECTED CSS</p>
            <h2 id="task-2-heading">Complete Corrected CSS with Comments</h2>
          </div>
        </div>

        <pre className="demo-code-block demo-code-block--wide">
          <code>{CORRECTED_CSS}</code>
        </pre>
      </section>

      {/* Task 4: Five Position Values Comparison Table */}
      <section className="demo-section" id="task-4" aria-labelledby="task-4-heading">
        <div className="demo-section-head">
          <div>
            <p className="demo-kicker">TASK 4 • POSITION COMPARISON TABLE</p>
            <h2 id="task-4-heading">Comparison of All Five CSS Position Values</h2>
          </div>
        </div>

        <div className="demo-table-scroll">
          <table className="demo-position-table">
            <thead>
              <tr>
                <th scope="col">Position</th>
                <th scope="col">Normal flow</th>
                <th scope="col">Reference point</th>
                <th scope="col">Typical use</th>
              </tr>
            </thead>
            <tbody>
              {POSITION_COMPARISON.map((row) => (
                <tr key={row.position}>
                  <td>
                    <code className="demo-pos-pill">{row.position}</code>
                  </td>
                  <td>
                    <span
                      className={`demo-flow-pill ${
                        row.normalFlow === 'Yes' ? 'demo-flow-pill--yes' : 'demo-flow-pill--no'
                      }`}
                    >
                      {row.normalFlow}
                    </span>
                  </td>
                  <td>{row.referencePoint}</td>
                  <td>{row.typicalUse}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

export default DemoPage
