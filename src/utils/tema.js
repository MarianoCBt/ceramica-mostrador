import { useEffect, useState } from 'react'

// Modo claro / oscuro. La primera vez sigue al sistema; si la persona toca
// el botón, se recuerda en localStorage. index.html lo aplica antes de pintar.
const CLAVE = 'mostrador.tema'
const COLOR_BARRA = { claro: '#f6f1ea', oscuro: '#171310' }

function aplicar(tema) {
  const html = document.documentElement
  if (tema === 'oscuro') html.dataset.theme = 'dark'
  else delete html.dataset.theme
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', COLOR_BARRA[tema])
}

const delSistema = () => (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro')

function leerGuardado() {
  try {
    const t = localStorage.getItem(CLAVE)
    return t === 'claro' || t === 'oscuro' ? t : null
  } catch {
    return null
  }
}

export function useTema() {
  const [tema, setTema] = useState(() => leerGuardado() || delSistema())

  useEffect(() => aplicar(tema), [tema])

  // Si no eligió nada, acompañar los cambios del sistema
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const f = () => !leerGuardado() && setTema(delSistema())
    mq.addEventListener('change', f)
    return () => mq.removeEventListener('change', f)
  }, [])

  const alternar = () => {
    const nuevo = tema === 'oscuro' ? 'claro' : 'oscuro'
    try {
      localStorage.setItem(CLAVE, nuevo)
    } catch {
      /* sin almacenamiento: igual cambia en esta visita */
    }
    setTema(nuevo)
  }

  return [tema, alternar]
}
