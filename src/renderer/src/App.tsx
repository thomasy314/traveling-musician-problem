import useGraph from '@renderer/music-graph/hooks/useGraph';
import { ProgressSpinner } from 'primereact/progressspinner';
import { useCallback, useEffect, useRef, useState } from 'react';

function App(): React.JSX.Element {
  const initialLoad = useRef(true)
  const [loadingNewNodes, setLoadingNewNodes] = useState<boolean>(false)

  const containerRef = useRef<HTMLDivElement | null>(null)

  const { addNode, setOnDoubleClickNode, camera } = useGraph({ containerRef })

  const requestNewArtist = useCallback(
    (artistId: string | undefined) => {
      if (artistId === undefined) {
        return
      }
      setLoadingNewNodes(true)
      // console.log("AAAAAAAAAAAA__" + artistId)
      window.api.requestArtistFeatureRelationships(artistId)
        .then((features) => {
          features.forEach((feature) => {
            addNode({
              node1: { id: feature.artist1.id, label: feature.artist1.name },
              node2: { id: feature.artist2.id, label: feature.artist2.name }
            })
          })
          setLoadingNewNodes(false)
        })
        .catch((error) => {
          console.error("Error fetching artist relationships:", error)
          setLoadingNewNodes(false)
        })
      // console.log("HELLOOO")
      // console.log(camera)
      // if (camera) {
      //   setTimeout(() => {
      //     const attrs = graph.getNodeAttributes(artistId)

      //     console.log('animating camera to:', attrs)
      //     camera.animate({ x: attrs.x, y: attrs.y, ratio: 0.5 }, { duration: 100 })
      //   }, 1000)
      // }
    },
    [addNode, camera]
  )
  useEffect(() => {
    setOnDoubleClickNode(requestNewArtist)
  }, [requestNewArtist, setOnDoubleClickNode])

  useEffect(() => {
    if (!initialLoad.current) return
    initialLoad.current = false

    // requestNewArtist('650e7db6-b795-4eb5-a702-5ea2fc46c848') // lady gaga
    // requestNewArtist('fa1de503-aba7-41fa-a1ed-371b3e87a717') // Medeon
    // requestNewArtist('516cef4d-0718-4007-9939-f9b38af3f784') // Fallout boy
    requestNewArtist('25ab7547-a4d2-480b-b028-c7f3497bc858') // Men I trust
    // requestNewArtist('f4c42c60-96ae-4f1e-816a-b011bc48210b') // Matt Corby

  }, [requestNewArtist])

  console.log("loadingNewNodes: ", loadingNewNodes)

  return (
    <>
      {loadingNewNodes && (
        <div className="absolute z-10">
          <ProgressSpinner className="w-10 h-10 p-5" strokeWidth="5" />
        </div>
      )}
      <div className="w-full h-full" ref={containerRef}></div>
    </>
  )
}

export default App

/*
      //
      // Create node (and edge) by click
      // ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
      //

      // When clicking on the stage, we add a new node and connect it to the closest node
      renderer.on('clickStage', ({ event }: { event: { x: number; y: number } }) => {
        // Sigma (ie. graph) and screen (viewport) coordinates are not the same.
        // So we need to translate the screen x & y coordinates to the graph one by calling the sigma helper `viewportToGraph`
        const coordForGraph = renderer.viewportToGraph({ x: event.x, y: event.y })

        // We create a new node
        const node = {
          ...coordForGraph,
          size: 20,
          color: 'black'
        }

        // Searching the two closest nodes to auto-create an edge to it
        const closestNodes = graph
          .nodes()
          .map((nodeId) => {
            const attrs = graph.getNodeAttributes(nodeId)
            const distance = Math.pow(node.x - attrs.x, 2) + Math.pow(node.y - attrs.y, 2)
            return { nodeId, distance }
          })
          .sort((a, b) => a.distance - b.distance)
          .slice(0, 2)

        // We register the new node into graphology instance
        const id = uuid()
        graph.addNode(id, node)

        // We create the edges
        closestNodes.forEach((e) => graph.addEdge(id, e.nodeId, { size: 5, color: 'black' }))
      })
*/
