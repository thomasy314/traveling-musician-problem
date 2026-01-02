import { Artist } from '@common/types'
import useGraph from '@renderer/music-graph/hooks/useGraph'
import { ProgressSpinner } from 'primereact/progressspinner'
import { useCallback, useEffect, useRef, useState } from 'react'
import { SearchArtistsInput } from './music-graph/components/searchArtistsInput'

function App(): React.JSX.Element {
  const initialLoad = useRef(true)
  const [loadingNewNodes, setLoadingNewNodes] = useState<boolean>(false)

  const containerRef = useRef<HTMLDivElement | null>(null)

  const {
    addNodes,
    zoom,
    setOnDoubleClickNode,
    focusNodes,
    focusNode,
    setOnSingleClickNode,
    resetGraph
  } = useGraph({ containerRef })

  const requestNewArtist = useCallback(
    (artistId: string | undefined) => {
      if (artistId === undefined) {
        return
      }
      setLoadingNewNodes(true)
      console.log('Requesting artist relationships for artist ID:', artistId)
      window.api
        .requestArtistFeatureRelationships(artistId)
        .then((features) => {
          addNodes(
            features.slice(0, 10).map((feature) => ({
              node1: { id: feature.artist1.clientSpecificId, label: feature.artist1.name },
              node2: { id: feature.artist2.clientSpecificId, label: feature.artist2.name }
            }))
          )
          setLoadingNewNodes(false)
        })
        .catch((error) => {
          console.error('Error fetching artist relationships:', error)
          setLoadingNewNodes(false)
        })
    },
    [addNodes]
  )
  useEffect(() => {
    setOnDoubleClickNode(requestNewArtist)
  }, [requestNewArtist, setOnDoubleClickNode])

  useEffect(() => {
    setOnSingleClickNode((nodeId: string) => {
      focusNode(nodeId, { duration: 500, factor: 1 })
    })
  }, [focusNode, setOnSingleClickNode])

  useEffect(() => {
    if (!initialLoad.current) return
    initialLoad.current = false

    // requestNewArtist('650e7db6-b795-4eb5-a702-5ea2fc46c848') // lady gaga
    // requestNewArtist('fa1de503-aba7-41fa-a1ed-371b3e87a717') // Medeon
    // requestNewArtist('516cef4d-0718-4007-9939-f9b38af3f784') // Fallout boy
    // requestNewArtist('25ab7547-a4d2-480b-b028-c7f3497bc858') // Men I trust
    requestNewArtist('6ZitSwtBSGqj00w11GvMU3') // Now, Now (spotify)
    // requestNewArtist('f4c42c60-96ae-4f1e-816a-b011bc48210b') // Matt Corby
  }, [requestNewArtist])

  const artistSearchFunction = useCallback((query: string) => {
    console.log('Searching for artists with query from App.tsx:', query)
    return window.api.searchForArtists(query)
  }, [])

  const onArtistSelect = useCallback(
    (artist: Artist | null) => {
      if (artist) {
        resetGraph()
        requestNewArtist(artist.clientSpecificId)
      }
    },
    [requestNewArtist, resetGraph]
  )

  return (
    <>
      {loadingNewNodes && (
        <div className="absolute z-10">
          <ProgressSpinner className="w-10 h-10 p-5" strokeWidth="5" />
        </div>
      )}
      <div className="absolute w-full h-full" ref={containerRef}></div>
      <div>
        <SearchArtistsInput
          artistSearchFunction={artistSearchFunction}
          onArtistSelect={onArtistSelect}
        />
      </div>
      <div className="flex flex-col gap-3 absolute top-5 right-5 z-10">
        <button className="border rounded-sm px-2" onClick={() => zoom(0.5, 500)}>
          +
        </button>
        <button className="border rounded-sm px-2" onClick={() => zoom(1.5, 500)}>
          -
        </button>
        <button className="border rounded-sm px-2" onClick={() => focusNodes()}>
          Fit all
        </button>
      </div>
    </>
  )
}

export default App
