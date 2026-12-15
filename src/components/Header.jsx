function Header({ mode, onModeChange }) {
  return (
    <header className="site-header">
      <div className="brand-group">
        <a href="#top" className="brand">
          RACE<span>DAY</span>
        </a>
        <span className="brand-tag">City Marathon Calendar 2027</span>
      </div>

      <nav className="site-nav" aria-label="Primary navigation">
        <a href="#races">Explore Races</a>
        <a href="#bug-demo">Bug Demo</a>
        <a href="#comparison">Position Table</a>
        <a href="#questions">Q&amp;A</a>
        <a href="#about">About</a>
      </nav>

      {onModeChange ? (
        <div className="mode-toggle" role="group" aria-label="CSS positioning mode">
          <button
            type="button"
            className={`mode-btn ${mode === 'corrected' ? 'is-active' : ''}`}
            onClick={() => onModeChange('corrected')}
            aria-pressed={mode === 'corrected'}
          >
            Corrected CSS
          </button>
          <button
            type="button"
            className={`mode-btn ${mode === 'original' ? 'is-active mode-btn--bug' : ''}`}
            onClick={() => onModeChange('original')}
            aria-pressed={mode === 'original'}
          >
            Original Bug Demo
          </button>
        </div>
      ) : null}
    </header>
  )
}

export default Header
