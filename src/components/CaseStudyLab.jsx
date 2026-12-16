import {
  ANALYTICAL_QUESTIONS,
  BUG_BREAKDOWNS,
  CORRECTED_CSS_SNIPPET,
  ORIGINAL_CSS_SNIPPET,
  POSITION_COMPARISON_ROWS,
} from '../data/caseStudyContent'

function CaseStudyLab({ mode, onModeChange }) {
  return (
    <div className="case-study-lab">
      {/* Original Bug Demo vs Corrected CSS */}
      <section className="lab-section" id="bug-demo" aria-labelledby="bug-demo-heading">
        <div className="lab-header">
          <div>
            <p className="section-kicker">ORIGINAL VS CORRECTED BEHAVIOUR</p>
            <h2 id="bug-demo-heading">Original Bug Demo &amp; Positioning Fixes</h2>
            <p className="lab-lead">
              Toggle the live page between the original supplied CSS and the corrected
              rules, then compare all four positioning issues below.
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

        <div className="bug-grid">
          {BUG_BREAKDOWNS.map((bug) => (
            <article key={bug.id} className="bug-card">
              <div className="bug-card-top">
                <span className="bug-chip">{bug.number}</span>
                <code>{bug.selector}</code>
              </div>
              <h3>{bug.title}</h3>
              <p className="bug-detail">
                <strong>Symptom:</strong> {bug.symptom}
              </p>
              <p className="bug-detail">
                <strong>Cause:</strong> {bug.cause}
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

        <div className="css-diff-panel">
          <div className="css-diff-header">
            <h3>Preserved Original CSS vs Corrected CSS</h3>
            <p>
              Original rules are preserved in <code>src/styles/original-supplied.css</code>{' '}
              for comparison against <code>src/App.css</code>.
            </p>
          </div>

          <div className="css-diff-columns">
            <div className="css-source-box">
              <h4>Original Supplied CSS (src/styles/original-supplied.css)</h4>
              <pre>
                <code>{ORIGINAL_CSS_SNIPPET}</code>
              </pre>
            </div>

            <div className="css-source-box css-source-box--corrected">
              <h4>Corrected CSS (src/App.css)</h4>
              <pre>
                <code>{CORRECTED_CSS_SNIPPET}</code>
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* Five-Position Comparison Table */}
      <section className="lab-section" id="comparison" aria-labelledby="comparison-heading">
        <div className="lab-header">
          <div>
            <p className="section-kicker">CSS POSITIONING REFERENCE</p>
            <h2 id="comparison-heading">Comparison of All Five CSS Position Values</h2>
            <p className="lab-lead">
              Summary of normal document flow participation, reference point, and typical
              layout use.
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

      {/* Analytical Questions Q1, Q2, Q3 */}
      <section className="lab-section" id="questions" aria-labelledby="questions-heading">
        <div className="lab-header">
          <div>
            <p className="section-kicker">ANALYTICAL ANSWERS</p>
            <h2 id="questions-heading">Case Study Analytical Questions (Q1 – Q3)</h2>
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
