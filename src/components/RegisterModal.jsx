import { useState } from 'react'

function RegisterModal({ races, initialRace, onClose }) {
  const [selectedRaceId, setSelectedRaceId] = useState(
    initialRace ? String(initialRace.id) : String(races[0].id),
  )
  const [runnerName, setRunnerName] = useState('')
  const [runnerEmail, setRunnerEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const activeRace = races.find((item) => String(item.id) === selectedRaceId) || races[0]

  const handleSubmit = (event) => {
    event.preventDefault()
    setSubmitted(true)
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="register-modal-title"
      onClick={onClose}
    >
      <div className="modal-card" onClick={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <div>
            <p className="modal-eyebrow">RACEDAY ENTRY DESK</p>
            <h2 id="register-modal-title">
              {initialRace ? activeRace.name : 'Marathon Registration'}
            </h2>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close registration modal"
          >
            ✕
          </button>
        </div>

        <div className="modal-race-summary">
          <span>{activeRace.distance}</span>
          <span>{activeRace.location}</span>
          <span>{activeRace.date}</span>
          <span>{activeRace.fee}</span>
        </div>

        <p className="modal-route-note">
          <strong>Route:</strong> {activeRace.route} ({activeRace.startTime})
        </p>

        {submitted ? (
          <div className="modal-confirmation">
            <h3>Registration Preview Confirmed</h3>
            <p>
              <strong>{runnerName || 'Runner'}</strong> is queued for{' '}
              <strong>{activeRace.name}</strong> ({activeRace.distance}). Confirmation note
              prepared for <strong>{runnerEmail || 'your inbox'}</strong>.
            </p>
            <button type="button" className="details-btn" onClick={onClose}>
              Done
            </button>
          </div>
        ) : (
          <form className="modal-form" onSubmit={handleSubmit}>
            <label>
              Select Race Event
              <select
                value={selectedRaceId}
                onChange={(event) => setSelectedRaceId(event.target.value)}
              >
                {races.map((race) => (
                  <option key={race.id} value={race.id}>
                    {race.name} ({race.distance} — {race.location})
                  </option>
                ))}
              </select>
            </label>

            <label>
              Runner Full Name
              <input
                type="text"
                required
                placeholder="e.g., Aarav Sharma"
                value={runnerName}
                onChange={(event) => setRunnerName(event.target.value)}
              />
            </label>

            <label>
              Email Address
              <input
                type="email"
                required
                placeholder="aarav@example.com"
                value={runnerEmail}
                onChange={(event) => setRunnerEmail(event.target.value)}
              />
            </label>

            <div className="modal-form-actions">
              <button type="button" className="modal-cancel-btn" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="modal-submit-btn">
                Confirm Registration
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

export default RegisterModal
