# Mostrador · ayuda para atender en el local de cerámica

App web para el celular con tres secciones:

- **🔎 Buscar**: todo el catálogo de la web (unos 3.600 productos). Busca por código,
  nombre o color, y filtra por categoría, temperatura (vidrio/3er fuego, baja,
  media/gres, alta/porcelana), apto vajilla y acabado. Muestra el precio con y
  sin impuestos y el precio por kg o litro, y tiene un botón para copiarle los
  datos al cliente.
- **📖 Aprender**: explicaciones cortas (temperaturas, quemas, pastas,
  esmaltes, engobes, conos, repuestos de horno…) con lo que conviene
  preguntarle al cliente.
- **🧮 Calcular**: cuánto esmalte hace falta para X piezas, cómo preparar
  esmalte en polvo, cuánta pasta comprar y cuánto se achica una pieza.

## Usar

```powershell
npm install
npm run dev
```

Publicada en https://marianocbt.github.io/ceramica-mostrador/

## Actualizar precios

**Automático (no hay que hacer nada):** todos los días a las 7:00 (hora
argentina), GitHub Actions revisa la web, aplica los cambios y vuelve a
publicar el sitio (`.github/workflows/actualizar-precios.yml`). Para forzarlo
en el momento: en GitHub, **Actions → Actualizar precios → Run workflow**.

> Como el robot sube cambios al repo todos los días, antes de tocar algo en la
> PC hacé `git pull`.

**Desde la app** (con `npm run dev` corriendo en la PC): en Buscar, tocá
**🔄 Cambios → Buscar cambios en la web**. En unos 3 minutos muestra qué precios
subieron o bajaron, los productos nuevos y los que ya no están. Si está todo
bien, tocá **Aplicar cambios**. Cada actualización queda en el historial, y
las tarjetas marcan ▲/▼ % cuando un precio cambió en los últimos 30 días.

**Desde la terminal:**

```powershell
npm run catalogo -- --precios
```

Hace lo mismo que el botón y aplica directo. `npm run catalogo:todo` vuelve a
abrir cada producto (unos 20 minutos) y sirve si algo quedó raro.

> Los precios son los de la web pública. **Confirmá siempre en el sistema del
> local antes de cobrar.**
