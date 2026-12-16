const DISTANCES = ['All distances', '5 KM', '10 KM', '21.1 KM', '42.2 KM']

function FilterBar({ selectedDistance, onDistanceChange }) {
  return (
    <div className="filter-bar" role="region" aria-label="Filter races by distance">
      <span className="filter-bar-title">Find your next race</span>

      <select
        aria-label="Filter by distance"
        value={selectedDistance}
        onChange={(event) => onDistanceChange(event.target.value)}
      >
        {DISTANCES.map((distance) => (
          <option key={distance} value={distance}>
            {distance}
          </option>
        ))}
      </select>
    </div>
  )
}

export default FilterBar
