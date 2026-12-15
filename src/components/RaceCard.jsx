function RaceCard({ race, onSelectRace }) {
  return (
    <article className="race-card" data-race-id={race.id}>
      <span className={`badge badge--${race.statusSlug}`}>{race.status}</span>

      <div className={`race-image race-image--${race.distanceSlug}`}>
        <span className="race-distance">{race.distance}</span>
        <span className="race-category">{race.category}</span>
      </div>

      <div className="race-details">
        <h2>{race.name}</h2>
        <p className="race-meta">
          <span>{race.location}</span>
          <span aria-hidden="true">•</span>
          <span>{race.date}</span>
        </p>
        <p className="race-route">{race.route}</p>
        <p className="race-timing">
          Flag-off: {race.startTime} • {race.slotsLeft}
        </p>

        <div className="race-card-footer">
          <span className="race-fee">{race.fee}</span>
          <button
            type="button"
            className="details-btn"
            onClick={() => onSelectRace(race)}
          >
            View Details
          </button>
        </div>
      </div>
    </article>
  )
}

export default RaceCard
