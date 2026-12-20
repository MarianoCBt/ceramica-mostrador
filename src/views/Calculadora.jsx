import { useEffect, useState } from 'react'
import SelectorProducto from '../components/SelectorProducto'
import { useCatalogo } from '../data/useCatalogo'
import { numero, pesos } from '../utils/texto'

const HERRAMIENTAS = [
  { id: 'pincel', emoji: '🖌️', nombre: 'Esmalte para piezas', detalle: '¿Cuántos frascos para X piezas?' },
  { id: 'polvo', emoji: '🥣', nombre: 'Preparar esmalte en polvo', detalle: 'Cuánta agua y cuánto polvo' },
  { id: 'pasta', emoji: '🧱', nombre: 'Pasta para piezas', detalle: '¿Cuántos kilos de pasta?' },
  { id: 'contraccion', emoji: '📏', nombre: 'Contracción', detalle: '¿Cuánto se achica la pieza?' },
]

// ---------- componentes chicos ----------
function Campo({ label, ayuda, children }) {
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      {ayuda && <span className="block text-xs text-[var(--color-muted)]">{ayuda}</span>}
      <div className="mt-1">{children}</div>
    </label>
  )
}

function Numero({ value, onChange, sufijo, min = 0, step = 'any' }) {
  return (
    <div className="flex items-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] transition-colors focus-within:border-[var(--color-brand)]">
      <input
        type="number"
        inputMode="decimal"
        min={min}
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))}
        className="w-full min-w-0 bg-transparent px-3 py-2.5 outline-none"
      />
      {sufijo && <span className="pr-3 text-sm text-[var(--color-muted)]">{sufijo}</span>}
    </div>
  )
}

function Opciones({ opciones, valor, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {opciones.map(([k, v]) => (
        <button
          key={k}
          type="button"
          onClick={() => onChange(k)}
          aria-pressed={valor === k}
          className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
            valor === k
              ? 'border-[var(--color-brand)] bg-[var(--color-brand)] text-white hover:bg-[var(--color-brand-dark)]'
              : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-brand)]'
          }`}
        >
          {v}
        </button>
      ))}
    </div>
  )
}

function Resultado({ children }) {
  return (
    <div className="rounded-xl border border-[var(--color-brand)] bg-[var(--color-brand-light)] p-4">{children}</div>
  )
}

function Grande({ children, chico }) {
  return (
    <p>
      <span className="text-3xl font-bold text-[var(--color-brand-dark)]">{children}</span>
      {chico && <span className="ml-1.5 text-[var(--color-muted)]">{chico}</span>}
    </p>
  )
}

function Nota({ children }) {
  return <p className="text-xs text-[var(--color-muted)]">{children}</p>
}

const n = (v) => (typeof v === 'number' && !isNaN(v) ? v : 0)

// Unidades del producto elegido + costo
function Envases({ necesario, producto, nombreEnvase }) {
  if (!producto?.presentacion) return null
  const tam = producto.presentacion.cantidad
  const cant = Math.max(1, Math.ceil(necesario / tam))
  return (
    <div className="mt-3 border-t border-[var(--color-border)] pt-3">
      <p className="text-sm text-[var(--color-muted)]">Con {producto.nombre}</p>
      <Grande chico={`${nombreEnvase}${cant === 1 ? '' : 's'} de ${producto.presentacionTexto}`}>{cant}</Grande>
      <p className="mt-1">
        Total aprox.: <strong>{pesos(cant * producto.precio)}</strong>
      </p>
    </div>
  )
}

// ---------- vista ----------
export default function Calculadora({ herramienta }) {
  const actual = HERRAMIENTAS.find((h) => h.id === herramienta)
  const productoInicial = new URLSearchParams(window.location.hash.split('?')[1] || '').get('q') || ''

  return (
    <div>
      <h1 className="text-2xl font-bold">Calcular</h1>
      <p className="mt-1 text-[var(--color-muted)]">
        Cuentas rápidas para responder "¿cuánto necesito?". Son <strong>aproximadas</strong>: sumá un poco de margen.
      </p>
      <div className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-4">
        {HERRAMIENTAS.map((h) => (
          <a
            key={h.id}
            href={'#calcular/' + h.id}
            className={`rounded-xl border p-3 transition-colors ${
              actual?.id === h.id
                ? 'border-[var(--color-brand)] bg-[var(--color-brand-light)]'
                : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-brand)]'
            }`}
          >
            <span className="text-xl" aria-hidden>
              {h.emoji}
            </span>
            <span className="block text-sm font-semibold leading-tight">{h.nombre}</span>
            <span className="block text-xs text-[var(--color-muted)]">{h.detalle}</span>
          </a>
        ))}
      </div>

      <div className="mt-5">
        {!actual && <p className="text-center text-[var(--color-muted)]">Elegí una calculadora.</p>}
        {actual?.id === 'pincel' && <EsmaltePincel productoInicial={productoInicial} />}
        {actual?.id === 'polvo' && <EsmaltePolvo productoInicial={productoInicial} />}
        {actual?.id === 'pasta' && <Pasta productoInicial={productoInicial} />}
        {actual?.id === 'contraccion' && <Contraccion />}
      </div>
    </div>
  )
}

function useProducto(inicial) {
  const { productos } = useCatalogo()
  const [id, setId] = useState(inicial)
  useEffect(() => setId(inicial), [inicial])
  return [id, setId, productos.find((p) => p.id === id)]
}

// ---------- 1. Esmalte a pincel ----------
const PIEZAS = {
  taza: { nombre: 'Taza', d: 8, h: 9, forma: 'vaso' },
  bowl: { nombre: 'Bowl', d: 15, h: 7, forma: 'vaso' },
  maceta: { nombre: 'Maceta', d: 14, h: 13, forma: 'vaso' },
  plato: { nombre: 'Plato', d: 24, h: 0, forma: 'plano' },
  otra: { nombre: 'Otra (cm²)', forma: 'libre' },
}

function EsmaltePincel({ productoInicial }) {
  const [tipo, setTipo] = useState('taza')
  const [d, setD] = useState(PIEZAS.taza.d)
  const [h, setH] = useState(PIEZAS.taza.h)
  const [area, setArea] = useState(300)
  const [lados, setLados] = useState('ambos')
  const [piezas, setPiezas] = useState(4)
  const [manos, setManos] = useState(3)
  const [consumo, setConsumo] = useState(0.03)
  const [id, setId, producto] = useProducto(productoInicial)

  const elegirTipo = (t) => {
    setTipo(t)
    setLados('ambos')
    if (PIEZAS[t].d) {
      setD(PIEZAS[t].d)
      setH(PIEZAS[t].h)
    }
  }

  const forma = PIEZAS[tipo].forma
  const r = n(d) / 2
  let superficie
  if (forma === 'libre') superficie = n(area)
  else if (forma === 'plano') superficie = Math.PI * r * r * (lados === 'ambos' ? 2 : 1)
  else {
    const costado = Math.PI * n(d) * n(h)
    const fondo = Math.PI * r * r
    const interior = costado + fondo
    const exterior = costado
    superficie = lados === 'ambos' ? interior + exterior : lados === 'interior' ? interior : exterior
  }
  const cc = superficie * n(piezas) * n(manos) * n(consumo) * 1.1

  return (
    <div className="grid gap-5 md:grid-cols-2">
      <div className="space-y-4">
        <Campo label="Tipo de pieza">
          <Opciones opciones={Object.entries(PIEZAS).map(([k, v]) => [k, v.nombre])} valor={tipo} onChange={elegirTipo} />
        </Campo>
        {forma === 'libre' ? (
          <Campo label="Superficie a esmaltar por pieza" ayuda="Largo × ancho de cada cara, sumadas.">
            <Numero value={area} onChange={setArea} sufijo="cm²" />
          </Campo>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <Campo label="Diámetro">
              <Numero value={d} onChange={setD} sufijo="cm" />
            </Campo>
            {forma === 'vaso' && (
              <Campo label="Alto">
                <Numero value={h} onChange={setH} sufijo="cm" />
              </Campo>
            )}
          </div>
        )}
        {forma !== 'libre' && (
          <Campo label="¿Qué se esmalta?">
            <Opciones
              opciones={
                forma === 'plano'
                  ? [
                      ['ambos', 'Las dos caras'],
                      ['uno', 'Solo arriba'],
                    ]
                  : [
                      ['ambos', 'Adentro y afuera'],
                      ['interior', 'Solo adentro'],
                      ['exterior', 'Solo afuera'],
                    ]
              }
              valor={lados}
              onChange={setLados}
            />
          </Campo>
        )}
        <div className="grid grid-cols-2 gap-3">
          <Campo label="Cantidad de piezas">
            <Numero value={piezas} onChange={setPiezas} min={1} step={1} />
          </Campo>
          <Campo label="Manos (lo usual: 2 o 3)">
            <Numero value={manos} onChange={setManos} min={1} step={1} />
          </Campo>
        </div>
        <details className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-sm">
          <summary className="cursor-pointer font-medium transition-colors hover:text-[var(--color-brand)]">
            Ajuste avanzado
          </summary>
          <div className="mt-3">
            <Campo
              label="Consumo por mano"
              ayuda="Referencia: 0,03 cc por cm² (capa fina a pincel). Si con la experiencia del local rinde más o menos, ajustalo acá."
            >
              <Numero value={consumo} onChange={setConsumo} sufijo="cc/cm²" />
            </Campo>
          </div>
        </details>
        <Campo label="Producto (opcional)" ayuda="Para saber cuántos frascos y cuánto sale.">
          <SelectorProducto unidad="cc" valor={id} onChange={setId} />
        </Campo>
      </div>

      <div className="space-y-3">
        <Resultado>
          <p className="text-sm text-[var(--color-muted)]">Esmalte necesario (con 10% de margen)</p>
          <Grande chico="cc">{numero(Math.ceil(cc))}</Grande>
          <Nota>
            Superficie por pieza ≈ {numero(Math.round(superficie))} cm² · {n(piezas)} pieza(s) · {n(manos)} mano(s)
          </Nota>
          <Envases necesario={cc} producto={producto} nombreEnvase="frasco" />
        </Resultado>
        <Nota>
          Es una estimación: depende de lo cargado del pincel, la porosidad del bizcocho y las manos. Para muchas piezas, el
          esmalte en polvo por inmersión suele rendir más.
        </Nota>
      </div>
    </div>
  )
}

// ---------- 2. Esmalte en polvo ----------
const DENSIDAD_POLVO = 2.6 // g/cc del polvo seco (aprox., materiales cerámicos)
const USOS = {
  inmersion: { nombre: 'Inmersión', densidad: 1.45 },
  soplete: { nombre: 'Soplete', densidad: 1.4 },
  pincel: { nombre: 'Pincel', densidad: 1.6 },
}

function EsmaltePolvo({ productoInicial }) {
  const [modo, setModo] = useState('litros')
  const [litros, setLitros] = useState(2)
  const [kilos, setKilos] = useState(1)
  const [uso, setUso] = useState('inmersion')
  const [densidad, setDensidad] = useState(USOS.inmersion.densidad)
  const [id, setId, producto] = useProducto(productoInicial)

  const dens = n(densidad)
  let polvoG, aguaCc, totalCc
  if (modo === 'litros') {
    totalCc = n(litros) * 1000
    polvoG = dens > 1 ? (totalCc * (dens - 1)) / (1 - 1 / DENSIDAD_POLVO) : 0
    aguaCc = totalCc - polvoG / DENSIDAD_POLVO
  } else {
    polvoG = n(kilos) * 1000
    aguaCc = dens > 1 ? (polvoG - (dens * polvoG) / DENSIDAD_POLVO) / (dens - 1) : 0
    totalCc = aguaCc + polvoG / DENSIDAD_POLVO
  }
  const valido = dens > 1 && dens < DENSIDAD_POLVO && aguaCc > 0

  return (
    <div className="grid gap-5 md:grid-cols-2">
      <div className="space-y-4">
        <Campo label="¿Qué sabés?">
          <Opciones
            opciones={[
              ['litros', 'Cuántos litros quiero'],
              ['kilos', 'Cuántos kg de polvo tengo'],
            ]}
            valor={modo}
            onChange={setModo}
          />
        </Campo>
        {modo === 'litros' ? (
          <Campo label="Litros de esmalte preparado" ayuda="Para inmersión: que alcance para tapar la pieza más grande en el balde.">
            <Numero value={litros} onChange={setLitros} sufijo="litros" />
          </Campo>
        ) : (
          <Campo label="Polvo">
            <Numero value={kilos} onChange={setKilos} sufijo="kg" />
          </Campo>
        )}
        <Campo label="¿Cómo lo va a aplicar?">
          <Opciones
            opciones={Object.entries(USOS).map(([k, v]) => [k, v.nombre])}
            valor={uso}
            onChange={(u) => {
              setUso(u)
              setDensidad(USOS[u].densidad)
            }}
          />
        </Campo>
        <Campo
          label="Densidad buscada"
          ayuda="Valores de referencia. Si la ficha técnica del esmalte indica otra densidad, usá esa."
        >
          <Numero value={densidad} onChange={setDensidad} sufijo="g/cc" />
        </Campo>
        {modo === 'litros' && (
          <Campo label="Producto (opcional)" ayuda="Esmalte en polvo, para saber cuántas bolsas.">
            <SelectorProducto unidad="g" valor={id} onChange={setId} sugerencia="esmalte" />
          </Campo>
        )}
      </div>

      <div className="space-y-3">
        <Resultado>
          {valido ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-sm text-[var(--color-muted)]">Polvo</p>
                  <Grande chico="kg">{numero(polvoG / 1000)}</Grande>
                </div>
                <div>
                  <p className="text-sm text-[var(--color-muted)]">Agua</p>
                  <Grande chico="litros">{numero(aguaCc / 1000)}</Grande>
                </div>
              </div>
              <Nota>Rinde ≈ {numero(totalCc / 1000)} litros de esmalte.</Nota>
              {modo === 'litros' && <Envases necesario={polvoG} producto={producto} nombreEnvase="bolsa" />}
            </>
          ) : (
            <p>Revisá la densidad (tiene que estar entre 1,1 y 2).</p>
          )}
        </Resultado>
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-sm">
          <p className="font-semibold">💡 Cómo medir la densidad</p>
          <p className="mt-1 text-[var(--color-muted)]">
            Pesá un recipiente vacío, llenalo con 100 cc de esmalte bien mezclado y volvé a pesar. Si los 100 cc pesan 145 g,
            la densidad es 1,45. ¿Muy espeso? Agregá agua de a poco. ¿Muy líquido? Dejá decantar y sacá agua de arriba.
          </p>
          <p className="mt-2 text-[var(--color-muted)]">
            Conviene agregar el agua de a poco: es más fácil aguar que espesar.
          </p>
        </div>
      </div>
    </div>
  )
}

// ---------- 3. Pasta ----------
const PESOS_PIEZA = {
  taza: { nombre: 'Taza', g: 400 },
  plato: { nombre: 'Plato', g: 800 },
  bowl: { nombre: 'Bowl', g: 600 },
  maceta: { nombre: 'Maceta chica', g: 900 },
  otra: { nombre: 'Otra', g: 500 },
}

function Pasta({ productoInicial }) {
  const [tipo, setTipo] = useState('taza')
  const [peso, setPeso] = useState(PESOS_PIEZA.taza.g)
  const [piezas, setPiezas] = useState(6)
  const [tecnica, setTecnica] = useState('torno')
  const [id, setId, producto] = useProducto(productoInicial)

  const desperdicio = tecnica === 'torno' ? 0.25 : 0.1
  const totalG = n(peso) * n(piezas) * (1 + desperdicio)

  return (
    <div className="grid gap-5 md:grid-cols-2">
      <div className="space-y-4">
        <Campo label="Tipo de pieza" ayuda="Pesos de pasta húmeda de referencia; cambialos si el cliente sabe el suyo.">
          <Opciones
            opciones={Object.entries(PESOS_PIEZA).map(([k, v]) => [k, v.nombre])}
            valor={tipo}
            onChange={(t) => {
              setTipo(t)
              setPeso(PESOS_PIEZA[t].g)
            }}
          />
        </Campo>
        <div className="grid grid-cols-2 gap-3">
          <Campo label="Pasta por pieza">
            <Numero value={peso} onChange={setPeso} sufijo="g" />
          </Campo>
          <Campo label="Cantidad de piezas">
            <Numero value={piezas} onChange={setPiezas} min={1} step={1} />
          </Campo>
        </div>
        <Campo label="Técnica" ayuda="En torno se pierde más pasta (recortes y torneado).">
          <Opciones
            opciones={[
              ['torno', 'Torno (+25%)'],
              ['mano', 'A mano / placas (+10%)'],
            ]}
            valor={tecnica}
            onChange={setTecnica}
          />
        </Campo>
        <Campo label="Producto (opcional)" ayuda="Para saber cuántos panes o bolsas.">
          <SelectorProducto unidad="g" valor={id} onChange={setId} sugerencia="pasta" />
        </Campo>
      </div>
      <div className="space-y-3">
        <Resultado>
          <p className="text-sm text-[var(--color-muted)]">Pasta necesaria (con margen)</p>
          <Grande chico="kg">{numero(totalG / 1000)}</Grande>
          <Envases necesario={totalG} producto={producto} nombreEnvase="unidad" />
        </Resultado>
        <Nota>Los recortes limpios se pueden recuperar (reciclar) mojándolos y amasándolos de nuevo.</Nota>
      </div>
    </div>
  )
}

// ---------- 4. Contracción ----------
function Contraccion() {
  const [modo, setModo] = useState('final')
  const [medida, setMedida] = useState(20)
  const [pct, setPct] = useState(12)

  const f = 1 - n(pct) / 100
  const resultado = modo === 'final' ? n(medida) * f : f > 0 ? n(medida) / f : 0

  return (
    <div className="grid gap-5 md:grid-cols-2">
      <div className="space-y-4">
        <Campo label="¿Qué querés saber?">
          <Opciones
            opciones={[
              ['final', 'Cuánto va a medir al final'],
              ['modelar', 'De qué tamaño modelarla'],
            ]}
            valor={modo}
            onChange={setModo}
          />
        </Campo>
        <Campo label={modo === 'final' ? 'Medida de la pieza húmeda' : 'Medida final que quiere'}>
          <Numero value={medida} onChange={setMedida} sufijo="cm" />
        </Campo>
        <Campo
          label="Contracción total de la pasta"
          ayuda="Secado + quema. Suele estar entre 8% y 14%; el dato exacto está en la ficha técnica de la pasta."
        >
          <Numero value={pct} onChange={setPct} sufijo="%" />
        </Campo>
        <a
          href="https://www.crecerpoles.com.ar/ar/fichas-tecnicas/pastas"
          target="_blank"
          rel="noreferrer"
          className="inline-block text-sm text-[var(--color-brand)] transition-colors hover:text-[var(--color-brand-dark)] hover:underline"
        >
          📄 Fichas técnicas de pastas ↗
        </a>
      </div>
      <div>
        <Resultado>
          <p className="text-sm text-[var(--color-muted)]">
            {modo === 'final' ? 'Medida después de horneada' : 'Hay que modelarla de'}
          </p>
          <Grande chico="cm">{numero(resultado)}</Grande>
          <Nota>
            {modo === 'final'
              ? `Se achica ≈ ${numero(n(medida) - resultado)} cm.`
              : `Unos ${numero(resultado - n(medida))} cm más grande que el tamaño final.`}
          </Nota>
        </Resultado>
      </div>
    </div>
  )
}
