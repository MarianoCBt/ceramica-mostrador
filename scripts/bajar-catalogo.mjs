// Baja el catálogo público de crecerpoles.com.ar a public/catalogo.json.
//
//   npm run catalogo        -> solo productos nuevos o modificados (según sitemap)
//   npm run catalogo:todo   -> vuelve a abrir todos los productos (~20 min)
//   node scripts/bajar-catalogo.mjs --precios
//                           -> revisa precios por los listados (~3 min) y los aplica
//   --limite=N              -> solo los primeros N (para probar)
//
// La lógica vive en catalogo-lib.mjs (la comparte el botón de la app).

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

const TODO = process.argv.includes('--todo')
const PRECIOS = process.argv.includes('--precios')
const LIMITE = Number((process.argv.find((a) => a.startsWith('--limite=')) || '').split('=')[1]) || 0

async function main() {
  const cache = await leerCache()
  console.log('Leyendo sitemap…')
  const rev = await revisarSitemap(cache)
  console.log(
    `${rev.productos.length} productos en la web · ${rev.nuevos.length} nuevos · ${rev.modificados.length} modificados · ${rev.eliminados.length} eliminados`,
  )

  let pendientes = TODO ? rev.productos : [...rev.nuevos, ...rev.modificados]
  if (LIMITE) pendientes = pendientes.slice(0, LIMITE)
  if (pendientes.length) {
    console.log(`Bajando ${pendientes.length} productos…`)
    const { errores } = await bajarProductos(pendientes, cache, (h, t) => {
      if (h % 100 === 0 || h === t) console.log(`  ${h}/${t}`)
    })
    if (errores) console.log(`  (${errores} errores)`)
  }

  if (PRECIOS) {
    console.log(`Revisando precios en ${rev.categorias.length} categorías…`)
    const precios = await leerPreciosListados(rev.categorias, (h, t, pags) => {
      if (h % 10 === 0 || h === t) console.log(`  ${h}/${t} categorías (${pags} páginas)`)
    })
    const cambios = compararPrecios(cache, precios)
    console.log(`${cambios.length} precios cambiaron`)
    aplicarPrecios(cache, cambios)
    await guardarCache(cache)
  }

  const r = await generar(
    cache,
    rev.productos.map((e) => e.url),
  )
  console.log(
    r.sinCambios
      ? `Listo: ${r.productos} productos, sin cambios.`
      : `Listo: ${r.productos} productos → public/catalogo.json · ${r.cambios.length} cambios registrados`,
  )
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
