import { useEffect, useState } from 'react'
import DemoPage from './components/DemoPage'
import FilterBar from './components/FilterBar'
import Header from './components/Header'
import RaceGallery from './components/RaceGallery'
import { RACES } from './data/races'
import './App.css'

function readRoute() {
  const normalized = window.location.pathname.replace(/\/+$/, '') || '/'
  return normalized === '/demo' ? '/demo' : '/'
}

function App() {
  const [route, setRoute] = useState(readRoute)
  const [demoMode, setDemoMode] = useState('original')
  const [selectedDistance, setSelectedDistance] = useState('All distances')

  useEffect(() => {
    const handlePopState = () => {
      setRoute(readRoute())
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const navigate = (path) => {
    const target = path === '/demo' ? '/demo' : '/'
    if (window.location.pathname !== target) {
      window.history.pushState({}, '', target)
    }
    setRoute(target)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  const visibleRaces =
    selectedDistance === 'All distances'
      ? RACES
      : RACES.filter((race) => race.distance === selectedDistance)

  const wrapperClass =
    route === '/demo'
      ? `page-wrapper ${demoMode === 'original' ? 'mode-original' : 'mode-corrected'}`
      : 'page-wrapper'

  return (
    <div
      className={wrapperClass}
      data-route={route}
      data-demo-mode={route === '/demo' ? demoMode : 'corrected'}
      id="top"
    >
      <Header
        currentRoute={route}
        onNavigate={navigate}
        demoMode={demoMode}
        onDemoModeChange={setDemoMode}
      />

      {route === '/demo' ? (
        <div
          className={`demo-status-bar ${demoMode === 'original' ? 'is-buggy' : 'is-fixed'}`}
          role="status"
        >
          {demoMode === 'original' ? (
            <span>
              <strong>Original Defective Mode active:</strong> <code>.page-wrapper</code> uses{' '}
              <code>overflow: hidden</code>, <code>.filter-bar</code> omits <code>top: 0</code>,{' '}
              <code>.race-card</code> is <code>static</code>, and <code>.register-btn</code> uses{' '}
              <code>z-index: 5</code>. Scroll down to observe all four bugs.
            </span>
          ) : (
            <span>
              <strong>Corrected Mode active:</strong> <code>.page-wrapper</code> uses{' '}
              <code>overflow: visible</code>, <code>.filter-bar</code> sticks at{' '}
              <code>top: 0; z-index: 15</code>, <code>.race-card</code> is{' '}
              <code>relative</code>, and <code>.register-btn</code> uses <code>z-index: 20</code>.
            </span>
          )}
        </div>
      ) : null}

      <main>
        <section className="hero-section">
          <div className="hero-inner">
            <p className="eyebrow">
              {route === '/demo'
                ? 'CASE STUDY NO. 19 • INTERACTIVE POSITIONING DEMO'
                : 'YOUR NEXT FINISH LINE STARTS HERE'}
            </p>
            <h1>
              Find Your Next <span>Race.</span>
            </h1>
            <p className="hero-subtitle">
              Discover certified marathons, half marathons, and city runs across
              Maharashtra.
            </p>
          </div>
        </section>

        <FilterBar
          selectedDistance={selectedDistance}
          onDistanceChange={setSelectedDistance}
        />

        <div className="section-heading">
          <h2>Upcoming Races</h2>
          <p>Find an event. Challenge yourself. Cross the finish line.</p>
        </div>

        <RaceGallery races={visibleRaces} />

        {route === '/demo' ? (
          <DemoPage demoMode={demoMode} onDemoModeChange={setDemoMode} />
        ) : null}
      </main>

      <footer className="site-footer" id="about">
        <strong>RACEDAY</strong> — Every finish line is a new beginning.
      </footer>

      <button type="button" className="register-btn">
        Register Now
      </button>
    </div>
  )
}

export default App
