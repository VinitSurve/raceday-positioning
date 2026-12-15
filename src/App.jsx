import { useMemo, useState } from 'react'
import CaseStudyLab from './components/CaseStudyLab'
import FilterBar from './components/FilterBar'
import Header from './components/Header'
import HeroSection from './components/HeroSection'
import RaceGallery from './components/RaceGallery'
import RegisterModal from './components/RegisterModal'
import { RACES } from './data/races'
import './App.css'
import './styles/original-bug-mode.css'

function App() {
  const [mode, setMode] = useState('corrected')
  const [selectedDistance, setSelectedDistance] = useState('All distances')
  const [selectedLocation, setSelectedLocation] = useState('All locations')
  const [selectedStatus, setSelectedStatus] = useState('All statuses')
  const [modalRace, setModalRace] = useState(null)
  const [isRegisterOpen, setIsRegisterOpen] = useState(false)

  const filteredRaces = useMemo(() => {
    return RACES.filter((race) => {
      const matchesDistance =
        selectedDistance === 'All distances' || race.distance === selectedDistance
      const matchesLocation =
        selectedLocation === 'All locations' || race.location === selectedLocation
      const matchesStatus =
        selectedStatus === 'All statuses' || race.status === selectedStatus
      return matchesDistance && matchesLocation && matchesStatus
    })
  }, [selectedDistance, selectedLocation, selectedStatus])

  const handleResetFilters = () => {
    setSelectedDistance('All distances')
    setSelectedLocation('All locations')
    setSelectedStatus('All statuses')
  }

  const handleOpenDetails = (race) => {
    setModalRace(race)
    setIsRegisterOpen(true)
  }

  const handleOpenGeneralRegister = () => {
    setModalRace(null)
    setIsRegisterOpen(true)
  }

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
        <HeroSection
          totalRaces={RACES.length}
          onOpenRegister={handleOpenGeneralRegister}
        />

        <section className="races-section" aria-label="Race directory">
          <FilterBar
            selectedDistance={selectedDistance}
            selectedLocation={selectedLocation}
            selectedStatus={selectedStatus}
            onDistanceChange={setSelectedDistance}
            onLocationChange={setSelectedLocation}
            onStatusChange={setSelectedStatus}
            onReset={handleResetFilters}
            matchCount={filteredRaces.length}
            totalCount={RACES.length}
          />

          <div className="section-heading">
            <div>
              <p className="section-kicker">2027 SEASON CALENDAR</p>
              <h2>Upcoming City Marathons &amp; Runs</h2>
              <p>
                Find an event across Mumbai, Pune, Navi Mumbai, Thane, and Alibaug.
              </p>
            </div>
            <span className="section-pill">{filteredRaces.length} Races Ready</span>
          </div>

          <RaceGallery
            races={filteredRaces}
            onSelectRace={handleOpenDetails}
            onResetFilters={handleResetFilters}
          />
        </section>

        <CaseStudyLab mode={mode} onModeChange={setMode} />
      </main>

      <footer className="site-footer" id="about">
        <strong>RACEDAY</strong> — Every finish line is a new beginning. MCA Full
        Stack Development Case Study No. 19 (CSS Positioning &amp; Stacking Contexts).
      </footer>

      <button
        type="button"
        className="register-btn"
        onClick={handleOpenGeneralRegister}
      >
        Register Now
      </button>

      {isRegisterOpen ? (
        <RegisterModal
          races={RACES}
          initialRace={modalRace}
          onClose={() => setIsRegisterOpen(false)}
        />
      ) : null}
    </div>
  )
}

export default App
