function HeroSection({ totalRaces, onOpenRegister }) {
  return (
    <section className="hero-section" id="top">
      <div className="hero-inner">
        <p className="eyebrow">CASE STUDY NO. 19 • CITY MARATHON PORTAL</p>
        <h1>
          Find Your Next <span>Race.</span>
        </h1>
        <p className="hero-subtitle">
          Discover certified city marathons, coastal 10Ks, and twilight runs across Mumbai,
          Pune, Navi Mumbai, Thane, and Alibaug—built to demonstrate CSS positioning,
          containing blocks, sticky scrollports, and stacking contexts.
        </p>

        <div className="hero-actions">
          <a href="#races" className="hero-cta-primary">
            Explore {totalRaces} Races
          </a>
          <button type="button" className="hero-cta-secondary" onClick={onOpenRegister}>
            Quick Registration
          </button>
        </div>

        <dl className="hero-stats" aria-label="Marathon season overview">
          <div className="hero-stat">
            <dt>Listed Events</dt>
            <dd>{totalRaces} City Races</dd>
          </div>
          <div className="hero-stat">
            <dt>Distance Categories</dt>
            <dd>5 KM – 42.2 KM</dd>
          </div>
          <div className="hero-stat">
            <dt>Host Venues</dt>
            <dd>5 Coastal &amp; Hill Cities</dd>
          </div>
        </dl>
      </div>
    </section>
  )
}

export default HeroSection
