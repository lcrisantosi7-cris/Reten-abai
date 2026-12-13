import { useEffect, useRef, useState } from 'react'
import { Check, Copy, TriangleAlert } from 'lucide-react'
import { copiarAlPortapapeles } from '../lib/clipboard'

type EstadoCopia = 'reposo' | 'ok' | 'error'

interface Props {
    titulo: string
    texto: string
    onCopiada?: () => void
}

export default function Preview({ titulo, texto, onCopiada }: Props) {
    const [estado, setEstado] = useState<EstadoCopia>('reposo')
    const temporizador = useRef<number | undefined>(undefined)

    useEffect(() => () => window.clearTimeout(temporizador.current), [])

    async function copiar() {
        const ok = await copiarAlPortapapeles(texto)
        setEstado(ok ? 'ok' : 'error')
        if (ok) onCopiada?.()
        window.clearTimeout(temporizador.current)
        temporizador.current = window.setTimeout(() => setEstado('reposo'), 2500)
    }

    const clasesBoton =
        estado === 'ok'
            ? 'bg-emerald-600 hover:bg-emerald-600'
            : estado === 'error'
                ? 'bg-red-600 hover:bg-red-600'
                : 'bg-blue-600 hover:bg-blue-700'

    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-800">Vista previa</h3>
                <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-600">
                    {titulo}
                </span>
            </div>

            <pre className="max-h-[60vh] select-all overflow-auto whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-[13px] leading-6 text-slate-800">
                {texto}
            </pre>

            <button
                type="button"
                onClick={copiar}
                className={`mt-4 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-sm transition active:scale-[0.99] ${clasesBoton}`}
            >
                {estado === 'ok' ? (
                    <>
                        <Check className="animate-pop size-4" /> ¡Plantilla copiada!
                    </>
                ) : estado === 'error' ? (
                    <>
                        <TriangleAlert className="animate-pop size-4" /> No se pudo copiar
                    </>
                ) : (
                    <>
                        <Copy className="size-4" /> Copiar plantilla
                    </>
                )}
            </button>

            <p role="status" className="mt-2 min-h-4 text-center text-xs text-red-600">
                {estado === 'error' &&
                    'Haz clic en el texto de la vista previa para seleccionarlo y copia con Ctrl+C.'}
            </p>
        </section>
    )
}