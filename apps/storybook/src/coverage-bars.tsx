interface CoverageBar {
  id: string
  name: string
  coverage: number | null
  unavailableLabel?: string
}

const percentage = new Intl.NumberFormat('es-CL', { maximumFractionDigits: 2 })

export function CoverageBars({ rows }: { rows: readonly CoverageBar[] }) {
  return (
    <ul className="coverage-bars">
      {rows.map((row) => (
        <li key={row.id}>
          <span>{row.name}</span>
          <strong>{row.coverage === null ? row.unavailableLabel ?? 'Sin datos' : `${percentage.format(row.coverage)} %`}</strong>
          {row.coverage !== null && (
            <span className="coverage-bars__track" aria-hidden="true">
              {row.coverage > 0 && <span style={{ inlineSize: `${row.coverage}%` }} />}
            </span>
          )}
        </li>
      ))}
    </ul>
  )
}
