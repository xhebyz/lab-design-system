import raw from '../../data/sources.json'
import { sourcesSchema } from '../../schemas/datasets'
export const sources = sourcesSchema.parse(raw)
export const source = (id: string) => {
  const item = sources.find((entry) => entry.id === id)
  if (!item) throw new Error('Fuente desconocida: ' + id)
  return item
}
export const legislativeStatus = { label: 'Despachado', checked: '26/11/2026' }
