import type { EntradaHistorial } from '../types'

/** Días que se conserva el historial (incluye hoy). */
export const DIAS_HISTORIAL = 5

const inicioDelDia = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())

const claveDia = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export function purgarHistorial(
    entradas: EntradaHistorial[],
    ahora: Date = new Date(),
): EntradaHistorial[] {
    const limite = inicioDelDia(ahora)
    limite.setDate(limite.getDate() - (DIAS_HISTORIAL - 1))
    return entradas.filter((e) => new Date(e.fecha) >= limite)
}

export function etiquetaDia(fecha: Date, ahora: Date = new Date()): string {
    const dif = Math.round(
        (inicioDelDia(ahora).getTime() - inicioDelDia(fecha).getTime()) / 86_400_000,
    )
    if (dif === 0) return 'Hoy'
    if (dif === 1) return 'Ayer'
    const texto = fecha.toLocaleDateString('es-PE', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
    })
    return texto.charAt(0).toUpperCase() + texto.slice(1)
}

export const formatoHora = (iso: string): string =>
    new Date(iso).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })

export type GrupoDia = { clave: string; etiqueta: string; entradas: EntradaHistorial[] }

export function agruparPorDia(entradas: EntradaHistorial[]): GrupoDia[] {
    const ordenadas = [...entradas].sort((a, b) => b.fecha.localeCompare(a.fecha))
    const grupos: GrupoDia[] = []
    for (const e of ordenadas) {
        const fecha = new Date(e.fecha)
        const clave = claveDia(fecha)
        const ultimo = grupos[grupos.length - 1]
        if (ultimo && ultimo.clave === clave) ultimo.entradas.push(e)
        else grupos.push({ clave, etiqueta: etiquetaDia(fecha), entradas: [e] })
    }
    return grupos
}