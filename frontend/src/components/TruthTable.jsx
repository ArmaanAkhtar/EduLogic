import { MathText } from './ui.jsx'

export default function TruthTable({ table, highlightRow }) {
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={`Truth table for ${table.expression}`}>
      <table className="w-full border-collapse text-center">
        <thead>
          <tr>
            {[...table.variables, ...table.columns].map((name, index) => {
              const final = index === table.variables.length + table.columns.length - 1
              return (
                <th
                  key={name + index}
                  scope="col"
                  className={`whitespace-nowrap border-b-2 border-ink px-3 py-2 font-normal ${final ? 'bg-lavender text-primary' : ''} ${
                    index === table.variables.length ? 'border-l border-l-line-strong' : ''
                  }`}
                >
                  <MathText>{name}</MathText>
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, rowIndex) => (
            <tr key={rowIndex} className={highlightRow?.(row) ? 'bg-warning-soft' : ''}>
              {[...row.inputs, ...row.outputs].map((value, index) => {
                const final = index === row.inputs.length + row.outputs.length - 1
                return (
                  <td
                    key={index}
                    className={`border-b border-line px-3 py-2 ${final ? 'font-bold' : ''} ${final && !highlightRow?.(row) ? 'bg-lavender/60' : ''} ${
                      value ? 'text-success-ink' : 'text-danger-ink'
                    } ${index === row.inputs.length ? 'border-l border-l-line-strong' : ''}`}
                  >
                    {value ? 'T' : 'F'}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
