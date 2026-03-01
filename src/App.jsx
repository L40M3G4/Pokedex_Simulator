import { useEffect, useMemo, useState } from 'react'
import pokedexUi from './assets/pokedex_ui.svg'
import MainPage from './pages/mainPage'
import DetailedPage from './pages/detailedPage'
import './App.css'

const getPokemonIdFromUrl = (url = '') => {
  const match = url.match(/\/pokemon\/(\d+)\/?$/)
  return match ? Number(match[1]) : null
}

function App() {
  const [allPokemonList, setAllPokemonList] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedPokemonId, setSelectedPokemonId] = useState(null)

  useEffect(() => {
    const fetchMasterList = async () => {
      try {
        const response = await fetch('https://pokeapi.co/api/v2/pokemon?limit=10000')
        const data = await response.json()
        setAllPokemonList(data.results || [])
      } catch (error) {
        console.error('Error fetching Pokemon:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchMasterList()
  }, [])

  const pokemonIds = useMemo(() => {
    return allPokemonList
      .map((p) => getPokemonIdFromUrl(p.url))
      .filter((id) => id !== null)
      .sort((a, b) => a - b)
  }, [allPokemonList])

  const handleNavigateByDelta = (delta) => {
    if (!selectedPokemonId || pokemonIds.length === 0) return
    const currentIndex = pokemonIds.indexOf(selectedPokemonId)
    if (currentIndex === -1) return
    const nextIndex = currentIndex + delta
    if (nextIndex < 0 || nextIndex >= pokemonIds.length) return
    setSelectedPokemonId(pokemonIds[nextIndex])
  }

  return (
    <div className="app-shell">
      <div className="pokedex-shell">
        <img src={pokedexUi} className="pokedex-ui" alt="Pokedex UI" />

        <div className="catalogue-overlay">
          {isLoading ? (
            <p className="loading-text">Loading Pokedex...</p>
          ) : selectedPokemonId ? (
            <DetailedPage
              pokemonId={selectedPokemonId}
              onClose={() => setSelectedPokemonId(null)}
              onNavigateByDelta={handleNavigateByDelta}
            />
          ) : (
            <MainPage
              masterList={allPokemonList}
              onSelectPokemon={(id) => setSelectedPokemonId(id)}
            />
          )}
        </div>
      </div>
    </div>
  )
}

export default App