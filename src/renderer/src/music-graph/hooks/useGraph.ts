import Graph from 'graphology'
import ForceSupervisor from 'graphology-layout-force/worker'
import { useCallback, useEffect, useMemo } from 'react'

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

type UseGraphReturn = {
  graph: Graph
  addNode: (feature: NodeInfo) => void
}

function useGraph(): UseGraphReturn {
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
    const layout = new ForceSupervisor(graph, { isNodeFixed: (_, attr) => attr.highlighted })
    layout.start()
  }, [graph])

  return { graph, addNode }
}

export default useGraph
