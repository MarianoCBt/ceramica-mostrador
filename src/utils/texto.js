// Normaliza para buscar: minúsculas, sin acentos, sin símbolos raros.
export function normalizar(s = '') {
  return String(s)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[º°]/g, ' ')
    .replace(/[^a-z0-9ñ/.,\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

const fmtPesos = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0,
})
export const pesos = (n) => (n == null || isNaN(n) ? '—' : fmtPesos.format(n))

const fmtNum = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 1 })
export const numero = (n) => (n == null || isNaN(n) ? '—' : fmtNum.format(n))

// Rango de temperatura -> grupo
export function grupoTemp(p) {
  if (!p.tempMax) return null
  const t = (p.tempMin + p.tempMax) / 2
  if (t < 950) return 'tercer'
  if (t < 1120) return 'baja'
  if (t < 1225) return 'media'
  return 'alta'
}

export const GRUPOS_TEMP = {
  tercer: { nombre: 'Vidrio / 3er fuego', detalle: 'menos de ~950 °C (vidrio, sobre cubierta, lustres)', color: 'var(--color-temp-tercer)' },
  baja: { nombre: 'Baja', detalle: 'hasta ~1100 °C (loza, terracota)', color: 'var(--color-temp-baja)' },
  media: { nombre: 'Media / Gres', detalle: '~1150–1220 °C', color: 'var(--color-temp-media)' },
  alta: { nombre: 'Alta / Porcelana', detalle: '~1230 °C o más', color: 'var(--color-temp-alta)' },
}

// Precio por kg o por litro según la presentación
export function precioPorUnidad(p) {
  if (!p.presentacion || !p.precio) return null
  const { cantidad, unidad } = p.presentacion
  if (!cantidad) return null
  return { valor: (p.precio / cantidad) * 1000, unidad: unidad === 'cc' ? 'litro' : 'kg' }
}
