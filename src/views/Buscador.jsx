import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import { useCatalogo, useCambios, buscar } from '../data/useCatalogo'
import PanelCambios, { Variacion } from '../components/PanelCambios'
import { GRUPOS_TEMP, numero, pesos, precioPorUnidad } from '../utils/texto'
import { ir } from '../App'

const POR_PAGINA = 40
const DIAS_MARCA_CAMBIO = 30
const ORDENES = {
  relevancia: 'Más parecido',
  nombre: 'Nombre (A-Z)',
  precioAsc: 'Precio: menor a mayor',
  precioDesc: 'Precio: mayor a menor',
  porUnidad: 'Precio por kg / litro',
}

function Chip({ activo, onClick, children, color }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={activo}
      className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-sm transition-colors ${
        activo
          ? 'border-[var(--color-brand)] bg-[var(--color-brand)] text-white hover:bg-[var(--color-brand-dark)]'
          : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] hover:border-[var(--color-brand)]'
      }`}
    >
      {color && <span className="mr-1.5 inline-block h-2 w-2 rounded-full align-middle" style={{ background: color }} />}
      {children}
    </button>
  )
}

export default function Buscador({ consultaInicial = '' }) {
  const { cargando, error, productos, actualizado, revisado } = useCatalogo()
  const [consulta, setConsulta] = useState(consultaInicial)
  const [categoria, setCategoria] = useState('')
  const [grupo, setGrupo] = useState('')
  const [vajilla, setVajilla] = useState(false)
  const [acabado, setAcabado] = useState('')
  const [soloDisp, setSoloDisp] = useState(true)
  const [orden, setOrden] = useState('relevancia')
  const [cantidad, setCantidad] = useState(POR_PAGINA)
  const [abierto, setAbierto] = useState(null)
  const [panel, setPanel] = useState(false)
  const { porProducto } = useCambios()
  const recientes = useMemo(() => {
    const limite = Date.now() - DIAS_MARCA_CAMBIO * 864e5
    const m = new Map()
    for (const [id, c] of porProducto) if (new Date(c.fecha).getTime() > limite) m.set(id, c)
    return m
  }, [porProducto])
  const q = useDeferredValue(consulta)

  useEffect(() => setConsulta(consultaInicial), [consultaInicial])
  useEffect(() => setCantidad(POR_PAGINA), [q, categoria, grupo, vajilla, acabado, soloDisp, orden])

  const categorias = useMemo(() => {
    const m = new Map()
    for (const p of productos) m.set(p.categoria, (m.get(p.categoria) || 0) + 1)
    return [...m].sort((a, b) => a[0].localeCompare(b[0], 'es'))
  }, [productos])

  const resultados = useMemo(() => {
    let r = buscar(productos, q)
    r = r.filter(
      (p) =>
        (!categoria || p.categoria === categoria) &&
        (!grupo || p.grupo === grupo) &&
        (!vajilla || p.vajilla === true) &&
        (!acabado || p.acabado === acabado) &&
        (!soloDisp || p.disponible),
    )
    const precio = (p) => p.precio ?? Infinity
    if (orden === 'nombre') r = [...r].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es', { numeric: true }))
    if (orden === 'precioAsc') r = [...r].sort((a, b) => precio(a) - precio(b))
    if (orden === 'precioDesc') r = [...r].sort((a, b) => (b.precio ?? -1) - (a.precio ?? -1))
    if (orden === 'porUnidad')
      r = [...r].sort((a, b) => (precioPorUnidad(a)?.valor ?? Infinity) - (precioPorUnidad(b)?.valor ?? Infinity))
    return r
  }, [productos, q, categoria, grupo, vajilla, acabado, soloDisp, orden])

  const hayFiltros = categoria || grupo || vajilla || acabado || !soloDisp
  const limpiar = () => {
    setCategoria('')
    setGrupo('')
    setVajilla(false)
    setAcabado('')
    setSoloDisp(true)
  }

  if (error)
    return (
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-center">
        <p className="font-semibold">No se pudo cargar el catálogo.</p>
        <p className="mt-1 text-sm text-[var(--color-muted)]">
          Corré <code>npm run catalogo</code> para generarlo. ({error})
        </p>
      </div>
    )

  return (
    <div>
      {/* Buscador */}
      <div className="sticky top-[61px] z-10 -mx-4 bg-[var(--color-bg)] px-4 pb-3 pt-1">
        <div className="relative">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lg" aria-hidden>
            🔎
          </span>
          <input
            type="search"
            value={consulta}
            onChange={(e) => setConsulta(e.target.value)}
            placeholder="Código, nombre o color… (ej: 1297, engobe blanco, cono 06)"
            className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] py-3 pl-11 pr-4 text-base shadow-sm outline-none transition-colors placeholder:text-[var(--color-faint)] focus:border-[var(--color-brand)]"
            autoFocus
          />
        </div>
      </div>

      {/* Filtros */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
            className="max-w-full rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-sm transition-colors hover:border-[var(--color-brand)]"
          >
            <option value="">Todas las categorías</option>
            {categorias.map(([c, n]) => (
              <option key={c} value={c}>
                {c} ({n})
              </option>
            ))}
          </select>
          <Chip activo={vajilla} onClick={() => setVajilla(!vajilla)}>
            🍽️ Apto vajilla
          </Chip>
          <Chip activo={!soloDisp} onClick={() => setSoloDisp(!soloDisp)}>
            Incluir sin stock
          </Chip>
        </div>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
          <span className="self-center text-xs font-medium uppercase tracking-wide text-[var(--color-muted)]">Temp.</span>
          {Object.entries(GRUPOS_TEMP).map(([k, g]) => (
            <Chip key={k} activo={grupo === k} onClick={() => setGrupo(grupo === k ? '' : k)} color={g.color}>
              {g.nombre}
            </Chip>
          ))}
          <span className="ml-2 self-center text-xs font-medium uppercase tracking-wide text-[var(--color-muted)]">
            Acabado
          </span>
          {['Brillante', 'Mate', 'Satinado'].map((a) => (
            <Chip key={a} activo={acabado === a} onClick={() => setAcabado(acabado === a ? '' : a)}>
              {a}
            </Chip>
          ))}
        </div>
      </div>

      {/* Encabezado de resultados */}
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[var(--color-muted)]">
        <span>
          {cargando ? 'Cargando catálogo…' : `${resultados.length.toLocaleString('es-AR')} productos`}
        </span>
        {hayFiltros && (
          <button
            type="button"
            onClick={limpiar}
            className="text-[var(--color-brand)] underline-offset-2 transition-colors hover:text-[var(--color-brand-dark)] hover:underline"
          >
            Quitar filtros
          </button>
        )}
        <select
          value={orden}
          onChange={(e) => setOrden(e.target.value)}
          className="ml-auto rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1 text-sm transition-colors hover:border-[var(--color-brand)]"
        >
          {Object.entries(ORDENES).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </div>
      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--color-faint)]">
        {(revisado || actualizado) && (
          <span>
            Precios revisados en la web el{' '}
            {new Date(revisado || actualizado).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' })} ·
            Confirmá en el sistema antes de cobrar.
          </span>
        )}
        <button
          type="button"
          onClick={() => setPanel(true)}
          className="rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1 font-medium text-[var(--color-ink)] transition-colors hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"
        >
          🔄 Cambios{recientes.size ? ` (${recientes.size})` : ''}
        </button>
      </div>
      {panel && <PanelCambios onCerrar={() => setPanel(false)} />}

      {/* Resultados */}
      <ul className="mt-3 grid items-start gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {resultados.slice(0, cantidad).map((p) => (
          <Tarjeta key={p.id} p={p} cambio={recientes.get(p.id)} abierta={abierto === p.id} onToggle={() => setAbierto(abierto === p.id ? null : p.id)} />
        ))}
      </ul>

      {!cargando && resultados.length === 0 && (
        <div className="mt-6 rounded-xl border border-dashed border-[var(--color-border)] p-6 text-center text-[var(--color-muted)]">
          No hay resultados. Probá con menos palabras o quitá filtros.
        </div>
      )}
      {resultados.length > cantidad && (
        <button
          type="button"
          onClick={() => setCantidad(cantidad + POR_PAGINA)}
          className="mx-auto mt-4 block rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-2.5 text-sm font-medium transition-colors hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"
        >
          Ver más ({(resultados.length - cantidad).toLocaleString('es-AR')} restantes)
        </button>
      )}
    </div>
  )
}

function Tarjeta({ p, cambio, abierta, onToggle }) {
  const [sinImagen, setSinImagen] = useState(!p.imagen)
  const [copiado, setCopiado] = useState(false)
  const unidad = precioPorUnidad(p)
  const g = p.grupo && GRUPOS_TEMP[p.grupo]

  const copiar = async (e) => {
    e.stopPropagation()
    const texto = `${p.nombre}${p.descripcion && p.descripcion !== p.nombre ? ' — ' + p.descripcion : ''}: ${pesos(p.precio)}`
    try {
      await navigator.clipboard.writeText(texto)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 1500)
    } catch {
      /* sin permiso de portapapeles */
    }
  }

  return (
    <li className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-sm">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={abierta}
        className="flex w-full gap-3 p-3 text-left transition-colors hover:bg-[var(--color-surface-2)]/50"
      >
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[var(--color-surface-2)]">
          {sinImagen ? (
            <span className="text-3xl" aria-hidden>
              🏺
            </span>
          ) : (
            <img
              src={p.imagen}
              alt=""
              loading="lazy"
              onError={() => setSinImagen(true)}
              className="h-full w-full object-contain"
            />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-[var(--color-muted)]">{p.categoria}</p>
          <p className="font-semibold leading-snug">{p.nombre}</p>
          <div className="mt-1 flex flex-wrap gap-1">
            {g && (
              <span
                className="rounded px-1.5 py-0.5 text-[11px] font-medium text-white"
                style={{ background: g.color }}
              >
                {p.tempMin === p.tempMax ? p.tempMin : `${p.tempMin}–${p.tempMax}`} °C
              </span>
            )}
            {p.vajilla === true && (
              <span className="rounded bg-[var(--color-ok-light)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--color-ok)]">
                Apto vajilla
              </span>
            )}
            {p.vajilla === false && (
              <span className="rounded bg-[var(--color-aviso-light)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--color-aviso)]">
                No apto vajilla
              </span>
            )}
            {p.acabado && (
              <span className="rounded bg-[var(--color-surface-2)] px-1.5 py-0.5 text-[11px] text-[var(--color-muted)]">
                {p.acabado}
              </span>
            )}
            {!p.disponible && (
              <span className="rounded bg-[var(--color-aviso-light)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--color-aviso)]">
                Sin stock en la web
              </span>
            )}
          </div>
          <p className="mt-1 flex flex-wrap items-center gap-2">
            <span className="text-lg font-bold text-[var(--color-brand-dark)]">{pesos(p.precio)}</span>
            {cambio && cambio.despues === p.precio && (
              <span title={`Antes: ${pesos(cambio.antes)}`}>
                <Variacion antes={cambio.antes} despues={cambio.despues} chico />
              </span>
            )}
          </p>
        </div>
      </button>

      {abierta && (
        <div className="space-y-2 border-t border-[var(--color-border)] bg-[var(--color-surface-2)]/40 px-3 py-3 text-sm">
          {p.descripcion && <p className="whitespace-pre-line text-[var(--color-ink)]">{p.descripcion}</p>}
          <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-[var(--color-muted)]">
            <dt>Sin imp. nacionales</dt>
            <dd className="text-right text-[var(--color-ink)]">{pesos(p.precioSinImp)}</dd>
            {cambio && (
              <>
                <dt>Precio anterior</dt>
                <dd className="text-right text-[var(--color-ink)]">
                  {pesos(cambio.antes)}{' '}
                  <span className="text-[var(--color-muted)]">
                    (hasta el {new Date(cambio.fecha).toLocaleDateString('es-AR')})
                  </span>
                </dd>
              </>
            )}
            {unidad && (
              <>
                <dt>Precio por {unidad.unidad}</dt>
                <dd className="text-right text-[var(--color-ink)]">{pesos(unidad.valor)}</dd>
              </>
            )}
            {p.presentacionTexto && (
              <>
                <dt>Presentación</dt>
                <dd className="text-right text-[var(--color-ink)]">{p.presentacionTexto}</dd>
              </>
            )}
            {g && (
              <>
                <dt>Temperatura</dt>
                <dd className="text-right text-[var(--color-ink)]">
                  {g.nombre} ({numero(p.tempMin)}
                  {p.tempMax !== p.tempMin ? `–${numero(p.tempMax)}` : ''} °C)
                </dd>
              </>
            )}
            {p.sku && (
              <>
                <dt>Código web</dt>
                <dd className="text-right text-[var(--color-ink)]">{p.sku}</dd>
              </>
            )}
          </dl>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={copiar}
              className="rounded-lg bg-[var(--color-brand)] px-3 py-2 font-medium text-white transition-colors hover:bg-[var(--color-brand-dark)]"
            >
              {copiado ? '✓ Copiado' : '📋 Copiar para el cliente'}
            </button>
            {p.presentacion && (
              <button
                type="button"
                onClick={() => ir('calcular', { sub: p.presentacion.unidad === 'cc' ? 'pincel' : 'pasta', q: p.id })}
                className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 font-medium transition-colors hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"
              >
                🧮 ¿Cuánto necesita?
              </button>
            )}
            <a
              href={p.url}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 font-medium transition-colors hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"
            >
              Ver en la web ↗
            </a>
          </div>
        </div>
      )}
    </li>
  )
}
