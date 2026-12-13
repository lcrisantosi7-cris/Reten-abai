import { Check, Monitor, Moon, RotateCcw, Sun, X } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useEscape } from '../hooks/useEscape'
import type { Acento, Ajustes, TamanoTexto, Tema } from '../types'

interface Props {
    ajustes: Ajustes
    onChange: (cambios: Partial<Ajustes>) => void
    onRestablecer: () => void
    onCerrar: () => void
}

const TEMAS: { id: Tema; nombre: string; Icono: LucideIcon }[] = [
    { id: 'claro', nombre: 'Claro', Icono: Sun },
    { id: 'oscuro', nombre: 'Oscuro', Icono: Moon },
    { id: 'sistema', nombre: 'Sistema', Icono: Monitor },
]

const ACENTOS: { id: Acento; nombre: string; h: number }[] = [
    { id: 'azul', nombre: 'Azul', h: 255 },
    { id: 'violeta', nombre: 'Violeta', h: 295 },
    { id: 'verde', nombre: 'Verde', h: 155 },
    { id: 'rosa', nombre: 'Rosa', h: 5 },
    { id: 'naranja', nombre: 'Naranja', h: 50 },
]

const TEXTOS: { id: TamanoTexto; nombre: string }[] = [
    { id: 'pequeno', nombre: 'Pequeño' },
    { id: 'normal', nombre: 'Normal' },
    { id: 'grande', nombre: 'Grande' },
]

function Grupo({ titulo, children }: { titulo: string; children: React.ReactNode }) {
    return (
        <div>
            <p className="mb-2 text-xs font-medium text-slate-500">{titulo}</p>
            {children}
        </div>
    )
}

const opcion = (activa: boolean) =>
    `flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition active:scale-[0.98] ${activa
        ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
    }`

export default function AjustesPanel({ ajustes, onChange, onRestablecer, onCerrar }: Props) {
    useEscape(onCerrar)

    return (
        <>
            <div className="fixed inset-0 z-40 bg-black/20 sm:bg-transparent" onClick={onCerrar} />
            <div
                role="dialog"
                aria-label="Configuración visual"
                className="animate-pop fixed right-4 top-16 z-50 w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-slate-200 bg-white p-5 shadow-xl"
            >
                <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-slate-900">Configuración visual</h3>
                    <button
                        type="button"
                        onClick={onCerrar}
                        aria-label="Cerrar"
                        className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    >
                        <X className="size-4" />
                    </button>
                </div>

                <div className="space-y-5">
                    <Grupo titulo="Tema">
                        <div className="flex gap-2">
                            {TEMAS.map(({ id, nombre, Icono }) => (
                                <button
                                    key={id}
                                    type="button"
                                    onClick={() => onChange({ tema: id })}
                                    className={opcion(ajustes.tema === id)}
                                >
                                    <Icono className="size-4" />
                                    {nombre}
                                </button>
                            ))}
                        </div>
                    </Grupo>

                    <Grupo titulo="Color de acento">
                        <div className="flex gap-3">
                            {ACENTOS.map((a) => {
                                const activo = ajustes.acento === a.id
                                return (
                                    <button
                                        key={a.id}
                                        type="button"
                                        title={a.nombre}
                                        aria-label={a.nombre}
                                        aria-pressed={activo}
                                        onClick={() => onChange({ acento: a.id })}
                                        style={{ backgroundColor: `oklch(0.58 0.21 ${a.h})` }}
                                        className={`grid size-8 place-items-center rounded-full text-white transition active:scale-95 ${activo ? 'ring-2 ring-slate-400 ring-offset-2 ring-offset-transparent' : ''
                                            }`}
                                    >
                                        {activo && <Check className="size-4" />}
                                    </button>
                                )
                            })}
                        </div>
                    </Grupo>

                    <Grupo titulo="Tamaño del texto">
                        <div className="flex gap-2">
                            {TEXTOS.map((t) => (
                                <button
                                    key={t.id}
                                    type="button"
                                    onClick={() => onChange({ texto: t.id })}
                                    className={opcion(ajustes.texto === t.id)}
                                >
                                    {t.nombre}
                                </button>
                            ))}
                        </div>
                    </Grupo>

                    <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-slate-700">Animaciones</span>
                        <button
                            type="button"
                            role="switch"
                            aria-checked={ajustes.animaciones}
                            onClick={() => onChange({ animaciones: !ajustes.animaciones })}
                            className={`relative h-6 w-11 rounded-full transition-colors ${ajustes.animaciones ? 'bg-blue-600' : 'bg-slate-300'
                                }`}
                        >
                            <span
                                className={`absolute left-0.5 top-0.5 size-5 rounded-full bg-[#ffffff] shadow transition-transform ${ajustes.animaciones ? 'translate-x-5' : ''
                                    }`}
                            />
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={onRestablecer}
                        className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                    >
                        <RotateCcw className="size-4" />
                        Restablecer
                    </button>
                </div>
            </div>
        </>
    )
}