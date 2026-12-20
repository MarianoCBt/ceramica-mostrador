// Plugin del dev server: le da al botón "Buscar cambios" de la app un
// pequeño API local. Solo existe con `npm run dev` (la web de Crecer no deja
// que el navegador la lea directo por CORS, así que lo hace Node).
//
//   GET  /api/catalogo/estado    -> { trabajando, fase, hecho, total, resultado, error }
//   POST /api/catalogo/revisar   -> busca cambios (sitemap + precios de listados)
//   POST /api/catalogo/aplicar   -> baja lo nuevo/modificado, aplica precios, regenera

import {
  leerCache,
  guardarCache,
  revisarSitemap,
  bajarProductos,
  leerPreciosListados,
  compararPrecios,
  aplicarPrecios,
  generar,
} from './catalogo-lib.mjs'

const humanizar = (url) => url.split('/').pop().replace(/-/g, ' ').toUpperCase()

export default function catalogoPlugin() {
  let estado = { trabajando: false, fase: '', hecho: 0, total: 0, resultado: null, error: null }
  let pendiente = null // lo encontrado en la última revisión, para aplicar

  const avance = (fase) => (hecho, total) => Object.assign(estado, { fase, hecho, total })

  function correr(fn) {
    if (estado.trabajando) return false
    estado = { trabajando: true, fase: 'Empezando…', hecho: 0, total: 0, resultado: null, error: null }
    fn()
      .then((resultado) => Object.assign(estado, { trabajando: false, resultado }))
      .catch((e) => Object.assign(estado, { trabajando: false, error: e.message }))
    return true
  }

  async function revisar() {
    const cache = await leerCache()
    estado.fase = 'Leyendo la lista de productos de la web…'
    const rev = await revisarSitemap(cache)
    const precios = await leerPreciosListados(rev.categorias, avance('Revisando precios por categoría'))
    const cambiosPrecio = compararPrecios(cache, precios)
    pendiente = { rev, cambiosPrecio }
    return {
      tipo: 'revision',
      revisado: new Date().toISOString(),
      enWeb: rev.productos.length,
      nuevos: rev.nuevos.map((e) => {
        const id = e.url.split('/').pop()
        const p = precios.get(id)
        return { id, nombre: p?.nombre || humanizar(e.url), despues: p?.precio }
      }),
      modificados: rev.modificados.length,
      eliminados: rev.eliminados.map((u) => ({ id: u.split('/').pop(), nombre: cache[u]?.nombre || humanizar(u) })),
      precios: cambiosPrecio,
    }
  }

  async function aplicar() {
    if (!pendiente) throw new Error('Primero buscá cambios.')
    const { rev, cambiosPrecio } = pendiente
    const cache = await leerCache()
    aplicarPrecios(cache, cambiosPrecio)
    const aBajar = [...rev.nuevos, ...rev.modificados]
    if (aBajar.length) await bajarProductos(aBajar, cache, avance('Bajando productos nuevos o modificados'))
    await guardarCache(cache)
    estado.fase = 'Generando catálogo…'
    const r = await generar(
      cache,
      rev.productos.map((e) => e.url),
    )
    pendiente = null
    return { tipo: 'aplicado', productos: r.productos, cambios: r.cambios.length }
  }

  return {
    name: 'catalogo-api',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api/catalogo', (req, res) => {
        const responder = (codigo, data) => {
          res.statusCode = codigo
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.end(JSON.stringify(data))
        }
        const ruta = req.url.split('?')[0]
        if (req.method === 'GET' && ruta === '/estado') return responder(200, estado)
        if (req.method === 'POST' && ruta === '/revisar')
          return correr(revisar) ? responder(202, estado) : responder(409, { error: 'Ya hay una tarea en curso' })
        if (req.method === 'POST' && ruta === '/aplicar')
          return correr(aplicar) ? responder(202, estado) : responder(409, { error: 'Ya hay una tarea en curso' })
        responder(404, { error: 'No existe' })
      })
    },
  }
}
