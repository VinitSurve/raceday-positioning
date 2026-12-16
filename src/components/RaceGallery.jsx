import RaceCard from './RaceCard'

function RaceGallery({ races }) {
  return (
    <section className="gallery" id="races" aria-label="Upcoming marathon races">
      {races.map((race) => (
        <RaceCard key={race.id} race={race} />
      ))}
    </section>
  )
}

export default RaceGallery
