import { useEffect, useMemo, useRef, useState } from 'react'
import pokedexUi from './assets/pokedex_ui.svg'
import MainPage from './pages/mainPage'
import DetailedPage from './pages/detailedPage'
import './App.css'

const BGM_VIDEO_ID = 'YMEblRM4pGc'

const getPokemonIdFromUrl = (url = '') => {
  const match = url.match(/\/pokemon\/(\d+)\/?$/)
  return match ? Number(match[1]) : null
}

function App() {
  const [allPokemonList, setAllPokemonList] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedPokemonId, setSelectedPokemonId] = useState(null)
  const [isMusicOn, setIsMusicOn] = useState(true)
  const musicFrameRef = useRef(null)

  const sendPlayerCommand = (func, args = []) => {
    const frame = musicFrameRef.current
    if (!frame?.contentWindow) return
    frame.contentWindow.postMessage(
      JSON.stringify({
        event: 'command',
        func,
        args,
      }),
      '*',
    )
  }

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

  useEffect(() => {
    if (isMusicOn) {
      sendPlayerCommand('unMute')
      sendPlayerCommand('playVideo')
      return
    }
    sendPlayerCommand('pauseVideo')
  }, [isMusicOn])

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
      <iframe
        ref={musicFrameRef}
        className="bgm-player"
        src={`https://www.youtube.com/embed/${BGM_VIDEO_ID}?autoplay=1&loop=1&playlist=${BGM_VIDEO_ID}&controls=0&rel=0&modestbranding=1&iv_load_policy=3&playsinline=1&enablejsapi=1`}
        title="Background music player"
        allow="autoplay; encrypted-media"
      />

      <div className="pokedex-shell">
        <button
          type="button"
          className="music-toggle-btn"
          onClick={() => setIsMusicOn((prev) => !prev)}
        >
          {isMusicOn ? 'Music: On' : 'Music: Off'}
        </button>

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