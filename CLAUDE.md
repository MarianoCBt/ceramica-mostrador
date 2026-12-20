# CLAUDE.md — Mostrador (cerámica)

App personal de ayuda para **atender en un local de insumos de cerámica**
(Crecer Poles). No es la tienda: es una herramienta interna para quien
atiende, pensada para el celular. Idioma: **español (Argentina)**. Moneda: ARS.

Tres secciones (navegación por hash):
- `#buscar[?q=…]` — buscador del catálogo con filtros (categoría,
  temperatura baja/media/alta, apto vajilla, acabado, stock) y orden por
  precio o precio por kg/litro. Tarjeta expandible con descripción, precio sin
  impuestos, botón "Copiar para el cliente" y link a la web.
- `#aprender[/tema]` — explicaciones cortas (`src/data/temas.js`): qué es cada
  cosa, qué preguntarle al cliente, errores comunes, link a fichas técnicas.
- `#calcular[/pincel|polvo|pasta|contraccion][?q=idProducto]` — calculadoras
  de cantidades; opcionalmente con un producto del catálogo para dar
  frascos/bolsas y costo.

## Stack y comandos
Vite 8 + React 19 (JS) + Tailwind v4 (`@tailwindcss/vite`, tokens en `@theme`
de `src/index.css`). Sin backend: sitio estático.

```bash
npm run dev            # dev server (desde ButaTCG: preview "mostrador", puerto 5176)
npm run build
npm run catalogo       # baja solo productos nuevos/cambiados según el sitemap
npm run catalogo:todo  # vuelve a bajar TODO (para tener los precios al día)
```

## Datos
- `scripts/bajar-catalogo.mjs` lee `https://www.crecerpoles.com.ar/sitemap.xml`
  (~3.600 productos), abre cada página (4 a la vez, con pausa) y toma el
  **JSON-LD** que publica la página (`Product` + `BreadcrumbList`): nombre,
  descripción, precio (con IVA), sku, imágenes, disponibilidad, categoría.
- El precio sin impuestos se calcula como `precio / 1.21` (igual que la web).
- De la descripción se infiere: `tempMin/tempMax`, `vajilla`, `acabado`,
  `presentacion` ({cantidad, unidad: 'cc'|'g'}) — ver `interpretar()`.
- Salida: `public/catalogo.json`. Caché: `scripts/cache-productos.json`
  (va en el repo; permite retomar si se corta).
- El sitio es Next.js + Medusa; la API (`api.crecerpoles.com.ar`) pide una
  clave publicable que no es pública: **no la buscamos ni la usamos**. Solo
  datos públicos de las páginas, a ritmo tranquilo.
- La app avisa "Confirmá en el sistema antes de cobrar": los precios de la web
  pueden diferir de los del sistema del local.

## Buscar cambios (botón "🔄 Cambios")
- La web de Crecer no manda CORS: el navegador no puede leerla directo. Por eso
  el botón usa un API local que agrega `scripts/vite-plugin-catalogo.mjs`
  **solo en `npm run dev`** (`/api/catalogo/estado|revisar|aplicar`).
- **Revisar** (~3 min, no escribe nada): sitemap (nuevos / eliminados /
  editados por `lastmod`) + precios de los **listados por categoría** (12 por
  página; el `lastmod` del sitemap NO siempre cambia con el precio).
- **Aplicar**: actualiza precios en la caché, baja las páginas de los
  productos nuevos/editados y regenera.
- `generar()` compara con el `catalogo.json` anterior y agrega al historial
  `public/cambios.json` (precio antes/después, nuevos, eliminados; máx. 600).
  El historial se ve también en la versión publicada; las tarjetas marcan
  ▲/▼ % si el precio cambió en los últimos 30 días.
- La lógica compartida (CLI + plugin) está en `scripts/catalogo-lib.mjs`.

## Publicación y actualización diaria
- GitHub Pages: https://marianocbt.github.io/ceramica-mostrador/ (repo
  público `MarianoCBt/ceramica-mostrador`). `deploy.yml` publica en cada push a
  `main` y también acepta `workflow_dispatch`.
- `actualizar-precios.yml` corre todos los días a las 10:00 UTC (y a mano):
  `node scripts/bajar-catalogo.mjs --precios`, commitea `public/*.json` +
  `scripts/cache-productos.json` como `github-actions[bot]` y lanza
  `deploy.yml` con `gh workflow run` (un push hecho con GITHUB_TOKEN no dispara
  otros workflows).
- La caché `scripts/cache-productos.json` **va en el repo** (la necesita el
  workflow para no volver a bajar 3.600 páginas).
- `generar()` no reescribe `catalogo.json` si nada cambió; siempre escribe
  `public/revisado.json` (fecha que muestra la app).
- Protección: si el sitemap trae menos de la mitad de los productos guardados,
  `revisarSitemap()` frena con error (no "elimina" medio catálogo).
- El bot commitea a diario: **hacer `git pull` antes de trabajar**.

## Diseño
- Paleta cálida ("barro") con **modo claro y oscuro**. Tokens `--color-*` en
  `@theme` de `src/index.css` (claro) y sobrescritos en
  `:root[data-theme='dark']` (oscuro). Todo color nuevo necesita valor en
  los dos. Usar siempre los tokens, nunca colores fijos de Tailwind. Nada de
  `transition-all`.
- Marca como **texto** (precios, links): `--color-brand-text`; como fondo de
  botón: `--color-brand` / hover `--color-brand-dark`.
- Tema: la primera vez sigue al sistema; el botón 🌙/☀️ del header lo fija en
  `localStorage` (`mostrador.tema`). Un script en `index.html` lo aplica
  antes de pintar (sin destello); la lógica está en `src/utils/tema.js`.
- Mobile-first: barra inferior en celular, nav arriba en desktop.
- No usar logo ni marca del local: es una herramienta interna.

## Reglas
- Textos en español. Contenido técnico de `temas.js`: general y prudente; ante
  dudas, remitir a la ficha técnica oficial.
- Valores de las calculadoras son **aproximados** y editables (consumo por
  mano 0,03 cc/cm², densidad del polvo 2,6 g/cc, desperdicio de pasta 10/25%).
- Windows, sin Python: scripts en Node.
