import { useEffect, useState } from 'react'
import cardBg from '../assets/card.svg'
import './cards.css'

function Cards({ pokemon, onClick }) {
  const [details, setDetails] = useState(null)

  useEffect(() => {
    if (!pokemon?.url) return

    const fetchDetails = async () => {
      try {
        const res = await fetch(pokemon.url)
        const data = await res.json()
        setDetails(data)
      } catch (error) {
        console.error('Error fetching Pokémon details:', error)
      }
    }

    fetchDetails()
  }, [pokemon])

  if (!pokemon) return null

  const displayName = pokemon.name
    ? pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)
    : 'Unknown'

  const id = details?.id ? `#${String(details.id).padStart(3, '0')}` : '...'
  const sprite =
    details?.sprites?.front_default ||
    details?.sprites?.other?.['official-artwork']?.front_default ||
    details?.sprites?.other?.home?.front_default ||
    details?.sprites?.other?.dream_world?.front_default
  const types = details?.types?.map((t) => t.type.name).join(' / ') || 'Unknown'

  return (
    <li
      className="pokemon-card"
      style={{ backgroundImage: `url(${cardBg})` }}
    >
      <button type="button" className="card-hitbox" onClick={onClick}>
        <div className="pokemon-sprite-wrap">
          {sprite ? (
            <img className="pokemon-sprite" src={sprite} alt={`${displayName} sprite`} />
          ) : (
            <div className="pokemon-sprite placeholder" />
          )}
        </div>

        <div className="pokemon-meta">
          <p className="pokemon-name">{displayName}</p>
          <p className="pokemon-id">{id}</p>
          <p className="pokemon-type">{types}</p>
        </div>
      </button>
    </li>
  )
}

export default Cards