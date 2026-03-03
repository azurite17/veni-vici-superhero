import { useState } from 'react'
import './App.css'

const API_TOKEN = '021fafdee6c157b8a604b77b81ce3151'
// Proxied through Vite dev server:
// Browser -> /superhero/api/<token>/70
// Vite -> https://superheroapi.com/api/<token>/70
const BASE_URL = `/superhero/api/${API_TOKEN}`
const MIN_HERO_ID = 1
const MAX_HERO_ID = 731

function App() {
  const [hero, setHero] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [bannedPublishers, setBannedPublishers] = useState([])

  const getRandomHeroId = () =>
    Math.floor(Math.random() * (MAX_HERO_ID - MIN_HERO_ID + 1)) + MIN_HERO_ID

  // Helper used inside fetchHeroById to avoid tight recursion
  const fetchRandomHeroWithLimit = async (remaining = 15) => {
    if (remaining <= 0) {
      throw new Error(
        'No heroes found that match your current ban list. Try removing some publishers.',
      )
    }

    const randomId = getRandomHeroId()
    // We call the underlying API directly here without reapplying ban logic
    // in fetchHeroById to avoid infinite loops.
    const response = await fetch(`${BASE_URL}/${randomId}`)
    const rawText = await response.text()

    let data
    try {
      data = JSON.parse(rawText)
    } catch {
      return fetchRandomHeroWithLimit(remaining - 1)
    }

    if (data.response !== 'success') {
      return fetchRandomHeroWithLimit(remaining - 1)
    }

    const heroPublisher = data?.biography?.publisher || 'Unknown'
    if (
      heroPublisher !== 'Unknown' &&
      bannedPublishers.includes(heroPublisher)
    ) {
      return fetchRandomHeroWithLimit(remaining - 1)
    }

    setHero(data)
    return
  }

  async function fetchHeroById(id) {
    try {
      setIsLoading(true)
      setError(null)

      await fetchRandomHeroWithLimit()
    } catch (err) {
      setHero(null)
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchRandomHero = async () => {
    setIsLoading(true)
    setError(null)
    try {
      await fetchRandomHeroWithLimit()
    } catch (err) {
      setHero(null)
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDiscoverClick = () => {
    void fetchRandomHero()
  }

  const primaryName = hero?.name ?? ''
  const fullName = hero?.biography?.['full-name'] || 'Unknown'
  const publisher = hero?.biography?.publisher || 'Unknown'
  const alignment = hero?.biography?.alignment || 'Unknown'
  const race = hero?.appearance?.race || 'Unknown'
  const imageUrl = hero?.image?.url

  const isPublisherBanned =
    publisher !== 'Unknown' && bannedPublishers.includes(publisher)

  const togglePublisherBan = () => {
    if (publisher === 'Unknown') return

    setBannedPublishers((prev) =>
      prev.includes(publisher)
        ? prev.filter((p) => p !== publisher)
        : [...prev, publisher],
    )
  }

  const removeBannedPublisher = (value) => {
    setBannedPublishers((prev) => prev.filter((p) => p !== value))
  }

  return (
    <div className="app">
      <main className="hero-layout">
        <section className="hero-card">
          <h1 className="app-title">Veni Vici!</h1>
          <p className="app-subtitle">
            Discover superheroes from your wildest dreams.
          </p>
          <button
            type="button"
            className="discover-button"
            onClick={handleDiscoverClick}
            disabled={isLoading}
          >
            {isLoading ? 'Discovering...' : 'Discover!'}
          </button>

          {error && <p className="status status-error">{error}</p>}

          {hero && !error && (
            <div className="hero-result">
              {imageUrl && (
                <img
                  className="hero-image"
                  src={imageUrl}
                  alt={primaryName}
                />
              )}
              <div className="hero-details">
                <h2 className="hero-name">{primaryName}</h2>
                <ul className="hero-attributes">
                  <li>
                    <span className="attr-label">Full Name</span>
                    <span className="attr-value">{fullName}</span>
                  </li>
                  <li>
                    <span className="attr-label">Publisher</span>
                    <button
                      type="button"
                      className={`attr-value attr-clickable${
                        isPublisherBanned ? ' attr-banned' : ''
                      }`}
                      onClick={togglePublisherBan}
                    >
                      {publisher}
                    </button>
                  </li>
                  <li>
                    <span className="attr-label">Alignment</span>
                    <span className="attr-value">{alignment}</span>
                  </li>
                  <li>
                    <span className="attr-label">Race</span>
                    <span className="attr-value">{race}</span>
                  </li>
                </ul>
              </div>
            </div>
          )}
        </section>

        <aside className="sidebar">
          <h2 className="sidebar-title">Ban List</h2>
          <p className="sidebar-hint">
            Click a publisher in the hero card to add or remove it here.
          </p>
          <div className="ban-section">
            <h3 className="ban-section-title">Publisher</h3>
            {bannedPublishers.length === 0 ? (
              <p className="ban-empty">No banned publishers yet.</p>
            ) : (
              <div className="ban-chips">
                {bannedPublishers.map((value) => (
                  <button
                    key={value}
                    type="button"
                    className="ban-chip"
                    onClick={() => removeBannedPublisher(value)}
                  >
                    {value}
                    <span className="ban-chip-remove">×</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>
      </main>
    </div>
  )
}

export default App
