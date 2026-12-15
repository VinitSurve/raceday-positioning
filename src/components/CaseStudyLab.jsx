import { useEffect, useState } from 'react'
import {
  ANALYTICAL_QUESTIONS,
  BUG_BREAKDOWNS,
  CORRECTED_CSS_SNIPPET,
  ORIGINAL_CSS_SNIPPET,
  POSITION_COMPARISON_ROWS,
} from '../data/caseStudyContent'

function formatOffsetParent(element) {
  if (!element) return 'unavailable'
  const parent = element.offsetParent
  if (!parent) return 'viewport / null'
  if (parent.className && typeof parent.className === 'string') {
    const firstClass = parent.className.trim().split(/\s+/)[0]
    return firstClass ? `.${firstClass}` : parent.tagName.toLowerCase()
  }
  return parent.tagName.toLowerCase()
}

function readDomTelemetry() {
  if (typeof document === 'undefined') return null

  const pageWrapper = document.querySelector('.page-wrapper')
  const filterBar = document.querySelector('.filter-bar')
  const raceCard = document.querySelector('.race-card')
  const badge = document.querySelector('.badge')
  const gallery = document.querySelector('.gallery')
  const registerBtn = document.querySelector('.register-btn')

  if (!pageWrapper || !filterBar || !gallery || !registerBtn) return null

  const wrapperStyles = window.getComputedStyle(pageWrapper)
  const filterStyles = window.getComputedStyle(filterBar)
  const cardStyles = raceCard ? window.getComputedStyle(raceCard) : null
  const badgeStyles = badge ? window.getComputedStyle(badge) : null
  const galleryStyles = window.getComputedStyle(gallery)
  const registerStyles = window.getComputedStyle(registerBtn)

  const galleryRect = gallery.getBoundingClientRect()
  const btnRect = registerBtn.getBoundingClientRect()
  const filterRect = filterBar.getBoundingClientRect()

  const overlapsGallery =
    btnRect.right > galleryRect.left &&
    btnRect.left < galleryRect.right &&
    btnRect.bottom > galleryRect.top &&
    btnRect.top < galleryRect.bottom

  return {
    scrollY: Math.round(window.scrollY),
    wrapperOverflow: wrapperStyles.overflow,
    filterPosition: filterStyles.position,
    filterTop: filterStyles.top,
    filterZIndex: filterStyles.zIndex,
    filterViewportTop: Math.round(filterRect.top),
    cardPosition: cardStyles ? cardStyles.position : 'none rendered',
    badgePosition: badgeStyles ? badgeStyles.position : 'none rendered',
    badgeOffsetParent: formatOffsetParent(badge),
    galleryPosition: galleryStyles.position,
    galleryZIndex: galleryStyles.zIndex,
    registerPosition: registerStyles.position,
    registerZIndex: registerStyles.zIndex,
    overlapsGallery,
  }
}

function SideBySideMiniCompare() {
  const [simScroll, setSimScroll] = useState(62)

  const stickyClampedTop = simScroll > 54 ? simScroll - 54 : 0

  return (
    <div className="mini-compare-block">
      <div className="mini-compare-header">
        <div>
          <h3>Side-by-Side Visual Behavior Comparison</h3>
          <p>
            Scrub the simulated scroll offset or toggle the live page mode above to compare
            all four defects against the fixed layout simultaneously.
          </p>
        </div>
        <label className="mini-scroll-control">
          <span>Simulated Scroll: {simScroll}px</span>
          <input
            type="range"
            min="0"
            max="140"
            value={simScroll}
            onChange={(event) => setSimScroll(Number(event.target.value))}
          />
        </label>
      </div>

      <div className="mini-compare-grid">
        {/* Left: Original Buggy Representation */}
        <div className="mini-pane mini-pane--buggy">
          <div className="mini-pane-head">
            <span className="mini-tag mini-tag--bug">Original CSS (4 Bugs)</span>
            <code>overflow: hidden | sticky (no top) | card static | z:5 &lt; z:10</code>
          </div>

          <div className="mini-viewport" aria-label="Original buggy positioning preview">
            <div
              className="mini-doc"
              style={{ marginTop: `-${simScroll}px` }}
            >
              <div className="mini-hero">Header &amp; Hero</div>
              <div className="mini-filter mini-filter--bug">
                Filter Bar (scrolls off: top: auto + overflow: hidden)
              </div>
              <div className="mini-gallery mini-gallery--bug">
                <span className="mini-badge-pile" title="All badges piled at gallery top-right">
                  All Badges (x12)
                </span>
                <div className="mini-card">
                  <strong>Mumbai 42.2K</strong>
                  <span>Badge escaped card</span>
                </div>
                <div className="mini-card">
                  <strong>Pune 21.1K</strong>
                  <span>Badge escaped card</span>
                </div>
                <div className="mini-card">
                  <strong>Navi Mumbai 10K</strong>
                  <span>Badge escaped card</span>
                </div>
                <div className="mini-card">
                  <strong>Thane 21.1K</strong>
                  <span>Gallery paints over CTA</span>
                </div>
              </div>
            </div>

            <div className="mini-cta mini-cta--bug">
              Register Now (z: 5 behind gallery z: 10)
            </div>
          </div>
        </div>

        {/* Right: Corrected CSS Representation */}
        <div className="mini-pane mini-pane--fixed">
          <div className="mini-pane-head">
            <span className="mini-tag mini-tag--fix">Corrected CSS (Fixed)</span>
            <code>overflow: visible | sticky top:0 z:15 | card relative | z:20</code>
          </div>

          <div className="mini-viewport" aria-label="Corrected positioning preview">
            <div
              className="mini-doc"
              style={{ marginTop: `-${simScroll}px` }}
            >
              <div className="mini-hero">Header &amp; Hero</div>
              <div
                className="mini-filter mini-filter--fix"
                style={{
                  top: `${stickyClampedTop}px`,
                }}
              >
                Filter Bar (sticks at top: 0, z-index: 15)
              </div>
              <div className="mini-gallery mini-gallery--fix">
                <div className="mini-card mini-card--fix">
                  <span className="mini-badge-fixed">Popular</span>
                  <strong>Mumbai 42.2K</strong>
                  <span>Badge anchored to card</span>
                </div>
                <div className="mini-card mini-card--fix">
                  <span className="mini-badge-fixed mini-badge-fixed--alt">Early Bird</span>
                  <strong>Pune 21.1K</strong>
                  <span>Badge anchored to card</span>
                </div>
                <div className="mini-card mini-card--fix">
                  <span className="mini-badge-fixed">New</span>
                  <strong>Navi Mumbai 10K</strong>
                  <span>Badge anchored to card</span>
                </div>
                <div className="mini-card mini-card--fix">
                  <span className="mini-badge-fixed mini-badge-fixed--alt">Popular</span>
                  <strong>Thane 21.1K</strong>
                  <span>CTA floats above card</span>
                </div>
              </div>
            </div>

            <div className="mini-cta mini-cta--fix">
              Register Now (z: 20 above gallery)
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function CaseStudyLab({ mode, onModeChange }) {
  const [telemetry, setTelemetry] = useState(() => readDomTelemetry())
  const [codeTab, setCodeTab] = useState('diff')

  useEffect(() => {
    const syncTelemetry = () => {
      setTelemetry(readDomTelemetry())
    }

    const frame = window.requestAnimationFrame(syncTelemetry)
    window.addEventListener('scroll', syncTelemetry, { passive: true })
    window.addEventListener('resize', syncTelemetry)

    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', syncTelemetry)
      window.removeEventListener('resize', syncTelemetry)
    }
  }, [mode])

  return (
    <div className="case-study-lab">
      {/* Section 3 & 4: Original Bug Demo & Computed Inspector */}
      <section className="lab-section" id="bug-demo" aria-labelledby="bug-demo-heading">
        <div className="lab-header">
          <div>
            <p className="section-kicker">ORIGINAL VS CORRECTED BEHAVIOUR</p>
            <h2 id="bug-demo-heading">Original Bug Demo &amp; Live CSS Inspector</h2>
            <p className="lab-lead">
              Toggle the live RACEDAY page between the supplied buggy CSS and the corrected
              declarations, inspect live <code>getComputedStyle()</code> measurements, and
              review the exact four positioning fixes.
            </p>
          </div>

          <div className="lab-mode-actions" role="group" aria-label="Toggle live positioning mode">
            <button
              type="button"
              className={`lab-toggle-btn ${mode === 'original' ? 'is-bug-active' : ''}`}
              onClick={() => onModeChange('original')}
              aria-pressed={mode === 'original'}
            >
              Run Original Bug Demo
            </button>
            <button
              type="button"
              className={`lab-toggle-btn ${mode === 'corrected' ? 'is-fix-active' : ''}`}
              onClick={() => onModeChange('corrected')}
              aria-pressed={mode === 'corrected'}
            >
              Run Corrected CSS
            </button>
          </div>
        </div>

        {/* Live DOM Computed CSS Inspector */}
        <div className="inspector-card">
          <div className="inspector-card-head">
            <h3>
              Live DOM &amp; Computed Style Readout{' '}
              <span className={`inspector-status ${mode === 'original' ? 'is-bug' : 'is-fix'}`}>
                {mode === 'original' ? 'Active: Original Buggy CSS' : 'Active: Corrected CSS'}
              </span>
            </h3>
            <span className="inspector-scroll-pill">
              Window ScrollY: {telemetry ? `${telemetry.scrollY}px` : '0px'}
            </span>
          </div>

          {telemetry ? (
            <div className="inspector-grid">
              <div className="inspector-metric">
                <span className="metric-label">.page-wrapper overflow</span>
                <code className={telemetry.wrapperOverflow === 'hidden' ? 'val-bug' : 'val-fix'}>
                  {telemetry.wrapperOverflow}
                </code>
              </div>
              <div className="inspector-metric">
                <span className="metric-label">.filter-bar position / top / z</span>
                <code className={telemetry.filterTop === 'auto' ? 'val-bug' : 'val-fix'}>
                  {telemetry.filterPosition} / {telemetry.filterTop} / z:{telemetry.filterZIndex}
                </code>
              </div>
              <div className="inspector-metric">
                <span className="metric-label">.race-card position</span>
                <code className={telemetry.cardPosition === 'static' ? 'val-bug' : 'val-fix'}>
                  {telemetry.cardPosition}
                </code>
              </div>
              <div className="inspector-metric">
                <span className="metric-label">.badge offsetParent</span>
                <code
                  className={telemetry.badgeOffsetParent === '.gallery' ? 'val-bug' : 'val-fix'}
                >
                  {telemetry.badgeOffsetParent}
                </code>
              </div>
              <div className="inspector-metric">
                <span className="metric-label">.gallery z-index</span>
                <code>{telemetry.galleryZIndex}</code>
              </div>
              <div className="inspector-metric">
                <span className="metric-label">.register-btn z-index</span>
                <code
                  className={Number(telemetry.registerZIndex) <= 10 ? 'val-bug' : 'val-fix'}
                >
                  {telemetry.registerZIndex}
                </code>
              </div>
            </div>
          ) : null}
        </div>

        <SideBySideMiniCompare />

        {/* Detailed 4-Bug Root Cause Cards */}
        <div className="bug-grid">
          {BUG_BREAKDOWNS.map((bug) => (
            <article key={bug.id} className="bug-card">
              <div className="bug-card-top">
                <span className="bug-chip">{bug.number}</span>
                <code>{bug.selector}</code>
              </div>
              <h3>{bug.title}</h3>
              <p className="bug-detail">
                <strong>Observed symptom:</strong> {bug.symptom}
              </p>
              <p className="bug-detail">
                <strong>Root cause:</strong> {bug.cause}
              </p>
              <p className="bug-detail bug-detail--fix">
                <strong>Fix:</strong> {bug.fix}
              </p>

              <div className="bug-code-pair">
                <div>
                  <span className="code-tag code-tag--before">Original</span>
                  <pre>
                    <code>{bug.before}</code>
                  </pre>
                </div>
                <div>
                  <span className="code-tag code-tag--after">Corrected</span>
                  <pre>
                    <code>{bug.after}</code>
                  </pre>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Full Preserved Original vs Corrected Stylesheet Comparison */}
        <div className="css-diff-panel">
          <div className="css-diff-header">
            <div>
              <h3>Complete Preserved Original CSS vs Corrected CSS</h3>
              <p>
                Original CSS is preserved separately in{' '}
                <code>src/styles/original-supplied.css</code> for direct audit alongside{' '}
                <code>src/App.css</code>.
              </p>
            </div>
            <div className="css-diff-tabs" role="tablist" aria-label="CSS stylesheet view">
              <button
                type="button"
                role="tab"
                aria-selected={codeTab === 'diff'}
                className={codeTab === 'diff' ? 'is-selected' : ''}
                onClick={() => setCodeTab('diff')}
              >
                Side-by-Side
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={codeTab === 'original'}
                className={codeTab === 'original' ? 'is-selected' : ''}
                onClick={() => setCodeTab('original')}
              >
                Original Only
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={codeTab === 'corrected'}
                className={codeTab === 'corrected' ? 'is-selected' : ''}
                onClick={() => setCodeTab('corrected')}
              >
                Corrected Only
              </button>
            </div>
          </div>

          <div className={`css-diff-columns css-diff-columns--${codeTab}`}>
            {codeTab !== 'corrected' ? (
              <div className="css-source-box">
                <h4>Original Supplied CSS (src/styles/original-supplied.css)</h4>
                <pre>
                  <code>{ORIGINAL_CSS_SNIPPET}</code>
                </pre>
              </div>
            ) : null}

            {codeTab !== 'original' ? (
              <div className="css-source-box css-source-box--corrected">
                <h4>Corrected CSS (src/App.css)</h4>
                <pre>
                  <code>{CORRECTED_CSS_SNIPPET}</code>
                </pre>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* Section 5: Required Five-Position Comparison Table */}
      <section className="lab-section" id="comparison" aria-labelledby="comparison-heading">
        <div className="lab-header">
          <div>
            <p className="section-kicker">CSS POSITIONING REFERENCE</p>
            <h2 id="comparison-heading">Comparison of All Five CSS Position Values</h2>
            <p className="lab-lead">
              Summary of flow participation, coordinate reference points, and practical roles
              observed in the RACEDAY layout.
            </p>
          </div>
        </div>

        <div className="table-scroll">
          <table className="position-table">
            <thead>
              <tr>
                <th scope="col">Position</th>
                <th scope="col">Normal flow</th>
                <th scope="col">Reference point</th>
                <th scope="col">Typical use</th>
              </tr>
            </thead>
            <tbody>
              {POSITION_COMPARISON_ROWS.map((row) => (
                <tr key={row.position}>
                  <td>
                    <code className="pos-pill">{row.position}</code>
                  </td>
                  <td>
                    <span
                      className={`flow-badge ${
                        row.normalFlow === 'Yes' ? 'flow-badge--yes' : 'flow-badge--no'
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

      {/* Section 6: Analytical Questions Q1, Q2, Q3 */}
      <section className="lab-section" id="questions" aria-labelledby="questions-heading">
        <div className="lab-header">
          <div>
            <p className="section-kicker">ANALYTICAL ANSWERS</p>
            <h2 id="questions-heading">Case Study Analytical Questions (Q1 – Q3)</h2>
            <p className="lab-lead">
              Detailed CSS specification explanations covering containing blocks, sticky
              scrollports, and stacking context isolation.
            </p>
          </div>
        </div>

        <div className="qa-list">
          {ANALYTICAL_QUESTIONS.map((item) => (
            <article key={item.id} className="qa-card">
              <h3>{item.question}</h3>
              {item.answerParagraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
              <pre className="qa-code">
                <code>{item.codeExample}</code>
              </pre>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}

export default CaseStudyLab
