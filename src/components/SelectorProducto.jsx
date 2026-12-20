import { useMemo, useState } from 'react'
import { useCatalogo, buscar } from '../data/useCatalogo'
import { pesos } from '../utils/texto'

// Elegir un producto del catálogo (opcional) para calcular frascos/bolsas y costo.
// `unidad`: 'cc' (líquidos) o 'g' (polvos y pastas).
export default function SelectorProducto({ unidad, valor, onChange, sugerencia = '' }) {
  const { productos } = useCatalogo()
  const [q, setQ] = useState(sugerencia)
  const [abierto, setAbierto] = useState(false)

  const candidatos = useMemo(
    () => productos.filter((p) => p.presentacion?.unidad === unidad && p.precio && p.disponible),
    [productos, unidad],
  )
  const elegido = candidatos.find((p) => p.id === valor) || productos.find((p) => p.id === valor)
  const resultados = useMemo(() => buscar(candidatos, q).slice(0, 8), [candidatos, q])

  if (elegido)
    return (
      <div className="flex items-center gap-3 rounded-lg border border-[var(--color-brand)] bg-[var(--color-brand-light)] p-2.5">
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">{elegido.nombre}</p>
          <p className="text-sm text-[var(--color-muted)]">
            {elegido.presentacionTexto || '—'} · {pesos(elegido.precio)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            onChange('')
            setAbierto(true)
          }}
          className="rounded-md px-2 py-1 text-sm text-[var(--color-brand-text)] transition-colors hover:bg-[var(--color-surface)]"
        >
          Cambiar
        </button>
      </div>
    )

  return (
    <div className="relative">
      <input
        type="search"
        value={q}
        onFocus={() => setAbierto(true)}
        onBlur={() => setTimeout(() => setAbierto(false), 150)}
        onChange={(e) => {
          setQ(e.target.value)
          setAbierto(true)
        }}
        placeholder={unidad === 'cc' ? 'Buscar esmalte en frasco… (opcional)' : 'Buscar producto en kg… (opcional)'}
        className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5 outline-none transition-colors placeholder:text-[var(--color-faint)] focus:border-[var(--color-brand)]"
      />
      {abierto && q && (
        <ul className="absolute inset-x-0 top-full z-10 mt-1 max-h-72 overflow-auto rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] shadow-lg">
          {resultados.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  onChange(p.id)
                  setAbierto(false)
                }}
                className="flex w-full items-baseline justify-between gap-2 px-3 py-2 text-left transition-colors hover:bg-[var(--color-surface-2)]"
              >
                <span className="min-w-0 truncate">{p.nombre}</span>
                <span className="shrink-0 text-sm text-[var(--color-muted)]">{pesos(p.precio)}</span>
              </button>
            </li>
          ))}
          {!resultados.length && <li className="px-3 py-2 text-sm text-[var(--color-muted)]">Sin resultados</li>}
        </ul>
      )}
    </div>
  )
}
