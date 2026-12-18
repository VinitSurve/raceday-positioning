function Header({ currentRoute, onNavigate, demoMode, onDemoModeChange }) {
  const handleRouteClick = (event, path) => {
    event.preventDefault()
    onNavigate(path)
  }

  return (
    <header className="site-header">
      <a href="/" className="brand" onClick={(event) => handleRouteClick(event, '/')}>
        RACE<span>DAY</span>
      </a>

      {currentRoute === '/demo' ? (
        <>
          <nav className="site-nav" aria-label="Demo navigation">
            <a href="/" onClick={(event) => handleRouteClick(event, '/')}>
              Main Site
            </a>
            <a href="#races">Gallery</a>
            <a href="#task-1">Task 1: Bugs</a>
            <a href="#task-2">Task 2: CSS</a>
            <a href="#task-4">Task 4: Table</a>
          </nav>

          <div className="mode-toggle" role="group" aria-label="Demo CSS mode">
            <button
              type="button"
              className={`mode-btn ${demoMode === 'original' ? 'is-active mode-btn--bug' : ''}`}
              onClick={() => onDemoModeChange('original')}
              aria-pressed={demoMode === 'original'}
            >
              Original Defective Mode
            </button>
            <button
              type="button"
              className={`mode-btn ${demoMode === 'corrected' ? 'is-active mode-btn--fix' : ''}`}
              onClick={() => onDemoModeChange('corrected')}
              aria-pressed={demoMode === 'corrected'}
            >
              Corrected Mode
            </button>
          </div>
        </>
      ) : (
        <nav className="site-nav" aria-label="Primary navigation">
          <a href="#races">Explore Races</a>
          <a href="#about">About</a>
          <a href="/demo" onClick={(event) => handleRouteClick(event, '/demo')}>
            Bug Demo
          </a>
        </nav>
      )}
    </header>
  )
}

export default Header
