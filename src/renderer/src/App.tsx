import useGraph from '@renderer/music-graph/hooks/useGraph'
import { ProgressSpinner } from 'primereact/progressspinner'
import { useCallback, useEffect, useRef, useState } from 'react'

function App(): React.JSX.Element {
  const initialLoad = useRef(true)
  const [loadingNewNodes, setLoadingNewNodes] = useState<boolean>(false)

  const containerRef = useRef<HTMLDivElement | null>(null)

  const { addNodes, zoom, setOnDoubleClickNode, focusNodes, focusNode, setOnSingleClickNode } =
    useGraph({ containerRef })

  const requestNewArtist = useCallback(
    (artistId: string | undefined) => {
      if (artistId === undefined) {
        return
      }
      setLoadingNewNodes(true)
      window.api
        .requestArtistFeatureRelationships(artistId)
        .then((features) => {
          addNodes(
            features.map((feature) => ({
              node1: { id: feature.artist1.id, label: feature.artist1.name },
              node2: { id: feature.artist2.id, label: feature.artist2.name }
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
    requestNewArtist('25ab7547-a4d2-480b-b028-c7f3497bc858') // Men I trust
    // requestNewArtist('f4c42c60-96ae-4f1e-816a-b011bc48210b') // Matt Corby
  }, [requestNewArtist])

  console.log('loadingNewNodes: ', loadingNewNodes)

  return (
    <>
      {loadingNewNodes && (
        <div className="absolute z-10">
          <ProgressSpinner className="w-10 h-10 p-5" strokeWidth="5" />
        </div>
      )}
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
      <div className="w-full h-full" ref={containerRef}></div>
    </>
  )
}

export default App
