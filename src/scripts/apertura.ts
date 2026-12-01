/**
 * Opening status of the salon, always in Madrid time.
 *
 * A visitor in another time zone must never see a false status: showing nothing
 * is better than showing the wrong thing.
 */
export type Tramo = { dia: string; abre: string | null; cierra: string | null }
export type Estado = { abierto: boolean; texto: string; detalle: string }

// Asked in English on purpose: Spanish weekday abbreviations vary between
// browsers ("mié", "mié.", "MI"); the English ones do not.
const DIAS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const enMinutos = (hora: string) => {
  const [h, m] = hora.split(':').map(Number)
  return h * 60 + m
}

/** `horario` starts on Monday. Returns null when Madrid time cannot be read. */
export function estadoApertura(horario: Tramo[], ahora: Date): Estado | null {
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Europe/Madrid',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(ahora)
  const valor = (tipo: Intl.DateTimeFormatPartTypes) => partes.find((parte) => parte.type === tipo)?.value ?? ''

  const indice = DIAS.indexOf(valor('weekday'))
  if (indice < 0 || horario.length !== 7) return null
  const minutos = Number(valor('hour')) * 60 + Number(valor('minute'))

  const hoy = horario[indice]
  if (hoy.abre && hoy.cierra && minutos >= enMinutos(hoy.abre) && minutos < enMinutos(hoy.cierra)) {
    return { abierto: true, texto: 'Abierto ahora', detalle: `hasta las ${hoy.cierra}` }
  }

  let detalle = ''
  if (hoy.abre && minutos < enMinutos(hoy.abre)) {
    detalle = `abre hoy a las ${hoy.abre}`
  } else {
    for (let salto = 1; salto <= 7; salto++) {
      const dia = horario[(indice + salto) % 7]
      if (!dia.abre) continue
      detalle = salto === 1 ? `abre mañana a las ${dia.abre}` : `abre el ${dia.dia} a las ${dia.abre}`
      break
    }
  }
  return { abierto: false, texto: 'Cerrado ahora', detalle }
}
