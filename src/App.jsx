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
  const [banList, setBanList] = useState({
    publisher: [],
    alignment: [],
    race: [],
  })
  const [history, setHistory] = useState([])

  const getRandomHeroId = () =>
    Math.floor(Math.random() * (MAX_HERO_ID - MIN_HERO_ID + 1)) + MIN_HERO_ID

  const isHeroBanned = (heroData) => {
    const heroPublisher = heroData?.biography?.publisher || 'Unknown'
    const heroAlignment = heroData?.biography?.alignment || 'Unknown'
    const heroRace = heroData?.appearance?.race || 'Unknown'

    if (
      heroPublisher !== 'Unknown' &&
      banList.publisher.includes(heroPublisher)
    ) {
      return true
    }

    if (
      heroAlignment !== 'Unknown' &&
      banList.alignment.includes(heroAlignment)
    ) {
      return true
    }

    if (heroRace !== 'Unknown' && banList.race.includes(heroRace)) {
      return true
    }

    return false
  }

  const fetchRandomHeroWithLimit = async (remaining = 20) => {
    if (remaining <= 0) {
      throw new Error(
        'No heroes found that match your current ban list. Try removing some filters.',
      )
    }

    const randomId = getRandomHeroId()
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

    if (isHeroBanned(data)) {
      return fetchRandomHeroWithLimit(remaining - 1)
    }

    setHero(data)

    const entry = {
      id: data.id,
      name: data.name,
      imageUrl: data.image?.url,
      publisher: data.biography?.publisher || 'Unknown',
      alignment: data.biography?.alignment || 'Unknown',
      race: data.appearance?.race || 'Unknown',
    }

    setHistory((prev) => {
      const withoutDuplicate = prev.filter((h) => h.id !== entry.id)
      return [entry, ...withoutDuplicate].slice(0, 20)
    })
    return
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
    publisher !== 'Unknown' && banList.publisher.includes(publisher)
  const isAlignmentBanned =
    alignment !== 'Unknown' && banList.alignment.includes(alignment)
  const isRaceBanned = race !== 'Unknown' && banList.race.includes(race)

  const toggleBan = (type, value) => {
    if (value === 'Unknown') return

    setBanList((prev) => {
      const current = prev[type] || []
      const nextValues = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value]

      return {
        ...prev,
        [type]: nextValues,
      }
    })
  }

  const removeBan = (type, value) => {
    setBanList((prev) => ({
      ...prev,
      [type]: (prev[type] || []).filter((v) => v !== value),
    }))
  }

  return (
    <div className="app">
      <aside className="history-sidebar">
        <h2 className="history-title">History</h2>
        {history.length === 0 ? (
          <p className="history-empty">
            Discover heroes to build your history.
          </p>
        ) : (
          <div className="history-list">
            {history.map((item) => (
              <article key={item.id} className="history-card">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="history-image"
                  />
                ) : (
                  <div className="history-image history-image-fallback">
                    <span>{item.name?.slice(0, 1) || '?'}</span>
                  </div>
                )}
                <div className="history-card-body">
                  <h3 className="history-hero-name">{item.name}</h3>
                  <p className="history-meta">
                    {item.publisher} • {item.alignment}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </aside>
      <main className="hero-layout">
        <section className="hero-card">
          <h1 className="app-title">Veni Vici!</h1>
          <p className="app-subtitle">
            Unmask superheroes from your wildest dreams 🦸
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
              {imageUrl ? (
                <img
                  className="hero-image"
                  src={imageUrl}
                  alt={primaryName}
                />
              ) : (
                <div className="hero-image hero-image-fallback">
                  <span>{primaryName || 'Unknown Hero'}</span>
                </div>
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
                      onClick={() => toggleBan('publisher', publisher)}
                    >
                      {publisher}
                    </button>
                  </li>
                  <li>
                    <span className="attr-label">Alignment</span>
                    <button
                      type="button"
                      className={`attr-value attr-clickable${
                        isAlignmentBanned ? ' attr-banned' : ''
                      }`}
                      onClick={() => toggleBan('alignment', alignment)}
                    >
                      {alignment}
                    </button>
                  </li>
                  <li>
                    <span className="attr-label">Race</span>
                    <button
                      type="button"
                      className={`attr-value attr-clickable${
                        isRaceBanned ? ' attr-banned' : ''
                      }`}
                      onClick={() => toggleBan('race', race)}
                    >
                      {race}
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          )}
        </section>

        <aside className="sidebar">
          <h2 className="sidebar-title">Ban List</h2>
          <p className="sidebar-hint">
            Click any attribute in the hero card to add or remove it here.
          </p>
          <button
            type="button"
            className="clear-bans-button"
            onClick={() =>
              setBanList({ publisher: [], alignment: [], race: [] })
            }
            disabled={
              banList.publisher.length === 0 &&
              banList.alignment.length === 0 &&
              banList.race.length === 0
            }
          >
            Clear all bans
          </button>
          <div className="ban-section">
            <h3 className="ban-section-title">Publisher</h3>
            {banList.publisher.length === 0 ? (
              <p className="ban-empty">No banned publishers yet.</p>
            ) : (
              <div className="ban-chips">
                {banList.publisher.map((value) => (
                  <button
                    key={value}
                    type="button"
                    className="ban-chip"
                    onClick={() => removeBan('publisher', value)}
                  >
                    {value}
                    <span className="ban-chip-remove">×</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="ban-section">
            <h3 className="ban-section-title">Alignment</h3>
            {banList.alignment.length === 0 ? (
              <p className="ban-empty">No banned alignments yet.</p>
            ) : (
              <div className="ban-chips">
                {banList.alignment.map((value) => (
                  <button
                    key={value}
                    type="button"
                    className="ban-chip"
                    onClick={() => removeBan('alignment', value)}
                  >
                    {value}
                    <span className="ban-chip-remove">×</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="ban-section">
            <h3 className="ban-section-title">Race</h3>
            {banList.race.length === 0 ? (
              <p className="ban-empty">No banned races yet.</p>
            ) : (
              <div className="ban-chips">
                {banList.race.map((value) => (
                  <button
                    key={value}
                    type="button"
                    className="ban-chip"
                    onClick={() => removeBan('race', value)}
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
