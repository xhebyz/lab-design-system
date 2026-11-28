import { BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { clp } from '../../lib/format'

export function Bars({ rows, label }: { rows: { name: string; value: number }[]; label: string }) {
  return (
    <figure className="chart">
      <figcaption>{label}</figcaption>
      <div aria-hidden="true" style={{ height: Math.max(150, rows.length * 35 + 35) }}>
        <ResponsiveContainer
          width="100%"
          height="100%"
          initialDimension={{ width: 320, height: 150 }}
        >
          <BarChart data={rows} layout="vertical" accessibilityLayer={false}>
            <CartesianGrid horizontal={false} stroke="var(--border)" />
            <XAxis
              type="number"
              tickFormatter={(value) => value / 1000 + 'k'}
              tick={{ fill: 'var(--muted)', fontSize: 12 }}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={110}
              tick={{ fill: 'var(--muted)', fontSize: 12 }}
            />
            <Tooltip formatter={(value) => clp(Number(value))} cursor={{ fill: 'var(--border)' }} />
            <Bar
              dataKey="value"
              name="Mensualidad"
              fill="var(--accent)"
              barSize={13}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ul className="sr-only">
        {rows.map((row) => (
          <li key={row.name}>
            {row.name}: {clp(row.value)}
          </li>
        ))}
      </ul>
    </figure>
  )
}
