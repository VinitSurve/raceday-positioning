function HeroSection() {
  return (
    <section className="hero-section" id="top">
      <div className="hero-inner">
        <p className="eyebrow">YOUR NEXT FINISH LINE STARTS HERE</p>
        <h1>
          Find Your Next <span>Race.</span>
        </h1>
        <p className="hero-subtitle">
          Discover city marathons and running events across Maharashtra, structured to
          demonstrate CSS positioning, containing blocks, sticky scrollports, and stacking
          contexts.
        </p>

        <div className="hero-actions">
          <a href="#races" className="hero-cta-primary">
            Explore Races
          </a>
          <a href="#bug-demo" className="hero-cta-secondary">
            Inspect Bug Demo
          </a>
        </div>
      </div>
    </section>
  )
}

export default HeroSection
