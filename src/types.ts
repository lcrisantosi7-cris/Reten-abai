export type Seccion = 'inicio' | 'tipificaciones' | 'herramientas' | 'copiloto'
export type Modalidad = 'general' | 'noAplica'

export const OPCIONES_TRANSFERIDO = ['Sí', 'No'] as const
export const OPCIONES_INTENCION = ['Migración a Prepago', 'Baja Postpago'] as const

export type Transferido = (typeof OPCIONES_TRANSFERIDO)[number] | ''
export type Intencion = (typeof OPCIONES_INTENCION)[number] | ''

export type DatosGeneral = {
    transferido: Transferido
    nombre: string
    connId: string
    ani: string
    nac: string
    nroReferencia: string
    intencion: Intencion
    motivo: string
    subMotivo: string
    plan: string
    ciclo: string
    casoId: string
    herramienta: string
    nroOrden: string
    resultado: string
    codVisor: string
    token: string
}

export type DatosNoAplica = {
    nombre: string
    connId: string
    ani: string
    nac: string
    nroReferencia: string
    resultado: string
    detalle: string
}

export const DATOS_GENERAL_INICIAL: DatosGeneral = {
    transferido: '',
    nombre: '',
    connId: '',
    ani: '',
    nac: '',
    nroReferencia: '',
    intencion: '',
    motivo: '',
    subMotivo: '',
    plan: '',
    ciclo: '',
    casoId: '',
    herramienta: '',
    nroOrden: '',
    resultado: '',
    codVisor: '',
    token: '',
}

export const DATOS_NO_APLICA_INICIAL: DatosNoAplica = {
    nombre: '',
    connId: '',
    ani: '',
    nac: '',
    nroReferencia: '',
    resultado: '',
    detalle: '',
}

export type Tema = 'claro' | 'oscuro' | 'sistema'
export type Acento = 'azul' | 'violeta' | 'verde' | 'rosa' | 'naranja'
export type TamanoTexto = 'pequeno' | 'normal' | 'grande'

export type Ajustes = {
    tema: Tema
    acento: Acento
    texto: TamanoTexto
    animaciones: boolean
}

export const AJUSTES_INICIALES: Ajustes = {
    tema: 'claro',
    acento: 'azul',
    texto: 'normal',
    animaciones: true,
}

export type EntradaHistorial = {
    id: string
    fecha: string // ISO
    modalidad: Modalidad
    resumen: string
    texto: string
}