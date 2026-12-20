import { useEffect, useState } from 'react'
import { normalizar, grupoTemp } from '../utils/texto'

// Carga public/catalogo.json (lo genera `npm run catalogo`) una sola vez.
// `recargarCatalogo()` lo vuelve a pedir y avisa a todos los componentes.
let promesa = null
let version = 0
const EVENTO = 'catalogo-recargado'

export function recargarCatalogo() {
  promesa = null
  promesaCambios = null
  version++
  window.dispatchEvent(new Event(EVENTO))
}

function useVersion() {
  const [v, setV] = useState(version)
  useEffect(() => {
    const f = () => setV(version)
    window.addEventListener(EVENTO, f)
    return () => window.removeEventListener(EVENTO, f)
  }, [])
  return v
}

function cargar() {
  if (!promesa) {
    promesa = fetch(`${import.meta.env.BASE_URL}catalogo.json?v=${version}`, { cache: 'no-cache' })
      .then((r) => {
        if (!r.ok) throw new Error('No se encontró el catálogo')
        return r.json()
      })
      .then(async (data) => ({
        actualizado: data.actualizado,
        // Última revisión diaria (aunque no haya habido cambios)
        revisado: await fetch(`${import.meta.env.BASE_URL}revisado.json?v=${version}`, { cache: 'no-cache' })
          .then((r) => (r.ok ? r.json() : {}))
          .then((d) => d.revisado || null)
          .catch(() => null),
        productos: data.productos.map((p) => ({
          ...p,
          grupo: grupoTemp(p),
          _busqueda: normalizar(`${p.nombre} ${p.sku} ${p.categoria} ${p.descripcion}`),
          _nombre: normalizar(p.nombre),
        })),
      }))
      .catch((e) => {
        promesa = null
        throw e
      })
  }
  return promesa
}

export function useCatalogo() {
  const v = useVersion()
  const [estado, setEstado] = useState({ cargando: true, error: null, productos: [], actualizado: null })
  useEffect(() => {
    let vivo = true
    cargar()
      .then((d) => vivo && setEstado({ cargando: false, error: null, ...d }))
      .catch((e) => vivo && setEstado((s) => ({ ...s, cargando: false, error: e.message })))
    return () => {
      vivo = false
    }
  }, [v])
  return estado
}

// Historial de cambios (public/cambios.json). Puede no existir todavía.
let promesaCambios = null
function cargarCambios() {
  if (!promesaCambios) {
    promesaCambios = fetch(`${import.meta.env.BASE_URL}cambios.json?v=${version}`, { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : { cambios: [] }))
      .catch(() => ({ cambios: [] }))
      .then((d) => {
        // Último cambio de precio por producto (para marcar las tarjetas)
        const porProducto = new Map()
        for (const c of d.cambios || []) if (c.tipo === 'precio' && !porProducto.has(c.id)) porProducto.set(c.id, c)
        return { cambios: d.cambios || [], porProducto }
      })
  }
  return promesaCambios
}

export function useCambios() {
  const v = useVersion()
  const [datos, setDatos] = useState({ cambios: [], porProducto: new Map() })
  useEffect(() => {
    let vivo = true
    cargarCambios().then((d) => vivo && setDatos(d))
    return () => {
      vivo = false
    }
  }, [v])
  return datos
}

// Busca: todas las palabras tienen que aparecer. Puntúa nombre/código primero.
export function buscar(productos, consulta) {
  const q = normalizar(consulta)
  if (!q) return productos
  const palabras = q.split(' ').filter(Boolean)
  const res = []
  for (const p of productos) {
    if (!palabras.every((w) => p._busqueda.includes(w))) continue
    let puntos = 0
    for (const w of palabras) {
      if (p._nombre.startsWith(w)) puntos += 5
      else if (p._nombre.includes(w)) puntos += 3
      if (normalizar(p.sku) === w) puntos += 10
    }
    res.push([puntos, p])
  }
  res.sort((a, b) => b[0] - a[0])
  return res.map((r) => r[1])
}
