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

  const getRandomHeroId = () =>
    Math.floor(Math.random() * (MAX_HERO_ID - MIN_HERO_ID + 1)) + MIN_HERO_ID

  async function fetchHeroById(id) {
    try {
      setIsLoading(true)
      setError(null)

      const response = await fetch(`${BASE_URL}/${id}`)
      const rawText = await response.text()

      let data
      try {
        data = JSON.parse(rawText)
      } catch {
        throw new Error(
          rawText.slice(0, 120) ||
            `Unexpected response from API (status ${response.status})`,
        )
      }

      if (!response.ok || data.response !== 'success') {
        const message =
          data?.error || `Network error: ${response.status} ${response.statusText}`
        throw new Error(message)
      }

      setHero(data)
    } catch (err) {
      setHero(null)
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchRandomHero = () => {
    const randomId = getRandomHeroId()
    fetchHeroById(randomId)
  }

  const handleDiscoverClick = () => {
    fetchRandomHero()
  }

  const primaryName = hero?.name ?? ''
  const fullName = hero?.biography?.['full-name'] || 'Unknown'
  const publisher = hero?.biography?.publisher || 'Unknown'
  const alignment = hero?.biography?.alignment || 'Unknown'
  const race = hero?.appearance?.race || 'Unknown'
  const imageUrl = hero?.image?.url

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
                    <span className="attr-value">{publisher}</span>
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
            Clickable attributes and filters will appear here in later steps.
          </p>
        </aside>
      </main>
    </div>
  )
}

export default App
