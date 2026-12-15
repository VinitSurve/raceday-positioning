import { DISTANCES, LOCATIONS, STATUSES } from '../data/races'

function FilterBar({
  selectedDistance,
  selectedLocation,
  selectedStatus,
  onDistanceChange,
  onLocationChange,
  onStatusChange,
  onReset,
  matchCount,
  totalCount,
}) {
  const hasFilters =
    selectedDistance !== 'All distances' ||
    selectedLocation !== 'All locations' ||
    selectedStatus !== 'All statuses'

  return (
    <div className="filter-bar" role="region" aria-label="Race category filters">
      <div className="filter-bar-info">
        <span className="filter-bar-title">Find your next race</span>
        <span className="filter-count">
          Showing {matchCount} of {totalCount} events
        </span>
      </div>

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

        <select
          aria-label="Filter by location"
          value={selectedLocation}
          onChange={(event) => onLocationChange(event.target.value)}
        >
          {LOCATIONS.map((location) => (
            <option key={location} value={location}>
              {location}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by status"
          value={selectedStatus}
          onChange={(event) => onStatusChange(event.target.value)}
        >
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        {hasFilters ? (
          <button type="button" className="filter-reset-btn" onClick={onReset}>
            Reset
          </button>
        ) : null}
      </div>
    </div>
  )
}

export default FilterBar
