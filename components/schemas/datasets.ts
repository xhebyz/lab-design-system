import { z } from 'zod'

export const money = z.number().int().min(0).max(1_000_000_000)
const code = (digits: number) => z.string().regex(new RegExp('^\\d{' + digits + '}$'))
const named = z.object({ name: z.string().min(1) })
export const regionsSchema = z.array(
  named.extend({ code: code(2), provinces: z.array(named.extend({ code: code(3) })) }),
)
export const communesSchema = z.array(named.extend({ code: code(5), province: code(3) }))
export const pricesSchema = z.array(
  named.extend({
    level: z.enum(['national', 'region', 'commune']),
    code: z.string(),
    price: money.positive(),
    year: z.number().int().nullable(),
    type: z.string(),
    status: z.string(),
    source: z.string().nullable(),
  }),
)
export const contributionsSchema = z.array(
  z.object({ region: code(2), amount: money, source: z.url() }),
)
const fraction = z.number().min(0).max(1)
export const parametersSchema = z
  .object({
    version: z.string(),
    validated: z.boolean(),
    defaultContribution: money,
    months: z.number().int().min(1).max(12),
    supplementCap: fraction,
    hypotheticalCap: fraction,
    bands: z.array(z.object({ max: z.number().int().min(1).max(100), rate: fraction })).min(1),
  })
  .refine(
    ({ bands }) =>
      bands.at(-1)?.max === 100 && bands.every((band, i) => i === 0 || band.max > bands[i - 1].max),
    'Los tramos deben cubrir el 100% en orden ascendente.',
  )
export const sourcesSchema = z.array(
  z.object({
    id: z.string(),
    name: z.string(),
    institution: z.string(),
    url: z.url(),
    published: z.iso.date().nullable(),
    updated: z.iso.date().nullable(),
    type: z.string(),
    status: z.string(),
    note: z.string(),
  }),
)
