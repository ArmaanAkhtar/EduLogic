const SHORT = {
  StudyTimeWeekly: 'Study time',
  ParentalSupport: 'Parental support',
  ParentalEducation: 'Parental education',
  Extracurricular: 'Extracurricular',
}

function mix(value) {
  const middle = [240, 241, 245]
  const pole = value >= 0 ? [81, 75, 145] : [201, 126, 24]
  const amount = Math.min(1, Math.abs(value)) ** 0.75
  return `rgb(${middle.map((channel, index) => Math.round(channel + (pole[index] - channel) * amount)).join(',')})`
}

export default function Heatmap({ columns, values }) {
  const name = (column) => SHORT[column] || column
  return (
    <div>
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Correlation table, scrollable">
        <table className="w-full min-w-[820px] border-separate border-spacing-0.5 text-sm tabular-nums">
          <thead>
            <tr>
              <td />
              {columns.map((column) => (
                <th key={column} scope="col" className="w-[7.4%] px-1 pb-1 text-center align-bottom font-medium leading-tight text-muted">
                  {name(column)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {columns.map((row, i) => (
              <tr key={row}>
                <th scope="row" className="sticky left-0 whitespace-nowrap bg-surface pr-3 text-left font-medium text-muted">
                  {name(row)}
                </th>
                {columns.map((column, j) => {
                  const value = values[i][j]
                  return (
                    <td
                      key={column}
                      title={`${name(row)} and ${name(column)}: ${value === null ? 'not defined' : value.toFixed(2)}`}
                      className="h-9 rounded text-center"
                      style={{ background: value === null ? '#fff' : mix(value), color: value !== null && value > 0.5 ? '#fff' : '#20243A' }}
                    >
                      {value === null ? 'n/a' : value.toFixed(2).replace('-', '−')}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex items-center gap-3 text-sm text-muted">
        <span>−1</span>
        <span
          aria-hidden="true"
          className="h-2.5 w-40 rounded"
          style={{ background: `linear-gradient(to right, ${[-1, -0.5, 0, 0.5, 1].map(mix).join(',')})` }}
        />
        <span>+1</span>
      </div>
    </div>
  )
}
