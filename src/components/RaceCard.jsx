function RaceCard({ race }) {
  return (
    <article className="race-card">
      <span className={`badge badge--${race.statusSlug}`}>{race.status}</span>

      <div className={`race-image race-image--${race.distanceSlug}`}>
        <span className="race-distance">{race.distance}</span>
        <span className="race-category">{race.category}</span>
      </div>

      <div className="race-details">
        <h2>{race.name}</h2>
        <p className="race-meta">
          {race.location} • {race.date}
        </p>
        <p className="race-route">{race.route}</p>
        <button type="button" className="details-btn">
          View Details
        </button>
      </div>
    </article>
  )
}

export default RaceCard
