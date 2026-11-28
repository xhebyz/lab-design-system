import { z } from 'zod'
import legal from '../../data/legal-parameters.json'
import { money, parametersSchema } from '../../schemas/datasets'

export const parameters = parametersSchema.parse(legal)
export const amountsSchema = z.object({
  price: money,
  contribution: money,
  enrollment: money,
  rsh: z.number().int().min(1).max(100),
})
export type CalculationInput = z.infer<typeof amountsSchema>
export const bands = parameters.bands.map((band, i) => ({
  ...band,
  label:
    i === 0 ? 'Hasta ' + band.max + '%' : parameters.bands[i - 1].max + 1 + '–' + band.max + '%',
}))

export function calculate(input: CalculationInput, rules = parameters) {
  const { price, contribution, enrollment, rsh } = amountsSchema.parse(input)
  const rate = rules.bands.find((band) => rsh <= band.max)?.rate ?? 0
  const difference = Math.max(0, price - contribution)
  const eligible = Math.min(difference, rules.supplementCap * contribution)
  const supplement = Math.round(rate * eligible)
  const base = Math.min(price, contribution)
  const fund = base + supplement
  const monthly = price - fund
  const annual = monthly * rules.months
  return {
    base,
    difference,
    eligible,
    rate,
    supplement,
    fund,
    monthly,
    annual,
    fundShare: price ? fund / price : 0,
    familyShare: price ? monthly / price : 0,
    annualWithEnrollment: annual + enrollment,
    grossAnnual: price * rules.months + enrollment,
    capStartsAt: contribution + contribution * rules.supplementCap,
  }
}

export function compareScenario(input: CalculationInput, rules = parameters) {
  const baseline = calculate(input, rules)
  const monthly = Math.min(baseline.monthly, Math.floor(input.price * rules.hypotheticalCap))
  const annual = monthly * rules.months
  return {
    monthly,
    annual,
    monthlyDifference: baseline.monthly - monthly,
    annualDifference: baseline.annual - annual,
  }
}
