import { useState } from 'react'
import FilterBar from './components/FilterBar'
import Header from './components/Header'
import RaceGallery from './components/RaceGallery'
import './App.css'

const RACES = [
  {
    id: 1,
    name: 'Mumbai City Marathon',
    date: 'January 18, 2027',
    location: 'Mumbai',
    distance: '42.2 KM',
    distanceSlug: 'full',
    category: 'Full Marathon',
    status: 'Popular',
    statusSlug: 'popular',
    route: 'CSMT Heritage Loop via Marine Drive & Bandra-Worli Sea Link',
  },
  {
    id: 2,
    name: 'Pune Running Festival',
    date: 'February 07, 2027',
    location: 'Pune',
    distance: '21.1 KM',
    distanceSlug: 'half',
    category: 'Half Marathon',
    status: 'Early Bird',
    statusSlug: 'early-bird',
    route: 'Shivajinagar to Pashan Lake Tree-Lined Boulevard',
  },
  {
    id: 3,
    name: 'Navi Mumbai Run',
    date: 'February 21, 2027',
    location: 'Navi Mumbai',
    distance: '10 KM',
    distanceSlug: 'ten-k',
    category: 'Timed 10K',
    status: 'New',
    statusSlug: 'new',
    route: 'Palm Beach Road Flat Coastal Stretch',
  },
  {
    id: 4,
    name: 'Thane Half Marathon',
    date: 'March 07, 2027',
    location: 'Thane',
    distance: '21.1 KM',
    distanceSlug: 'half',
    category: 'Half Marathon',
    status: 'Popular',
    statusSlug: 'popular',
    route: 'Upvan Lake & Yeoor Hills Foothill Circuit',
  },
  {
    id: 5,
    name: 'Coastal Run Challenge',
    date: 'March 21, 2027',
    location: 'Alibaug',
    distance: '10 KM',
    distanceSlug: 'ten-k',
    category: 'Timed 10K',
    status: 'Early Bird',
    statusSlug: 'early-bird',
    route: 'Mandwa Jetty to Varsoli Shoreline Track',
  },
  {
    id: 6,
    name: 'City Night Run',
    date: 'April 04, 2027',
    location: 'Mumbai',
    distance: '5 KM',
    distanceSlug: 'five-k',
    category: 'Community 5K',
    status: 'New',
    statusSlug: 'new',
    route: 'BKC Illuminated Promenade Loop',
  },
]

function App() {
  const [selectedDistance, setSelectedDistance] = useState('All distances')

  const visibleRaces =
    selectedDistance === 'All distances'
      ? RACES
      : RACES.filter((race) => race.distance === selectedDistance)

  return (
    <div className="page-wrapper" id="top">
      <Header />

      <main>
        <section className="hero-section">
          <div className="hero-inner">
            <p className="eyebrow">YOUR NEXT FINISH LINE STARTS HERE</p>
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
