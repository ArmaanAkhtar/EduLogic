import { describe, expect, it } from 'vitest'
import { CONNECTIVES, conditionalFamily } from './logic.js'
import { arithmetic, doubleSummation, fibonacci, formatNumber, geometric, summation } from './sequences.js'
import { adjacencyMatrix, bipartition, components, degrees, incidenceMatrix, shortestPath, toggleEdge } from './graph.js'

const pairs = [[true, true], [true, false], [false, true], [false, false]]
const add = (terms) => terms.reduce((total, term) => total + term, 0)

describe('logic', () => {
  it('evaluates every connective', () => {
    const column = (key) => pairs.map(([a, b]) => CONNECTIVES[key].test(a, b))
    expect(column('AND')).toEqual([true, false, false, false])
    expect(column('OR')).toEqual([true, true, true, false])
    expect(column('XOR')).toEqual([false, true, true, false])
    expect(column('IMPLIES')).toEqual([true, false, true, true])
    expect(column('IFF')).toEqual([true, false, false, true])
    expect(CONNECTIVES.NOT.test(true)).toBe(false)
  })

  it('pairs the original with the contrapositive and the converse with the inverse', () => {
    pairs.forEach(([a, b]) => {
      const [original, converse, inverse, contrapositive] = conditionalFamily('P', 'Q', a, b)
      expect(original.value).toBe(!a || b)
      expect(contrapositive.value).toBe(original.value)
      expect(converse.value).toBe(!b || a)
      expect(inverse.value).toBe(converse.value)
    })
  })
})

describe('sequences', () => {
  it('matches formulas with direct addition', () => {
    for (let n = 1; n <= 20; n += 1) {
      expect(arithmetic(3, -2.5, n).sum).toBeCloseTo(add(arithmetic(3, -2.5, n).terms))
      expect(geometric(2, 1.5, n).sum).toBeCloseTo(add(geometric(2, 1.5, n).terms), 4)
      expect(geometric(2, -2, n).sum).toBeCloseTo(add(geometric(2, -2, n).terms))
      expect(geometric(5, 1, n).sum).toBe(5 * n)
      ;['k', 'square', 'cube', 'odd'].forEach((key) => expect(summation(key, n).closed).toBe(summation(key, n).sum))
    }
    for (let m = 1; m <= 6; m += 1)
      for (let n = 1; n <= 6; n += 1)
        ['product', 'sum'].forEach((key) => expect(doubleSummation(key, m, n).closed).toBe(doubleSummation(key, m, n).sum))
  })

  it('builds Fibonacci numbers', () => {
    expect(fibonacci(0, 1, 10).terms).toEqual([0, 1, 1, 2, 3, 5, 8, 13, 21, 34])
    expect(fibonacci(0, 1, 1).terms).toEqual([0])
  })

  it('formats numbers', () => {
    expect(formatNumber(0.1 + 0.2)).toBe('0.3')
    expect(formatNumber(-1234.5)).toBe('−1,234.5')
  })
})

describe('graph', () => {
  const vertices = ['a', 'b', 'c', 'd']
  const edges = [['a', 'c'], ['b', 'c']]

  it('finds paths, components and degrees', () => {
    expect(shortestPath(vertices, edges, 'a', 'b')).toEqual(['a', 'c', 'b'])
    expect(shortestPath(vertices, edges, 'a', 'd')).toBeNull()
    expect(components(vertices, edges)).toHaveLength(2)
    expect(add(Object.values(degrees(vertices, edges)))).toBe(2 * edges.length)
  })

  it('detects bipartite graphs and odd cycles', () => {
    expect(bipartition(vertices, edges).bipartite).toBe(true)
    expect(bipartition(vertices, toggleEdge(edges, 'a', 'b')).bipartite).toBe(false)
  })

  it('builds matrices and toggles edges', () => {
    const matrix = adjacencyMatrix(vertices, edges)
    expect(matrix[0]).toEqual([0, 0, 1, 0])
    matrix.forEach((row, i) => row.forEach((cell, j) => expect(cell).toBe(matrix[j][i])))
    edges.forEach((_, column) => expect(add(incidenceMatrix(vertices, edges).map((row) => row[column]))).toBe(2))
    expect(toggleEdge(edges, 'c', 'a')).toEqual([['b', 'c']])
  })
})
