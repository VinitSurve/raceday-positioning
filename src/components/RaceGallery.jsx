import RaceCard from './RaceCard'

function RaceGallery({ races }) {
  return (
    <section className="gallery" id="races" aria-label="City marathon race gallery">
      {races.map((race) => (
        <RaceCard key={race.id} race={race} />
      ))}
    </section>
  )
}

export default RaceGallery
