import { useState } from 'react'
import CaseStudyLab from './components/CaseStudyLab'
import FilterBar from './components/FilterBar'
import Header from './components/Header'
import HeroSection from './components/HeroSection'
import RaceGallery from './components/RaceGallery'
import { RACES } from './data/races'
import './App.css'
import './styles/original-bug-mode.css'

function App() {
  const [mode, setMode] = useState('corrected')
  const [selectedDistance, setSelectedDistance] = useState('All distances')

  const visibleRaces =
    selectedDistance === 'All distances'
      ? RACES
      : RACES.filter((race) => race.distance === selectedDistance)

  return (
    <div
      className={`page-wrapper ${mode === 'original' ? 'mode-original' : 'mode-corrected'}`}
      data-positioning-mode={mode}
    >
      <Header mode={mode} onModeChange={setMode} />

      {mode === 'original' ? (
        <div className="bug-mode-banner" role="status">
          <div>
            <strong>Original Bug Demo Active:</strong>{' '}
            <span>
              <code>.page-wrapper</code> uses <code>overflow: hidden</code>,{' '}
              <code>.filter-bar</code> omits <code>top: 0</code>,{' '}
              <code>.race-card</code> is <code>static</code> (badges pile onto{' '}
              <code>.gallery</code>), and <code>.register-btn</code> (<code>z-index: 5</code>)
              slides behind <code>.gallery</code> (<code>z-index: 10</code>).
            </span>
          </div>
          <button
            type="button"
            className="banner-fix-btn"
            onClick={() => setMode('corrected')}
          >
            Switch to Corrected CSS
          </button>
        </div>
      ) : null}

      <main>
        <HeroSection />

        <section className="races-section" aria-label="Race directory">
          <FilterBar
            selectedDistance={selectedDistance}
            onDistanceChange={setSelectedDistance}
          />

          <div className="section-heading">
            <h2>Upcoming Races</h2>
            <p>Find an event. Challenge yourself. Cross the finish line.</p>
          </div>

          <RaceGallery races={visibleRaces} />
        </section>

        <CaseStudyLab mode={mode} onModeChange={setMode} />
      </main>

      <footer className="site-footer" id="about">
        <strong>RACEDAY</strong> — Every finish line is a new beginning. MCA Full
        Stack Development Case Study No. 19.
      </footer>

      <button
        type="button"
        className="register-btn"
        onClick={() => document.getElementById('races')?.scrollIntoView()}
      >
        Register Now
      </button>
    </div>
  )
}

export default App
