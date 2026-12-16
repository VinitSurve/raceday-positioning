import { DISTANCES } from '../data/races'

function FilterBar({ selectedDistance, onDistanceChange }) {
  return (
    <div className="filter-bar" role="region" aria-label="Race category filter">
      <span className="filter-bar-title">Find your next race</span>

      <div className="filter-controls">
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

        {selectedDistance !== 'All distances' ? (
          <button
            type="button"
            className="filter-reset-btn"
            onClick={() => onDistanceChange('All distances')}
          >
            Reset
          </button>
        ) : null}
      </div>
    </div>
  )
}

export default FilterBar
