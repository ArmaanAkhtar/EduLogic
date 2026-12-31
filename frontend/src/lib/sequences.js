export function formatNumber(value) {
  if (!Number.isFinite(value)) return 'too large'
  const rounded = Math.abs(value) < 1e15 ? Number(value.toFixed(4)) : value
  if (Math.abs(rounded) >= 1e15) return rounded.toExponential(4)
  return rounded.toLocaleString('en-US', { maximumFractionDigits: 4 }).replace('-', '−')
}

export function arithmetic(first, difference, count) {
  const terms = Array.from({ length: count }, (_, index) => first + index * difference)
  return { terms, last: terms[count - 1], sum: (count / 2) * (2 * first + (count - 1) * difference) }
}

export function geometric(first, ratio, count) {
  const terms = Array.from({ length: count }, (_, index) => first * ratio ** index)
  const sum = ratio === 1 ? first * count : (first * (1 - ratio ** count)) / (1 - ratio)
  return { terms, last: terms[count - 1], sum }
}

export function fibonacci(first, second, count) {
  const terms = [first, second].slice(0, count)
  while (terms.length < count) terms.push(terms[terms.length - 1] + terms[terms.length - 2])
  return { terms, last: terms[count - 1], sum: terms.reduce((total, term) => total + term, 0) }
}

export const SUMMANDS = {
  k: { label: 'k', test: (k) => k, formula: 'n(n + 1) ÷ 2', closed: (n) => (n * (n + 1)) / 2 },
  square: { label: 'k²', test: (k) => k * k, formula: 'n(n + 1)(2n + 1) ÷ 6', closed: (n) => (n * (n + 1) * (2 * n + 1)) / 6 },
  cube: { label: 'k³', test: (k) => k ** 3, formula: '(n(n + 1) ÷ 2)²', closed: (n) => ((n * (n + 1)) / 2) ** 2 },
  odd: { label: '(2k − 1)', test: (k) => 2 * k - 1, formula: 'n²', closed: (n) => n * n },
}

export function summation(key, count) {
  const terms = Array.from({ length: count }, (_, index) => SUMMANDS[key].test(index + 1))
  return { terms, sum: terms.reduce((total, term) => total + term, 0), closed: SUMMANDS[key].closed(count) }
}

export const DOUBLE_SUMMANDS = {
  product: {
    label: 'i · j',
    test: (i, j) => i * j,
    formula: 'm(m + 1) ÷ 2 × n(n + 1) ÷ 2',
    closed: (m, n) => ((m * (m + 1)) / 2) * ((n * (n + 1)) / 2),
  },
  sum: {
    label: '(i + j)',
    test: (i, j) => i + j,
    formula: 'mn(m + n + 2) ÷ 2',
    closed: (m, n) => (m * n * (m + n + 2)) / 2,
  },
}

export function doubleSummation(key, rows, columns) {
  const grid = Array.from({ length: rows }, (_, i) =>
    Array.from({ length: columns }, (_, j) => DOUBLE_SUMMANDS[key].test(i + 1, j + 1)),
  )
  const rowSums = grid.map((row) => row.reduce((total, cell) => total + cell, 0))
  return {
    grid,
    rowSums,
    sum: rowSums.reduce((total, cell) => total + cell, 0),
    closed: DOUBLE_SUMMANDS[key].closed(rows, columns),
  }
}
