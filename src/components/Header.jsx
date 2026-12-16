function Header() {
  return (
    <header className="site-header">
      <a href="#top" className="brand">
        RACE<span>DAY</span>
      </a>

      <nav className="site-nav" aria-label="Primary navigation">
        <a href="#races">Explore Races</a>
        <a href="#about">About</a>
      </nav>
    </header>
  )
}

export default Header
