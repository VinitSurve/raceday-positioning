import RaceCard from './RaceCard'

function RaceGallery({ races, onSelectRace, onResetFilters }) {
  return (
    <section className="gallery" id="races" aria-label="City marathon race gallery">
      {races.length > 0 ? (
        races.map((race) => (
          <RaceCard key={race.id} race={race} onSelectRace={onSelectRace} />
        ))
      ) : (
        <div className="gallery-empty">
          <h3>No races match the selected filters</h3>
          <p>Try clearing distance, city, or status filters to view all 12 marathon events.</p>
          <button type="button" className="details-btn" onClick={onResetFilters}>
            Show All Races
          </button>
        </div>
      )}
    </section>
  )
}

export default RaceGallery
