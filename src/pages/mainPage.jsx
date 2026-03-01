import { useEffect, useMemo, useState } from 'react'
import Cards from '../components/cards'
import loadMoreIcon from '../assets/load_more_0.svg'
import './mainPage.css'

function MainPage({ masterList = [], onSelectPokemon }) {
  const [search, setSearch] = useState('')
  const [visibleCount, setVisibleCount] = useState(10)
  const [sortBy, setSortBy] = useState('name')
  const [hasScrolledList, setHasScrolledList] = useState(false)

  const getPokemonId = (pokemon) => {
    const url = pokemon?.url || ''
    const match = url.match(/\/pokemon\/(\d+)\/?$/)
    return match ? Number(match[1]) : Number.MAX_SAFE_INTEGER
  }

  const filteredList = useMemo(() => {
    const q = search.trim().toLowerCase().replace(/^#/, '')
    if (!q) return masterList
    return masterList.filter((p) => {
      const id = getPokemonId(p)
      const idString = Number.isFinite(id) ? String(id) : ''
      const paddedId = Number.isFinite(id) ? String(id).padStart(3, '0') : ''
      return p.name.includes(q) || idString.includes(q) || paddedId.includes(q)
    })
  }, [masterList, search])

  const sortedList = useMemo(() => {
    const copy = [...filteredList]
    if (sortBy === 'id') copy.sort((a, b) => getPokemonId(a) - getPokemonId(b))
    else copy.sort((a, b) => a.name.localeCompare(b.name))
    return copy
  }, [filteredList, sortBy])

  useEffect(() => {
    setVisibleCount(10)
    setHasScrolledList(false)
  }, [search, sortBy])

  const visibleList = sortedList.slice(0, visibleCount)
  const hasMore = visibleCount < sortedList.length

  const handleListScroll = (event) => {
    setHasScrolledList(event.currentTarget.scrollTop > 0)
  }

  return (
    <section className="main-page">
      <div className="controls-panel">
        <div className="toolbar-row">
          <h2 className="toolbar-title">Fetched Pokemons</h2>

          <div className="toolbar-actions">
            <button
              type="button"
              className="sort-btn"
              onClick={() => setSortBy((prev) => (prev === 'name' ? 'id' : 'name'))}
            >
              <span className="sort-btn-text">{`Sort: ${sortBy === 'name' ? 'Name' : 'ID'}`}</span>
            </button>

            <div className="search-shell">
              <input
                className="search-input"
                type="text"
                placeholder="Search"
                value={search}
                onChange={(e) => setSearch(e.target.value.toLowerCase())}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="catalogue-panel">
        {visibleList.length === 0 ? (
          <p>No Pokémon found.</p>
        ) : (
          <ul
            className={`pokemon-list ${hasScrolledList ? 'has-top-fade' : ''}`}
            onScroll={handleListScroll}
          >
            {visibleList.map((pokemon) => (
              <Cards
                key={pokemon.name}
                pokemon={pokemon}
                onClick={() => onSelectPokemon?.(getPokemonId(pokemon))}
              />
            ))}

            {hasMore && (
              <li className="load-more-row">
                <button
                  type="button"
                  className="load-more-btn"
                  onClick={() => setVisibleCount((prev) => prev + 10)}
                >
                  <img src={loadMoreIcon} alt="" aria-hidden="true" />
                </button>
              </li>
            )}
          </ul>
        )}
      </div>
    </section>
  )
}

export default MainPage