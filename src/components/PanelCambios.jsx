import { useEffect, useRef, useState } from 'react'
import { recargarCatalogo, useCambios } from '../data/useCatalogo'
import { pesos } from '../utils/texto'
import { ir } from '../App'

// El botón "Buscar cambios" usa el API del dev server (solo `npm run dev`).
const PUEDE_REVISAR = import.meta.env.DEV
const API = '/api/catalogo'

const porcentaje = (antes, despues) => (antes ? ((despues - antes) / antes) * 100 : 0)

export function Variacion({ antes, despues, chico }) {
  const pct = porcentaje(antes, despues)
  const sube = pct > 0
  return (
    <span
      className={`whitespace-nowrap rounded px-1.5 py-0.5 font-medium ${chico ? 'text-[11px]' : 'text-xs'} ${
        sube ? 'bg-[var(--color-sube-light)] text-[var(--color-sube)]' : 'bg-[var(--color-ok-light)] text-[var(--color-ok)]'
      }`}
    >
      {sube ? '▲' : '▼'} {Math.abs(pct).toLocaleString('es-AR', { maximumFractionDigits: 1 })}%
    </span>
  )
}

function Fila({ c, onIr }) {
  return (
    <li>
      <button
        type="button"
        onClick={() => onIr(c.nombre)}
        className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left transition-colors hover:bg-[var(--color-surface-2)]"
      >
        <span className="min-w-0 flex-1 truncate text-sm">{c.nombre}</span>
        {c.tipo === 'nuevo' && (
          <>
            {c.despues != null && <span className="text-sm font-semibold">{pesos(c.despues)}</span>}
            <span className="text-xs font-medium text-[var(--color-ok)]">Nuevo</span>
          </>
        )}
        {c.tipo === 'eliminado' && <span className="text-xs font-medium text-[var(--color-aviso)]">Ya no está</span>}
        {c.antes != null && c.despues != null && (
          <>
            <span className="hidden text-xs text-[var(--color-faint)] line-through sm:inline">{pesos(c.antes)}</span>
            <span className="text-sm font-semibold">{pesos(c.despues)}</span>
            <Variacion antes={c.antes} despues={c.despues} />
          </>
        )}
      </button>
    </li>
  )
}

function agruparPorFecha(cambios) {
  const grupos = new Map()
  for (const c of cambios) {
    const k = c.fecha
    if (!grupos.has(k)) grupos.set(k, [])
    grupos.get(k).push(c)
  }
  return [...grupos]
}

export default function PanelCambios({ onCerrar }) {
  const { cambios } = useCambios()
  const [estado, setEstado] = useState(null)
  const [error, setError] = useState(null)
  const sondeo = useRef(null)

  const consultar = async () => {
    try {
      const r = await fetch(`${API}/estado`)
      const e = await r.json()
      setEstado(e)
      if (!e.trabajando) {
        const estabaEsperando = !!sondeo.current
        clearInterval(sondeo.current)
        sondeo.current = null
        if (estabaEsperando && e.resultado?.tipo === 'aplicado') recargarCatalogo()
      }
    } catch {
      setError('No se pudo hablar con el servidor local.')
      clearInterval(sondeo.current)
      sondeo.current = null
    }
  }

  const empezar = async (accion) => {
    setError(null)
    try {
      const r = await fetch(`${API}/${accion}`, { method: 'POST' })
      if (!r.ok && r.status !== 409) throw new Error()
    } catch {
      setError('No se pudo hablar con el servidor local. ¿Está corriendo `npm run dev`?')
      return
    }
    consultar()
    if (!sondeo.current) sondeo.current = setInterval(consultar, 1000)
  }

  // Al abrir: retomar una tarea en curso o mostrar el último resultado
  useEffect(() => {
    if (!PUEDE_REVISAR) return
    consultar().then(() => {})
    return () => clearInterval(sondeo.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => {
    if (estado?.trabajando && !sondeo.current) sondeo.current = setInterval(consultar, 1000)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estado?.trabajando])

  useEffect(() => {
    const f = (e) => e.key === 'Escape' && onCerrar()
    window.addEventListener('keydown', f)
    return () => window.removeEventListener('keydown', f)
  }, [onCerrar])

  const irA = (nombre) => {
    onCerrar()
    ir('buscar', { q: nombre })
  }

  const res = estado?.resultado
  const revision = res?.tipo === 'revision' ? res : null
  const hayCambios = revision && (revision.precios.length || revision.nuevos.length || revision.eliminados.length || revision.modificados)

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/40 sm:items-center" onClick={onCerrar}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Cambios del catálogo"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-t-2xl bg-[var(--color-surface)] shadow-xl sm:rounded-2xl"
      >
        <div className="flex items-center gap-3 border-b border-[var(--color-border)] px-4 py-3">
          <h2 className="mr-auto text-lg font-bold">Cambios del catálogo</h2>
          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar"
            className="rounded-lg px-2 py-1 text-xl text-[var(--color-muted)] transition-colors hover:bg-[var(--color-surface-2)] hover:text-[var(--color-ink)]"
          >
            ×
          </button>
        </div>

        <div className="overflow-y-auto px-4 py-4">
          {/* --- Buscar cambios en la web --- */}
          <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4">
            {!PUEDE_REVISAR ? (
              <p className="text-sm text-[var(--color-muted)]">
                Para buscar cambios en la web, abrí la app en la PC con <code>npm run dev</code> (o corré{' '}
                <code>npm run catalogo -- --precios</code>).
              </p>
            ) : estado?.trabajando ? (
              <Progreso estado={estado} />
            ) : (
              <>
                {!revision && res?.tipo !== 'aplicado' && (
                  <p className="mb-3 text-sm text-[var(--color-muted)]">
                    Compara el catálogo guardado con la web: precios, productos nuevos y los que ya no están. Tarda unos
                    minutos.
                  </p>
                )}
                {res?.tipo === 'aplicado' && (
                  <p className="mb-3 rounded-lg bg-[var(--color-ok-light)] px-3 py-2 text-sm font-medium text-[var(--color-ok)]">
                    ✓ Catálogo actualizado: {res.productos.toLocaleString('es-AR')} productos, {res.cambios} cambios
                    registrados.
                  </p>
                )}
                {revision && <Resumen r={revision} onIr={irA} />}
                <div className="flex flex-wrap gap-2">
                  {hayCambios ? (
                    <button
                      type="button"
                      onClick={() => empezar('aplicar')}
                      className="rounded-lg bg-[var(--color-brand)] px-4 py-2.5 font-medium text-white transition-colors hover:bg-[var(--color-brand-dark)]"
                    >
                      ✓ Aplicar cambios
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => empezar('revisar')}
                    className={
                      hayCambios
                        ? 'rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5 font-medium transition-colors hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]'
                        : 'rounded-lg bg-[var(--color-brand)] px-4 py-2.5 font-medium text-white transition-colors hover:bg-[var(--color-brand-dark)]'
                    }
                  >
                    🔄 {revision ? 'Volver a buscar' : 'Buscar cambios en la web'}
                  </button>
                </div>
              </>
            )}
            {(error || estado?.error) && (
              <p className="mt-3 text-sm font-medium text-[var(--color-aviso)]">⚠️ {error || estado.error}</p>
            )}
          </section>

          {/* --- Historial --- */}
          <section className="mt-5">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-[var(--color-muted)]">
              Últimos cambios registrados
            </h3>
            {!cambios.length ? (
              <p className="mt-2 text-sm text-[var(--color-muted)]">
                Todavía no hay cambios: aparecen después de la próxima actualización.
              </p>
            ) : (
              agruparPorFecha(cambios).map(([fecha, lista]) => (
                <div key={fecha} className="mt-3">
                  <p className="text-sm font-medium">
                    {new Date(fecha).toLocaleString('es-AR', { dateStyle: 'medium', timeStyle: 'short' })} ·{' '}
                    <span className="text-[var(--color-muted)]">{lista.length} cambios</span>
                  </p>
                  <ul className="mt-1 divide-y divide-[var(--color-border)]">
                    {lista.slice(0, 100).map((c) => (
                      <Fila key={c.tipo + c.id} c={c} onIr={irA} />
                    ))}
                  </ul>
                  {lista.length > 100 && (
                    <p className="px-2 text-xs text-[var(--color-muted)]">…y {lista.length - 100} más</p>
                  )}
                </div>
              ))
            )}
          </section>
        </div>
      </div>
    </div>
  )
}

function Progreso({ estado }) {
  const pct = estado.total ? Math.round((estado.hecho / estado.total) * 100) : null
  return (
    <div>
      <p className="text-sm font-medium">{estado.fase || 'Trabajando…'}</p>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--color-surface-2)]">
        <div
          className="h-full w-full origin-left rounded-full bg-[var(--color-brand)] transition-transform duration-500"
          style={{ transform: `scaleX(${pct == null ? 0.05 : pct / 100})` }}
        />
      </div>
      <p className="mt-1 text-xs text-[var(--color-muted)]">
        {pct == null ? 'Empezando…' : `${estado.hecho} de ${estado.total} (${pct}%)`} · podés cerrar este panel, sigue
        trabajando.
      </p>
    </div>
  )
}

function Resumen({ r, onIr }) {
  const suben = r.precios.filter((c) => c.despues > c.antes).length
  const bajan = r.precios.length - suben
  const promedio = r.precios.length
    ? r.precios.reduce((s, c) => s + porcentaje(c.antes, c.despues), 0) / r.precios.length
    : 0
  const nada = !r.precios.length && !r.nuevos.length && !r.eliminados.length && !r.modificados

  return (
    <div className="mb-3">
      <p className="text-xs text-[var(--color-muted)]">
        Revisado {new Date(r.revisado).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' })} ·{' '}
        {r.enWeb.toLocaleString('es-AR')} productos en la web
      </p>
      {nada ? (
        <p className="mt-2 font-medium text-[var(--color-ok)]">✓ No hay cambios: el catálogo está al día.</p>
      ) : (
        <>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Dato n={r.precios.length} t="precios cambiaron" />
            <Dato n={r.nuevos.length} t="productos nuevos" />
            <Dato n={r.eliminados.length} t="ya no están" />
            <Dato n={r.modificados} t="con datos editados" />
          </div>
          {r.precios.length > 0 && (
            <p className="mt-2 text-sm text-[var(--color-muted)]">
              {suben} suben, {bajan} bajan · promedio{' '}
              <strong className="text-[var(--color-ink)]">
                {promedio > 0 ? '+' : ''}
                {promedio.toLocaleString('es-AR', { maximumFractionDigits: 1 })}%
              </strong>
            </p>
          )}
          <ul className="mt-2 max-h-64 divide-y divide-[var(--color-border)] overflow-y-auto rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)]">
            {r.precios.slice(0, 200).map((c) => (
              <Fila key={'p' + c.id} c={c} onIr={onIr} />
            ))}
            {r.nuevos.slice(0, 100).map((c) => (
              <Fila key={'n' + c.id} c={{ ...c, tipo: 'nuevo' }} onIr={onIr} />
            ))}
            {r.eliminados.slice(0, 100).map((c) => (
              <Fila key={'e' + c.id} c={{ ...c, tipo: 'eliminado' }} onIr={onIr} />
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

function Dato({ n, t }) {
  return (
    <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2">
      <p className="text-xl font-bold">{n.toLocaleString('es-AR')}</p>
      <p className="text-xs text-[var(--color-muted)]">{t}</p>
    </div>
  )
}
