export const sameEdge = (edge, a, b) => (edge[0] === a && edge[1] === b) || (edge[0] === b && edge[1] === a)

export function toggleEdge(edges, a, b) {
  if (a === b) return edges
  return edges.some((edge) => sameEdge(edge, a, b))
    ? edges.filter((edge) => !sameEdge(edge, a, b))
    : [...edges, [a, b]]
}

export function neighbours(vertices, edges) {
  const map = Object.fromEntries(vertices.map((vertex) => [vertex, []]))
  edges.forEach(([a, b]) => {
    map[a].push(b)
    map[b].push(a)
  })
  return map
}

export function degrees(vertices, edges) {
  const map = neighbours(vertices, edges)
  return Object.fromEntries(vertices.map((vertex) => [vertex, map[vertex].length]))
}

export function shortestPath(vertices, edges, start, end) {
  const map = neighbours(vertices, edges)
  const previous = { [start]: null }
  const queue = [start]
  while (queue.length) {
    const vertex = queue.shift()
    if (vertex === end) {
      const path = []
      for (let step = end; step !== null; step = previous[step]) path.unshift(step)
      return path
    }
    map[vertex].forEach((next) => {
      if (!(next in previous)) {
        previous[next] = vertex
        queue.push(next)
      }
    })
  }
  return null
}

export function components(vertices, edges) {
  const map = neighbours(vertices, edges)
  const seen = new Set()
  const groups = []
  vertices.forEach((start) => {
    if (seen.has(start)) return
    const group = []
    const stack = [start]
    seen.add(start)
    while (stack.length) {
      const vertex = stack.pop()
      group.push(vertex)
      map[vertex].forEach((next) => {
        if (!seen.has(next)) {
          seen.add(next)
          stack.push(next)
        }
      })
    }
    groups.push(group)
  })
  return groups
}

export function bipartition(vertices, edges) {
  const map = neighbours(vertices, edges)
  const colour = {}
  for (const start of vertices) {
    if (start in colour) continue
    colour[start] = 0
    const queue = [start]
    while (queue.length) {
      const vertex = queue.shift()
      for (const next of map[vertex]) {
        if (!(next in colour)) {
          colour[next] = 1 - colour[vertex]
          queue.push(next)
        } else if (colour[next] === colour[vertex]) {
          return { bipartite: false, conflict: [vertex, next] }
        }
      }
    }
  }
  return {
    bipartite: true,
    left: vertices.filter((vertex) => colour[vertex] === 0),
    right: vertices.filter((vertex) => colour[vertex] === 1),
  }
}

export const adjacencyMatrix = (vertices, edges) =>
  vertices.map((a) => vertices.map((b) => (edges.some((edge) => sameEdge(edge, a, b)) ? 1 : 0)))

export const incidenceMatrix = (vertices, edges) =>
  vertices.map((vertex) => edges.map((edge) => (edge.includes(vertex) ? 1 : 0)))
