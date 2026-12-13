import { useMemo, useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import { Eraser } from 'lucide-react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { generarPlantilla, tieneDatos } from '../lib/plantillas'
import { DATOS_GENERAL_INICIAL, DATOS_NO_APLICA_INICIAL } from '../types'
import type { DatosGeneral, DatosNoAplica, EntradaHistorial, Modalidad } from '../types'
import ConfirmDialog from './ConfirmDialog'
import FormGeneral from './FormGeneral'
import FormNoAplica from './FormNoAplica'
import Preview from './Preview'

interface Props {
    general: DatosGeneral
    setGeneral: Dispatch<SetStateAction<DatosGeneral>>
    noAplica: DatosNoAplica
    setNoAplica: Dispatch<SetStateAction<DatosNoAplica>>
    onCopiada: (entrada: Omit<EntradaHistorial, 'id' | 'fecha'>) => void
}

const MODALIDADES: { id: Modalidad; nombre: string }[] = [
    { id: 'general', nombre: 'Plantilla General' },
    { id: 'noAplica', nombre: 'Plantilla NO APLICA' },
]

export default function Tipificaciones({
    general,
    setGeneral,
    noAplica,
    setNoAplica,
    onCopiada,
}: Props) {
    const [modalidad, setModalidad] = useLocalStorage<Modalidad>('retentool:modalidad', 'general')
    const [confirmando, setConfirmando] = useState(false)

    const modalidadActiva: Modalidad = modalidad === 'noAplica' ? 'noAplica' : 'general'
    const texto = useMemo(
        () => generarPlantilla(modalidadActiva, general, noAplica),
        [modalidadActiva, general, noAplica],
    )
    const nombreActivo = MODALIDADES.find((m) => m.id === modalidadActiva)!.nombre
    const datosActivos = modalidadActiva === 'general' ? general : noAplica
    const hayDatos = tieneDatos(datosActivos)
    const resumen = [datosActivos.nombre.trim(), datosActivos.ani.trim()]
        .filter(Boolean)
        .join(' · ')

    function limpiar() {
        if (modalidadActiva === 'general') setGeneral(DATOS_GENERAL_INICIAL)
        else setNoAplica(DATOS_NO_APLICA_INICIAL)
        setConfirmando(false)
    }

    return (
        <div className="animate-fade-up space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="inline-flex rounded-xl bg-slate-200/70 p-1" role="tablist">
                    {MODALIDADES.map((m) => {
                        const activa = modalidadActiva === m.id
                        return (
                            <button
                                key={m.id}
                                type="button"
                                role="tab"
                                aria-selected={activa}
                                onClick={() => setModalidad(m.id)}
                                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${activa
                                        ? 'bg-white text-slate-900 shadow-sm'
                                        : 'text-slate-500 hover:text-slate-800'
                                    }`}
                            >
                                {m.nombre}
                            </button>
                        )
                    })}
                </div>

                <button
                    type="button"
                    disabled={!hayDatos}
                    onClick={() => setConfirmando(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-slate-600"
                >
                    <Eraser className="size-4" />
                    Limpiar campos
                </button>
            </div>

            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
                {modalidadActiva === 'general' ? (
                    <FormGeneral
                        datos={general}
                        onChange={(cambios) => setGeneral((prev) => ({ ...prev, ...cambios }))}
                    />
                ) : (
                    <FormNoAplica
                        datos={noAplica}
                        onChange={(cambios) => setNoAplica((prev) => ({ ...prev, ...cambios }))}
                    />
                )}

                <div className="lg:sticky lg:top-20">
                    <Preview
                        titulo={nombreActivo}
                        texto={texto}
                        onCopiada={() => onCopiada({ modalidad: modalidadActiva, texto, resumen })}
                    />
                </div>
            </div>

            <ConfirmDialog
                abierto={confirmando}
                titulo="¿Limpiar los campos?"
                mensaje={`Se borrará la información de la ${nombreActivo}. La otra plantilla no se modifica.`}
                textoConfirmar="Sí, limpiar"
                onConfirmar={limpiar}
                onCancelar={() => setConfirmando(false)}
            />
        </div>
    )
}