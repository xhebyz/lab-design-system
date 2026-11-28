export const clp = new Intl.NumberFormat('es-CL', {
  style: 'currency',
  currency: 'CLP',
  maximumFractionDigits: 0,
}).format
export const percent = new Intl.NumberFormat('es-CL', {
  style: 'percent',
  maximumFractionDigits: 1,
}).format
export const decimal = new Intl.NumberFormat('es-CL', { maximumFractionDigits: 2 }).format
export const isoDate = (value: string | null) =>
  value ? value.split('-').reverse().join('/') : 'Sin fecha confirmada'
