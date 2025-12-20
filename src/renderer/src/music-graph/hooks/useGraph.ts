import Graph from 'graphology';
import ForceSupervisor from 'graphology-layout-force/worker';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Sigma, { Camera } from 'sigma';

type NodeInfo = {
  node1: {
    id: string
    label: string
  }
  node2: {
    id: string
    label: string
  }
}

type UseGraphInput = {
  containerRef: React.RefObject<HTMLDivElement | null>
}

type SetOnDoubleClickNode = (nodeId: string) => void

type UseGraphReturn = {
  graph: Graph
  addNode: (feature: NodeInfo) => void
  setOnDoubleClickNode: (cb: SetOnDoubleClickNode) => void
  camera?: Camera
}

function useGraph({ containerRef }: UseGraphInput): UseGraphReturn {

  const onDoubleClickNodeRef = useRef<SetOnDoubleClickNode | undefined>(undefined);
  const [_camera, setCamera] = useState<Camera | undefined>(undefined);

  const graph = useMemo(() => {
    return new Graph()
  }, [])

  const addNode = useCallback(
    (feature: NodeInfo): void => {
      if (!graph.hasNode(feature.node1.id)) {
        graph.addNode(feature.node1.id, {
          label: feature.node1.label,
          size: 20,
          color: 'black',
          x: Math.random() * 5,
          y: Math.random() * 5
        })
      }
      if (!graph.hasNode(feature.node2.id)) {
        graph.addNode(feature.node2.id, {
          label: feature.node2.label,
          size: 20,
          color: 'black',
          x: Math.random() * 20,
          y: Math.random() * 20
        })
      }
      if (!graph.hasEdge(feature.node1.id, feature.node2.id)) {
        graph.addEdge(feature.node1.id, feature.node2.id, { color: 'black' })
      }
    },
    [graph]
  )

  useEffect(() => {
    if (containerRef.current) {
      const renderer = new Sigma(graph, containerRef.current)

      setCamera(renderer.getCamera())

      let draggedNode: string | null = null
      let isDragging = false

      renderer.on('doubleClickNode', ({ node, event }) => {
        event.preventSigmaDefault()
        event.original.preventDefault()
        event.original.stopPropagation()

        // const attrs = graph.getNodeAttributes(node)

        console.log("HELP!!")
        console.log(onDoubleClickNodeRef.current)
        if (onDoubleClickNodeRef.current) {
          onDoubleClickNodeRef.current(node)
        }
      })

      renderer.on('downNode', (e) => {
        isDragging = true
        draggedNode = e.node
        graph.setNodeAttribute(draggedNode, 'highlighted', true)
        // disable the camera so its state is not updated
        if (!renderer.getCustomBBox()) renderer.setCustomBBox(renderer.getBBox())
      })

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
    return undefined;
  }, [containerRef, graph])

  useEffect(() => {
    const layout = new ForceSupervisor(graph, { isNodeFixed: (_, attr) => attr.highlighted })
    layout.start()
  }, [graph])

  function setOnDoubleClickNode(cb: SetOnDoubleClickNode): void {
    console.log("SETTING DOUBLE CLICK")
    console.log(cb)
    onDoubleClickNodeRef.current = cb
  }

  return { graph, addNode, setOnDoubleClickNode, camera: _camera }
}

export default useGraph
