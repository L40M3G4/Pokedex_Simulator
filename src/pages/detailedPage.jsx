import { useEffect, useMemo, useState } from 'react'
import './detailedPage.css'

const ALL_TYPES = [
  'normal',
  'fire',
  'water',
  'electric',
  'grass',
  'ice',
  'fighting',
  'poison',
  'ground',
  'flying',
  'psychic',
  'bug',
  'rock',
  'ghost',
  'dragon',
  'dark',
  'steel',
  'fairy',
]

const formatTypeList = (items = []) => {
  if (!items.length) return 'None'
  return items
    .map((item) => item.charAt(0).toUpperCase() + item.slice(1))
    .join(', ')
}

function DetailedPage({ pokemonId, onClose, onNavigateByDelta }) {
  const [pokemon, setPokemon] = useState(null)
  const [species, setSpecies] = useState(null)
  const [matchups, setMatchups] = useState({
    strongAgainst: [],
    weakAgainst: [],
    resistantTo: [],
    vulnerableTo: [],
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    alert('Click Esc to return to home page.\nUse Left/Right arrow keys to navigate to previous/next Pokémon.')
  }, [])

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose?.()
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        onNavigateByDelta?.(-1)
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        onNavigateByDelta?.(1)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose, onNavigateByDelta])

  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true)
      try {
        const pRes = await fetch(`https://pokeapi.co/api/v2/pokemon/${pokemonId}`)
        const pData = await pRes.json()
        const hasAbilities = (pData.abilities?.length || 0) > 0
        const hasMoves = (pData.moves?.length || 0) > 0

        let hydratedPokemon = pData

        if ((!hasAbilities || !hasMoves) && pData.name?.includes('-')) {
          const baseName = pData.name.split('-')[0]
          if (baseName) {
            try {
              const baseRes = await fetch(`https://pokeapi.co/api/v2/pokemon/${baseName}`)
              const baseData = await baseRes.json()
              hydratedPokemon = {
                ...pData,
                abilities: hasAbilities ? pData.abilities : (baseData.abilities || []),
                moves: hasMoves ? pData.moves : (baseData.moves || []),
              }
            } catch (fallbackError) {
              console.error('Error fetching fallback Pokémon data:', fallbackError)
            }
          }
        }

        setPokemon(hydratedPokemon)

        const sRes = await fetch(pData.species.url)
        const sData = await sRes.json()
        setSpecies(sData)

        const typeUrls = hydratedPokemon.types?.map((t) => t.type.url) || []
        if (typeUrls.length > 0) {
          const typeResponses = await Promise.all(typeUrls.map((typeUrl) => fetch(typeUrl)))
          const typeDatas = await Promise.all(typeResponses.map((response) => response.json()))

          const strongSet = new Set()
          const weakSet = new Set()
          const defensiveMultipliers = new Map(ALL_TYPES.map((type) => [type, 1]))

          typeDatas.forEach((typeData) => {
            const relations = typeData.damage_relations

            relations.double_damage_to.forEach((item) => strongSet.add(item.name))
            relations.half_damage_to.forEach((item) => weakSet.add(item.name))
            relations.no_damage_to.forEach((item) => weakSet.add(item.name))

            relations.double_damage_from.forEach((item) => {
              defensiveMultipliers.set(item.name, (defensiveMultipliers.get(item.name) || 1) * 2)
            })
            relations.half_damage_from.forEach((item) => {
              defensiveMultipliers.set(item.name, (defensiveMultipliers.get(item.name) || 1) * 0.5)
            })
            relations.no_damage_from.forEach((item) => {
              defensiveMultipliers.set(item.name, 0)
            })
          })

          const resistantTo = []
          const vulnerableTo = []

          defensiveMultipliers.forEach((multiplier, typeName) => {
            if (multiplier < 1) resistantTo.push(typeName)
            if (multiplier > 1) vulnerableTo.push(typeName)
          })

          setMatchups({
            strongAgainst: [...strongSet].sort(),
            weakAgainst: [...weakSet].sort(),
            resistantTo: resistantTo.sort(),
            vulnerableTo: vulnerableTo.sort(),
          })
        } else {
          setMatchups({
            strongAgainst: [],
            weakAgainst: [],
            resistantTo: [],
            vulnerableTo: [],
          })
        }
      } catch (error) {
        console.error('Error fetching detailed Pokémon data:', error)
      } finally {
        setLoading(false)
      }
    }

    if (pokemonId) fetchDetails()
  }, [pokemonId])

  const flavor = useMemo(() => {
    return (
      species?.flavor_text_entries
        ?.find((f) => f.language.name === 'en')
        ?.flavor_text?.replace(/\f/g, ' ') || 'No description.'
    )
  }, [species])

  if (loading) return <p className="detail-loading">Loading details...</p>
  if (!pokemon) return <p className="detail-loading">No data found.</p>

  return (
    <section className="detail-page">
      <button type="button" className="detail-back-btn" onClick={onClose}>Back</button>

      <div className="detail-layout">
        <div className="sprite-panel">
          <img
            className="detail-sprite"
            src={
              pokemon.sprites?.other?.['official-artwork']?.front_default ||
              pokemon.sprites?.front_default
            }
            alt={pokemon.name}
          />
        </div>

        <section className="detail-row detail-row-2">
          <h3 className="detail-name">
            #{String(pokemon.id).padStart(3, '0')} {pokemon.name}
          </h3>
          <p><strong>Description:</strong> {flavor}</p>
          <p><strong>Types:</strong> {pokemon.types.map((t) => t.type.name).join(', ')}</p>
          <p>
            <strong>Height:</strong> {pokemon.height} | <strong>Weight:</strong> {pokemon.weight} | <strong>Base XP:</strong> {pokemon.base_experience ?? 'N/A'}
          </p>
          <p><strong>Abilities:</strong> {pokemon.abilities.map((a) => a.ability.name).join(', ')}</p>
        </section>

        <section className="detail-row detail-row-3">
          <section className="detail-row-3-content">
            <div className="detail-row-3-columns">
              <ul className="detail-row-3-left-list">
                <li>
                  <strong>Stats:</strong>
                  <ul className="detail-stats-list">
                    {pokemon.stats.map((s) => (
                      <li key={s.stat.name}>{`${s.stat.name}: ${s.base_stat}`}</li>
                    ))}
                  </ul>
                </li>
                <li><strong>Species:</strong> {species?.name || 'N/A'}</li>
                <li><strong>Color:</strong> {species?.color?.name || 'N/A'}</li>
                <li><strong>Habitat:</strong> {species?.habitat?.name || 'N/A'}</li>
                <li><strong>Shape:</strong> {species?.shape?.name || 'N/A'}</li>
                <li><strong>Generation:</strong> {species?.generation?.name || 'N/A'}</li>
                <li><strong>Egg Groups:</strong> {species?.egg_groups?.map((g) => g.name).join(', ') || 'N/A'}</li>
                <li><strong>Strong Against:</strong> {formatTypeList(matchups.strongAgainst)}</li>
                <li><strong>Weak Against:</strong> {formatTypeList(matchups.weakAgainst)}</li>
                <li><strong>Resistant to:</strong> {formatTypeList(matchups.resistantTo)}</li>
                <li><strong>Vulnerable to:</strong> {formatTypeList(matchups.vulnerableTo)}</li>
              </ul>

              <div className="detail-row-3-right-moves">
                <p><strong>Moves:</strong> {pokemon.moves.map((m) => m.move.name).join(', ')}</p>
              </div>
            </div>
          </section>
        </section>
      </div>
    </section>
  )
}

export default DetailedPage