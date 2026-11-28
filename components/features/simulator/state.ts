import { z } from 'zod'
import { amountsSchema, bands } from '../../domain/calculator/model'
import {
  normalizeTerritory,
  referenceContribution,
  referencePrice,
  type Territory,
} from '../../domain/geography/territories'

export const formSchema = amountsSchema.extend({
  region: z.string(),
  province: z.string(),
  commune: z.string(),
})
export type Simulation = z.infer<typeof formSchema>
export function readSimulation(search: string): Simulation {
  const query = new URLSearchParams(search)
  const territory = normalizeTerritory({
    region: query.get('region') ?? '',
    province: query.get('provincia') ?? '',
    commune: query.get('comuna') ?? '',
  })
  return {
    ...territory,
    price: readNumber('precio', 'price', referencePrice(territory).price),
    contribution: readNumber(
      'aporte',
      'contribution',
      referenceContribution(territory.region).amount,
    ),
    enrollment: readNumber('matricula', 'enrollment', 0),
    rsh: readNumber('rsh', 'rsh', bands[0].max),
  }

  function readNumber(key: string, field: keyof typeof amountsSchema.shape, fallback: number) {
    const raw = query.get(key)
    const value = amountsSchema.shape[field].safeParse(
      raw && /^\d+$/.test(raw) ? Number(raw) : undefined,
    )
    return value.success && (field !== 'rsh' || bands.some(({ max }) => max === value.data))
      ? value.data
      : fallback
  }
}
export function simulationUrl(state: Simulation, page = window.location.href) {
  const url = new URL(page)
  const query = new URLSearchParams({
    precio: String(state.price),
    aporte: String(state.contribution),
    matricula: String(state.enrollment),
    rsh: String(state.rsh),
  })
  for (const [key, value] of Object.entries({
    region: state.region,
    provincia: state.province,
    comuna: state.commune,
  })) {
    if (value) query.set(key, value)
  }
  url.search = ''
  url.hash = 'simulador?' + query.toString()
  return url.href
}
export const emptyTerritory: Territory = { region: '', province: '', commune: '' }
