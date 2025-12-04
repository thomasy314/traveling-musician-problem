import useGraph from '@renderer/music-graph/hooks/useGraph'
import { ProgressSpinner } from 'primereact/progressspinner'
import { useCallback, useEffect, useRef, useState } from 'react'
import Sigma from 'sigma'

function App(): React.JSX.Element {
  const { graph, addNode } = useGraph()
  const initialLoad = useRef(true)

  const [loadingNewNodes, setLoadingNewNodes] = useState<boolean>(false)

  // Instantiate sigma.js and render the graph
  const containerRef = useRef<HTMLDivElement | null>(null)

  const requestNewArtist = useCallback(
    (artistId: string) => {
      setLoadingNewNodes(true)
      window.api.requestArtistFeatureRelationships(artistId).then((features) => {
        features.forEach((feature) => {
          addNode({
            node1: { id: feature.artist1.id, label: feature.artist1.name },
            node2: { id: feature.artist2.id, label: feature.artist2.name }
          })
        })
        setLoadingNewNodes(false)
      })
    },
    [addNode]
  )

  useEffect(() => {
    if (!initialLoad.current) return
    initialLoad.current = false

    requestNewArtist('516cef4d-0718-4007-9939-f9b38af3f784')
  }, [requestNewArtist])

  useEffect(() => {
    if (containerRef.current) {
      const renderer = new Sigma(graph, containerRef.current)

      let draggedNode: string | null = null
      let isDragging = false

      renderer.on('doubleClickNode', ({ node, event }) => {
        // Prevent sigma from zooming in on double click
        event.preventSigmaDefault()
        event.original.preventDefault()
        event.original.stopPropagation()

        const attrs = graph.getNodeAttributes(node)
        console.log('Double clicked node:', node, attrs)

        requestNewArtist(node)
      })

      renderer.on('downNode', (e) => {
        console.log('downNode event', e)
        isDragging = true
        draggedNode = e.node
        graph.setNodeAttribute(draggedNode, 'highlighted', true)
        // disable the camera so its state is not updated
        if (!renderer.getCustomBBox()) renderer.setCustomBBox(renderer.getBBox())
      })

      // On mouse move, if the drag mode is enabled, we change the position of the draggedNode
      renderer.on('moveBody', ({ event }) => {
        if (!isDragging || !draggedNode) return

        const pos = renderer.viewportToGraph(event)

        graph.setNodeAttribute(draggedNode, 'x', pos.x)
        graph.setNodeAttribute(draggedNode, 'y', pos.y)

        // Prevent sigma to move camera:
        event.preventSigmaDefault()
        event.original.preventDefault()
        event.original.stopPropagation()
      })

      const handleUp: () => void = () => {
        if (draggedNode) {
          graph.removeNodeAttribute(draggedNode, 'highlighted')
        }
        isDragging = false
        draggedNode = null
      }
      renderer.on('upNode', handleUp)
      renderer.on('upStage', handleUp)

      return () => {
        renderer.kill()
      }
    }
    return undefined
  }, [graph, requestNewArtist])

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
