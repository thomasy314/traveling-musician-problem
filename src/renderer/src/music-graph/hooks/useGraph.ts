import Graph from 'graphology'
import ForceSupervisor from 'graphology-layout-force/worker'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Sigma, { Camera } from 'sigma'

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

type focusOptions = {
  duration?: number
  factor?: number
}

type SetOnDoubleClickNode = (nodeId: string) => void
type setOnSingleClickNode = (nodeId: string) => void

type UseGraphReturn = {
  graph: Graph
  addNode: (feature: NodeInfo) => void
  addNodes: (features: NodeInfo[]) => void
  zoom: (factor: number, duration?: number) => void
  focusNode: (nodeId: string, options?: focusOptions) => void
  focusNodes: (nodeList?: string[], options?: focusOptions) => void
  setOnDoubleClickNode: (cb: SetOnDoubleClickNode) => void
  setOnSingleClickNode: (cb: setOnSingleClickNode) => void
  resetGraph: () => void
  camera?: Camera
}

function useGraph({ containerRef }: UseGraphInput): UseGraphReturn {
  const onDoubleClickNodeRef = useRef<SetOnDoubleClickNode | undefined>(undefined)
  const onSingleClickNodeRef = useRef<SetOnDoubleClickNode | undefined>(undefined)
  const [_camera, setCamera] = useState<Camera | undefined>(undefined)
  const [_renderer, setRenderer] = useState<Sigma | undefined>(undefined)

  const clickDebounceRef = useRef<NodeJS.Timeout | null>(null)

  const CLICK_DEBOUNCE_DELAY = 250
  const DEFAULT_ZOOM_DURATION = 500
  const DEFAULT_ZOOM_FACTOR = 1.2
  const ZOOM_DELAY = 300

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

  const zoom = useCallback(
    (factor: number, duration: number = 500) => {
      if (!_camera) return

      const state = _camera.getState()
      _camera.animate(
        {
          ratio: state.ratio * factor
        },
        { duration }
      )
    },
    [_camera]
  )

  const focusNodes = useCallback(
    (nodeIds?: string[], options?: focusOptions) => {
      const zoomFactor = options?.factor ?? DEFAULT_ZOOM_FACTOR
      const zoomDuration = options?.duration ?? DEFAULT_ZOOM_DURATION

      if (!_camera || !_renderer) return

      const nodesToFit = graph.filterNodes((node) => (nodeIds ? nodeIds.includes(node) : true))
      if (nodesToFit.length === 0) return

      let minX = Infinity,
        maxX = -Infinity,
        minY = Infinity,
        maxY = -Infinity
      nodesToFit.forEach((nodeId) => {
        const d = _renderer.getNodeDisplayData(nodeId)
        if (d) {
          if (d.x < minX) minX = d.x
          if (d.x > maxX) maxX = d.x
          if (d.y < minY) minY = d.y
          if (d.y > maxY) maxY = d.y
        }
      })

      const centerX = (minX + maxX) / 2
      const centerY = (minY + maxY) / 2
      const width = maxX - minX
      const height = maxY - minY

      const maxSpan = Math.max(width, height) || 1
      const targetRatio = maxSpan * zoomFactor

      _camera.animate({ x: centerX, y: centerY, ratio: targetRatio }, { duration: zoomDuration })
    },
    [_camera, _renderer, graph]
  )

  const focusNode = useCallback(
    (nodeId: string, options?: focusOptions) => {
      focusNodes([nodeId], options)
    },
    [focusNodes]
  )

  const addNodes = useCallback(
    (features: NodeInfo[]): void => {
      features.forEach((feature) => {
        addNode(feature)
      })
      setTimeout(() => {
        focusNodes(features.flatMap((f) => [f.node1.id, f.node2.id]))
      }, ZOOM_DELAY)
    },
    [addNode, focusNodes]
  )

  useEffect(() => {
    if (containerRef.current) {
      const renderer = new Sigma(graph, containerRef.current)
      setRenderer(renderer)

      setCamera(renderer.getCamera())

      let draggedNode: string | null = null
      let isDragging = false

      renderer.on('clickNode', ({ node, event }) => {
        event.preventSigmaDefault()
        event.original.preventDefault()
        event.original.stopPropagation()

        // const attrs = graph.getNodeAttributes(node)

        console.log('clickDebounceRef.current: ', clickDebounceRef.current)
        if (clickDebounceRef.current) {
          return
        }

        clickDebounceRef.current = setTimeout(() => {
          if (onSingleClickNodeRef.current) {
            onSingleClickNodeRef.current(node)
          }
          clickDebounceRef.current = null
        }, CLICK_DEBOUNCE_DELAY)
      })

      renderer.on('doubleClickNode', ({ node, event }) => {
        event.preventSigmaDefault()
        event.original.preventDefault()
        event.original.stopPropagation()

        // const attrs = graph.getNodeAttributes(node)

        if (clickDebounceRef.current) {
          clearTimeout(clickDebounceRef.current)
          clickDebounceRef.current = setTimeout(() => {
            clickDebounceRef.current = null
          }, CLICK_DEBOUNCE_DELAY)
        }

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
    return undefined
  }, [containerRef, graph])

  useEffect(() => {
    const layout = new ForceSupervisor(graph, { isNodeFixed: (_, attr) => attr.highlighted })
    layout.start()
  }, [graph])

  function setOnDoubleClickNode(cb: SetOnDoubleClickNode): void {
    onDoubleClickNodeRef.current = cb
  }

  function setOnSingleClickNode(cb: setOnSingleClickNode): void {
    onSingleClickNodeRef.current = cb
  }

  function resetGraph(): void {
    graph.clear()
  }

  return {
    graph,
    addNode,
    addNodes,
    setOnDoubleClickNode,
    setOnSingleClickNode,
    camera: _camera,
    focusNode,
    focusNodes,
    resetGraph,
    zoom
  }
}

export default useGraph
