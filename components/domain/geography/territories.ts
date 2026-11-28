import rawRegions from '../../data/regions.json'
import rawCommunes from '../../data/communes.json'
import rawPrices from '../../data/market-prices.json'
import rawContributions from '../../data/regional-contributions.json'
import {
  communesSchema,
  contributionsSchema,
  pricesSchema,
  regionsSchema,
} from '../../schemas/datasets'
import { parameters } from '../calculator/model'

export interface Territory {
  region: string
  province: string
  commune: string
}
export const regions = regionsSchema.parse(rawRegions)
export const communes = communesSchema.parse(rawCommunes)
export const prices = pricesSchema.parse(rawPrices)
const contributions = contributionsSchema.parse(rawContributions)
export const national = prices.find(({ level }) => level === 'national')!
export const territoryName = (code: string) =>
  communes.find((commune) => commune.code === code)?.name

export function normalizeTerritory({ region, province, commune }: Territory): Territory {
  const area = regions.find(({ code }) => code === region)
  if (!area) return { region: '', province: '', commune: '' }
  const county =
    area.provinces.find(({ code }) => code === province) ??
    (area.provinces.length === 1 ? area.provinces[0] : undefined)
  return {
    region,
    province: county?.code ?? '',
    commune: communes.some(({ code, province }) => code === commune && province === county?.code)
      ? commune
      : '',
  }
}

export function referencePrice(territory: Territory) {
  const { region, commune } = normalizeTerritory(territory)
  return (
    prices.find((row) => row.level === 'commune' && row.code === commune) ??
    prices.find((row) => row.level === 'region' && row.code === region) ??
    national
  )
}
export function referenceContribution(region: string) {
  return (
    contributions.find((item) => item.region === region) ?? {
      amount: parameters.defaultContribution,
      source: null,
    }
  )
}
