import { useMemo, useState } from 'react'
import { GRUPOS, TEMAS } from '../data/temas'
import { normalizar } from '../utils/texto'
import { ir } from '../App'

// **negrita** simple dentro de los textos
function Texto({ children }) {
  const partes = String(children).split(/(\*\*[^*]+\*\*)/g)
  return partes.map((p, i) =>
    p.startsWith('**') ? (
      <strong key={i} className="font-semibold text-[var(--color-ink)]">
        {p.slice(2, -2)}
      </strong>
    ) : (
      p
    ),
  )
}

export default function Aprender({ tema }) {
  const [filtro, setFiltro] = useState('')
  const actual = TEMAS.find((t) => t.id === tema)

  const visibles = useMemo(() => {
    const q = normalizar(filtro)
    if (!q) return TEMAS
    return TEMAS.filter((t) =>
      normalizar([t.titulo, t.resumen, ...(t.puntos || []), ...(t.preguntar || [])].join(' ')).includes(q),
    )
  }, [filtro])

  if (actual) return <Detalle t={actual} />

  return (
    <div>
      <h1 className="text-2xl font-bold">Aprender</h1>
      <p className="mt-1 text-[var(--color-muted)]">
        Explicaciones cortas para responder en el mostrador. Empezá por{' '}
        <a
          href="#aprender/checklist"
          className="font-medium text-[var(--color-brand)] transition-colors hover:text-[var(--color-brand-text)] hover:underline"
        >
          las 5 preguntas
        </a>
        .
      </p>

      <input
        type="search"
        value={filtro}
        onChange={(e) => setFiltro(e.target.value)}
        placeholder="Buscar un tema (ej: engobe, termocupla, vajilla)…"
        className="mt-4 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 outline-none transition-colors placeholder:text-[var(--color-faint)] focus:border-[var(--color-brand)]"
      />

      {GRUPOS.map((g) => {
        const temas = visibles.filter((t) => t.grupo === g.id)
        if (!temas.length) return null
        return (
          <section key={g.id} className="mt-6">
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-[var(--color-muted)]">{g.nombre}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {temas.map((t) => (
                <a
                  key={t.id}
                  href={'#aprender/' + t.id}
                  className="group flex gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm transition-colors hover:border-[var(--color-brand)]"
                >
                  <span className="text-2xl" aria-hidden>
                    {t.emoji}
                  </span>
                  <span>
                    <span className="block font-semibold transition-colors group-hover:text-[var(--color-brand-text)]">
                      {t.titulo}
                    </span>
                    <span className="mt-0.5 block text-sm text-[var(--color-muted)]">{t.resumen}</span>
                  </span>
                </a>
              ))}
            </div>
          </section>
        )
      })}
      {!visibles.length && <p className="mt-6 text-center text-[var(--color-muted)]">No hay temas con esa palabra.</p>}
    </div>
  )
}

function Detalle({ t }) {
  const idx = TEMAS.indexOf(t)
  const sig = TEMAS[idx + 1]
  return (
    <article>
      <a
        href="#aprender"
        className="text-sm text-[var(--color-brand)] transition-colors hover:text-[var(--color-brand-text)] hover:underline"
      >
        ← Todos los temas
      </a>
      <h1 className="mt-2 text-2xl font-bold">
        <span aria-hidden>{t.emoji}</span> {t.titulo}
      </h1>
      <p className="mt-2 text-lg text-[var(--color-muted)]">{t.resumen}</p>

      {t.puntos && (
        <ul className="mt-4 space-y-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-sm">
          {t.puntos.map((p, i) => (
            <li key={i} className="flex gap-2 text-[var(--color-ink)]/90">
              <span className="text-[var(--color-brand)]" aria-hidden>
                •
              </span>
              <span>
                <Texto>{p}</Texto>
              </span>
            </li>
          ))}
        </ul>
      )}

      {t.preguntar && (
        <div className="mt-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-brand-light)] p-4">
          <h2 className="font-semibold text-[var(--color-brand-text)]">💬 Preguntale al cliente</h2>
          <ul className="mt-2 space-y-1">
            {t.preguntar.map((p, i) => (
              <li key={i}>
                <Texto>{p}</Texto>
              </li>
            ))}
          </ul>
        </div>
      )}

      {t.ojo && (
        <div className="mt-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-aviso-light)] p-4">
          <h2 className="font-semibold text-[var(--color-aviso)]">⚠️ Ojo con</h2>
          <ul className="mt-2 space-y-1">
            {t.ojo.map((p, i) => (
              <li key={i}>
                <Texto>{p}</Texto>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-2">
        {t.buscar !== undefined && (
          <button
            type="button"
            onClick={() => ir('buscar', { q: t.buscar })}
            className="rounded-lg bg-[var(--color-brand)] px-4 py-2.5 font-medium text-white transition-colors hover:bg-[var(--color-brand-dark)]"
          >
            🔎 Ver productos
          </button>
        )}
        {t.ficha && (
          <a
            href={t.ficha}
            target="_blank"
            rel="noreferrer"
            className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5 font-medium transition-colors hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"
          >
            📄 Ficha técnica oficial ↗
          </a>
        )}
      </div>

      {sig && (
        <a
          href={'#aprender/' + sig.id}
          className="mt-8 block rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-right transition-colors hover:border-[var(--color-brand)]"
        >
          <span className="text-xs text-[var(--color-muted)]">Siguiente tema →</span>
          <span className="block font-semibold">
            {sig.emoji} {sig.titulo}
          </span>
        </a>
      )}
    </article>
  )
}
