// Lógica del catálogo: bajar productos de crecerpoles.com.ar, detectar cambios
// y generar public/catalogo.json + public/cambios.json.
// La usan el comando `npm run catalogo` y el botón "Buscar cambios" de la app
// (vía el plugin del dev server, ver vite-plugin-catalogo.mjs).

import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const BASE = 'https://www.crecerpoles.com.ar'
const SITEMAP = `${BASE}/sitemap.xml`
export const SALIDA = path.join(RAIZ, 'public', 'catalogo.json')
export const CAMBIOS = path.join(RAIZ, 'public', 'cambios.json')
const REVISADO = path.join(RAIZ, 'public', 'revisado.json')
// La caché va en el repo: la usa la actualización diaria de GitHub Actions
const CACHE = path.join(RAIZ, 'scripts', 'cache-productos.json')
const CONCURRENCIA = 4
const PAUSA_MS = 150
const IVA = 0.21
const MAX_HISTORIAL = 600
const MAX_PAGINAS_CATEGORIA = 200

const espera = (ms) => new Promise((r) => setTimeout(r, ms))
const urlProducto = (id) => `${BASE}/ar/products/${id}`
const idDeUrl = (url) => url.split('/').pop()

async function traer(url, intentos = 3) {
  for (let i = 1; i <= intentos; i++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (catalogo interno)' } })
      if (res.status === 404) return null
      if (!res.ok) throw new Error('HTTP ' + res.status)
      return await res.text()
    } catch (e) {
      if (i === intentos) throw e
      await espera(1000 * i)
    }
  }
}

// Ejecuta `fn` sobre cada elemento, de a CONCURRENCIA a la vez.
async function enParalelo(items, fn, onAvance) {
  const cola = [...items]
  let hechos = 0
  async function trabajador() {
    while (cola.length) {
      const item = cola.shift()
      await fn(item)
      hechos++
      onAvance?.(hechos, items.length)
      await espera(PAUSA_MS)
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCIA }, trabajador))
}

async function leerJson(archivo, porDefecto) {
  try {
    return JSON.parse(await fs.readFile(archivo, 'utf8'))
  } catch {
    return porDefecto
  }
}

export const leerCache = () => leerJson(CACHE, {})
export const guardarCache = (cache) => fs.writeFile(CACHE, JSON.stringify(cache))

// --- Sitemap -----------------------------------------------------------------

export async function leerSitemap() {
  const xml = await traer(SITEMAP)
  const entradas = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => ({
    url: (m[1].match(/<loc>([^<]+)<\/loc>/) || [])[1],
    lastmod: (m[1].match(/<lastmod>([^<]+)<\/lastmod>/) || [])[1] || '',
  }))
  return {
    productos: entradas.filter((e) => e.url?.includes('/ar/products/')),
    categorias: entradas.filter((e) => e.url?.includes('/ar/categories/')).map((e) => e.url),
  }
}

// --- Página de producto (JSON-LD) ----------------------------------------------

function leerJsonLd(html) {
  const out = {}
  const re = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g
  let m
  while ((m = re.exec(html))) {
    try {
      const j = JSON.parse(m[1])
      if (j['@type'] === 'Product') out.producto = j
      if (j['@type'] === 'BreadcrumbList') out.migas = j
    } catch {
      /* bloque inválido */
    }
  }
  return out
}

// Baja las páginas de producto indicadas y actualiza la caché (in place).
export async function bajarProductos(entradas, cache, onAvance) {
  let errores = 0
  let ultimoGuardado = Date.now()
  await enParalelo(
    entradas,
    async (e) => {
      try {
        const html = await traer(e.url)
        if (!html) {
          delete cache[e.url]
          return
        }
        const { producto, migas } = leerJsonLd(html)
        if (!producto) return
        const items = migas?.itemListElement || []
        cache[e.url] = {
          lastmod: e.lastmod,
          nombre: producto.name,
          descripcion: producto.description || '',
          precio: producto.offers?.price ?? null,
          disponible: !/OutOfStock/i.test(producto.offers?.availability || ''),
          sku: producto.sku || '',
          imagenes: [].concat(producto.image || []),
          categorias: items.slice(1, -1).map((i) => i.name),
        }
      } catch (err) {
        errores++
        console.warn('  ✗', e.url, err.message)
      }
      if (Date.now() - ultimoGuardado > 30000) {
        ultimoGuardado = Date.now()
        await guardarCache(cache)
      }
    },
    onAvance,
  )
  await guardarCache(cache)
  return { errores }
}

// --- Listados por categoría (para revisar precios rápido) ----------------------

function payloadRsc(html) {
  let s = ''
  const re = /self\.__next_f\.push\(\[1,"((?:[^"\\]|\\.)*)"\]\)/g
  let m
  while ((m = re.exec(html))) {
    try {
      s += JSON.parse('"' + m[1] + '"')
    } catch {
      /* fragmento raro */
    }
  }
  return s
}

const desescapar = (s) => {
  try {
    return JSON.parse('"' + s + '"')
  } catch {
    return s
  }
}

// Cada tarjeta del listado trae {productName, productHandle} y, aparte,
// {productTitle, gaItem.price}. Se unen por nombre.
function leerListado(html) {
  const s = payloadRsc(html)
  const handles = new Map()
  for (const m of s.matchAll(/"productName":"((?:[^"\\]|\\.)*)","productHandle":"([^"]+)"/g))
    handles.set(desescapar(m[1]), m[2])
  const out = []
  for (const m of s.matchAll(
    /"productTitle":"((?:[^"\\]|\\.)*)","ivaRate":[\d.]+,"gaItem":\{[^}]*?"price":(\d+(?:\.\d+)?)/g,
  )) {
    const nombre = desescapar(m[1])
    const id = handles.get(nombre)
    if (id) out.push({ id, nombre, precio: Number(m[2]) })
  }
  return { productos: out, tarjetas: handles.size }
}

// Recorre todas las categorías página por página. Devuelve Map id -> {nombre, precio}.
export async function leerPreciosListados(categorias, onAvance) {
  const precios = new Map()
  let paginas = 0
  let terminadas = 0
  await enParalelo(categorias, async (cat) => {
    for (let pag = 1; pag <= MAX_PAGINAS_CATEGORIA; pag++) {
      let html
      try {
        html = await traer(pag === 1 ? cat : `${cat}?page=${pag}`)
      } catch (e) {
        console.warn('  ✗', cat, pag, e.message)
        break
      }
      paginas++
      if (!html) break
      const { productos, tarjetas } = leerListado(html)
      for (const p of productos) precios.set(p.id, p)
      if (!tarjetas) break
      await espera(PAUSA_MS)
    }
    terminadas++
    onAvance?.(terminadas, categorias.length, paginas)
  })
  return precios
}

// --- Interpretación de la descripción -----------------------------------------

function num(s) {
  return Number(String(s).replace(/\./g, '').replace(',', '.'))
}

// "1020ºC - 1040ºC", "1150-1200º", "1230 a 1270 °C", "780 - 810ªC", "980ºC"
function leerTemp(texto) {
  const rango = texto.match(/(\d{3,4})\s*[º°ª]?\s*c?\s*(?:-|–|a|al)\s*(\d{3,4})\s*[º°ª]?/i)
  let min, max
  if (rango && /[º°ª]|temp/i.test(texto)) {
    min = num(rango[1])
    max = num(rango[2])
  } else {
    const una = texto.match(/(\d{3,4})\s*[º°ª]\s*c?/i)
    if (una) min = max = num(una[1])
  }
  if (!min || min < 450 || max > 1500 || max < min) return null
  return { tempMin: min, tempMax: max }
}

export function interpretar(nombre, descripcion, categoria = '') {
  const texto = `${nombre} ${descripcion}`
  const t = texto.toLowerCase()
  // Primero la descripción; si no dice, la categoría ("Esmaltes para gres (1150º - 1200º)")
  const info = { ...(leerTemp(texto) || leerTemp(categoria) || {}) }

  if (/no apto (para )?vajilla/.test(t)) info.vajilla = false
  else if (/apto (para )?vajilla/.test(t)) info.vajilla = true

  if (/satinad/.test(t)) info.acabado = 'Satinado'
  else if (/\bmat[eo]s?\b/.test(t)) info.acabado = 'Mate'
  else if (/brillant/.test(t)) info.acabado = 'Brillante'

  // Presentación: "x 200 cc", "x 1 kg", "- 60cc", "- 8 Litros", "8 Lts.", "- 10 Kg".
  // Primero en el nombre (más confiable), después en la descripción.
  const UNIDADES = '(cc|ml|lts?|litros?|kgs?|kilos?|grs?|gramos?|g)'
  const conX = new RegExp(`x\\s*(\\d+(?:[.,]\\d+)?)\\s*${UNIDADES}(?![a-z])`, 'i')
  const suelto = new RegExp(`(?:^|[\\s(\\-])(\\d+(?:[.,]\\d+)?)\\s*${UNIDADES.replace('|g)', ')')}(?![a-z])`, 'i')
  const pres = nombre.match(conX) || nombre.match(suelto) || descripcion.match(conX)
  if (pres) {
    // En cantidades, "0.5" y "0,5" son decimales (acá no hay miles)
    const n = Number(pres[1].replace(',', '.'))
    const u = pres[2].toLowerCase()
    if (/^(cc|ml)$/.test(u)) info.presentacion = { cantidad: n, unidad: 'cc' }
    else if (/^l/.test(u)) info.presentacion = { cantidad: n * 1000, unidad: 'cc' }
    else if (/^k/.test(u)) info.presentacion = { cantidad: n * 1000, unidad: 'g' }
    else info.presentacion = { cantidad: n, unidad: 'g' }
    info.presentacionTexto = pres[0].replace(/^[\s(\-x]*/i, '').replace(/\.$/, '').trim()
  }
  return info
}

// --- Generar catalogo.json + historial de cambios ----------------------------

export async function generar(cache, urlsVigentes) {
  const vigentes = new Set(urlsVigentes)
  const productos = Object.entries(cache)
    .filter(([url]) => vigentes.has(url))
    .map(([url, p]) => ({
      id: idDeUrl(url),
      url,
      nombre: p.nombre,
      descripcion: p.descripcion,
      precio: p.precio,
      precioSinImp: p.precio != null ? Math.round(p.precio / (1 + IVA)) : null,
      disponible: p.disponible,
      sku: p.sku,
      imagen: p.imagenes[0] || '',
      categoria: p.categorias[p.categorias.length - 1] || 'Sin categoría',
      ...interpretar(p.nombre, p.descripcion, p.categorias.join(' ')),
    }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es', { numeric: true }))

  // Comparar con el catálogo anterior para el historial
  const anterior = await leerJson(SALIDA, null)
  const ahora = new Date().toISOString()
  const nuevosCambios = []
  if (anterior?.productos?.length > 100) {
    const antes = new Map(anterior.productos.map((p) => [p.id, p]))
    for (const p of productos) {
      const a = antes.get(p.id)
      if (!a) nuevosCambios.push({ fecha: ahora, tipo: 'nuevo', id: p.id, nombre: p.nombre, despues: p.precio })
      else if (a.precio !== p.precio && a.precio != null && p.precio != null)
        nuevosCambios.push({ fecha: ahora, tipo: 'precio', id: p.id, nombre: p.nombre, antes: a.precio, despues: p.precio })
      antes.delete(p.id)
    }
    for (const a of antes.values())
      nuevosCambios.push({ fecha: ahora, tipo: 'eliminado', id: a.id, nombre: a.nombre, antes: a.precio })
  }

  await fs.mkdir(path.dirname(SALIDA), { recursive: true })
  // Fecha de la última revisión (cambie algo o no): la muestra la app
  await fs.writeFile(REVISADO, JSON.stringify({ revisado: ahora }))

  // Si nada cambió, no se reescribe el catálogo (evita commits de 2 MB iguales)
  const igual = anterior && JSON.stringify(anterior.productos) === JSON.stringify(productos)
  if (igual) return { productos: productos.length, cambios: [], sinCambios: true }

  const historial = await leerJson(CAMBIOS, { cambios: [] })
  const cambios = [...nuevosCambios, ...historial.cambios].slice(0, MAX_HISTORIAL)
  await fs.writeFile(SALIDA, JSON.stringify({ actualizado: ahora, productos }))
  await fs.writeFile(CAMBIOS, JSON.stringify({ actualizado: ahora, cambios }))
  return { productos: productos.length, cambios: nuevosCambios }
}

// --- Revisar sin aplicar --------------------------------------------------------

// Rápida: solo el sitemap (segundos).
export async function revisarSitemap(cache) {
  const { productos, categorias } = await leerSitemap()
  // Protección: si la web devuelve muy pocos productos (caída, rediseño…),
  // no seguir, para no "eliminar" medio catálogo.
  const guardados = Object.keys(cache).length
  if (guardados > 100 && productos.length < guardados * 0.5)
    throw new Error(
      `La web devolvió ${productos.length} productos y hay ${guardados} guardados. Se frena por seguridad: revisá la web.`,
    )
  const enWeb = new Set(productos.map((e) => e.url))
  const nuevos = productos.filter((e) => !cache[e.url])
  const modificados = productos.filter((e) => cache[e.url] && cache[e.url].lastmod !== e.lastmod)
  const eliminados = Object.keys(cache).filter((u) => !enWeb.has(u))
  return { productos, categorias, nuevos, modificados, eliminados }
}

// Precios: recorre los listados y compara con la caché.
export function compararPrecios(cache, precios) {
  const cambios = []
  for (const [id, p] of precios) {
    const c = cache[urlProducto(id)]
    if (c && c.precio != null && c.precio !== p.precio) cambios.push({ id, nombre: c.nombre, antes: c.precio, despues: p.precio })
  }
  return cambios
}

// Aplica precios leídos de los listados directamente a la caché.
export function aplicarPrecios(cache, cambios) {
  for (const c of cambios) {
    const item = cache[urlProducto(c.id)]
    if (item) item.precio = c.despues
  }
}
