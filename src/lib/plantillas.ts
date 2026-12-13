import type { DatosGeneral, DatosNoAplica, Modalidad } from '../types'

/** Si es true, la plantilla copiada empieza con "Plantilla General:" / "Plantilla NO APLICA:". */
export const INCLUIR_TITULO = false
/** Separador entre el Resultado del catálogo y el detalle adicional. */
export const SEPARADOR_DETALLE = ' | '

const limpio = (valor?: string | null): string => (valor ?? '').trim()

const linea = (prefijo: string, etiqueta: string, valor?: string | null): string =>
    `${prefijo}${etiqueta}: ${limpio(valor)}`

const ALERTA = '! '
const CHECK = ' ✓ '

export function generarPlantillaGeneral(d: DatosGeneral): string {
    const lineas = [
        linea(ALERTA, 'Transferido', d.transferido),
        linea(CHECK, 'Nombre', d.nombre),
        linea(CHECK, 'ConnID', d.connId),
        linea(CHECK, 'Ani', d.ani),
        linea(CHECK, 'Nac', d.nac),
        linea(CHECK, 'Nº Referencia', d.nroReferencia),
        linea(CHECK, 'Intención', d.intencion),
        linea(CHECK, 'Motivo', d.motivo),
        linea(CHECK, 'Sub. Motivo', d.subMotivo),
        linea(CHECK, 'Plan', d.plan),
        linea(CHECK, 'Ciclo', d.ciclo),
        linea(CHECK, 'Caso ID', d.casoId),
        linea(CHECK, 'Herramienta', d.herramienta),
        linea(CHECK, 'Nº Orden', d.nroOrden),
        linea(CHECK, 'Resultado', d.resultado),
        linea(CHECK, 'Cod. Visor', d.codVisor),
        linea(ALERTA, 'Token', d.token),
    ]
    const cuerpo = lineas.join('\n')
    return INCLUIR_TITULO ? `Plantilla General:\n\n${cuerpo}` : cuerpo
}
export function generarPlantillaNoAplica(d: DatosNoAplica): string {
    const resultado = [limpio(d.resultado), limpio(d.detalle)]
        .filter(Boolean)
        .join(SEPARADOR_DETALLE)

    const lineas = [
        linea(CHECK, 'Nombre', d.nombre),
        linea(CHECK, 'ConnID', d.connId),
        linea(CHECK, 'Ani', d.ani),
        linea(CHECK, 'Nac', d.nac),
        linea(CHECK, 'Nº Referencia', d.nroReferencia),
        linea(CHECK, 'Resultado', resultado),
    ]
    const cuerpo = lineas.join('\n')
    return INCLUIR_TITULO ? `Plantilla NO APLICA:\n\n${cuerpo}` : cuerpo
}

export function generarPlantilla(
    modalidad: Modalidad,
    general: DatosGeneral,
    noAplica: DatosNoAplica,
): string {
    return modalidad === 'general'
        ? generarPlantillaGeneral(general)
        : generarPlantillaNoAplica(noAplica)
}

export const tieneDatos = (datos: Record<string, string>): boolean =>
    Object.values(datos).some((v) => v.trim() !== '')