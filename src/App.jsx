import { useEffect, useState } from 'react'
import Buscador from './views/Buscador'
import Aprender from './views/Aprender'
import Calculadora from './views/Calculadora'
import { useTema } from './utils/tema'

// Navegación por hash: #buscar?q=engobe  ·  #aprender/engobe  ·  #calcular/pincel
function leerHash() {
  const h = decodeURIComponent(window.location.hash.slice(1))
  const [ruta, query = ''] = h.split('?')
  const [vista = 'buscar', sub = ''] = ruta.split('/')
  const params = new URLSearchParams(query)
  return { vista: ['buscar', 'aprender', 'calcular'].includes(vista) ? vista : 'buscar', sub, q: params.get('q') || '' }
}

export function ir(vista, { sub = '', q = '' } = {}) {
  let h = '#' + vista + (sub ? '/' + sub : '')
  if (q) h += '?q=' + encodeURIComponent(q)
  window.location.hash = h
}

const SECCIONES = [
  { id: 'buscar', nombre: 'Buscar', icono: '🔎' },
  { id: 'aprender', nombre: 'Aprender', icono: '📖' },
  { id: 'calcular', nombre: 'Calcular', icono: '🧮' },
]

export default function App() {
  const [ruta, setRuta] = useState(leerHash)
  const [tema, alternarTema] = useTema()

  useEffect(() => {
    const f = () => {
      setRuta(leerHash())
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])

  return (
    <div className="min-h-screen pb-20 sm:pb-0">
      <header className="sticky top-0 z-20 border-b border-[var(--color-border)] bg-[var(--color-surface)]/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3">
          <span className="text-2xl" aria-hidden>
            🏺
          </span>
          <div className="mr-auto leading-tight">
            <p className="font-bold text-[var(--color-ink)]">Mostrador</p>
            <p className="text-xs text-[var(--color-muted)]">Ayuda para atender · insumos de cerámica</p>
          </div>
          <nav className="hidden gap-1 sm:flex">
            {SECCIONES.map((s) => (
              <a
                key={s.id}
                href={'#' + s.id}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  ruta.vista === s.id
                    ? 'bg-[var(--color-brand-light)] text-[var(--color-brand-text)]'
                    : 'text-[var(--color-muted)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-ink)]'
                }`}
              >
                {s.icono} {s.nombre}
              </a>
            ))}
          </nav>
          <button
            type="button"
            onClick={alternarTema}
            aria-label={tema === 'oscuro' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            title={tema === 'oscuro' ? 'Modo claro' : 'Modo oscuro'}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--color-border)] text-lg transition-colors hover:border-[var(--color-brand)] hover:bg-[var(--color-surface-2)]"
          >
            <span aria-hidden>{tema === 'oscuro' ? '☀️' : '🌙'}</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-4">
        {ruta.vista === 'buscar' && <Buscador consultaInicial={ruta.q} />}
        {ruta.vista === 'aprender' && <Aprender tema={ruta.sub} />}
        {ruta.vista === 'calcular' && <Calculadora herramienta={ruta.sub} />}
      </main>

      {/* Barra inferior en el celular */}
      <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-3 border-t border-[var(--color-border)] bg-[var(--color-surface)] sm:hidden">
        {SECCIONES.map((s) => (
          <a
            key={s.id}
            href={'#' + s.id}
            className={`flex flex-col items-center gap-0.5 py-2 text-xs font-medium transition-colors ${
              ruta.vista === s.id ? 'text-[var(--color-brand)]' : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
            }`}
          >
            <span className="text-xl" aria-hidden>
              {s.icono}
            </span>
            {s.nombre}
          </a>
        ))}
      </nav>
    </div>
  )
}
