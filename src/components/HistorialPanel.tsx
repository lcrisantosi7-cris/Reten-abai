import { useMemo, useState } from 'react'
import { Check, ChevronDown, Copy, History, Trash2, X } from 'lucide-react'
import { useEscape } from '../hooks/useEscape'
import { copiarAlPortapapeles } from '../lib/clipboard'
import { agruparPorDia, DIAS_HISTORIAL, formatoHora } from '../lib/historial'
import type { EntradaHistorial } from '../types'
import ConfirmDialog from './ConfirmDialog'

interface Props {
    entradas: EntradaHistorial[]
    onEliminar: (id: string) => void
    onVaciar: () => void
    onCerrar: () => void
}

export default function HistorialPanel({ entradas, onEliminar, onVaciar, onCerrar }: Props) {
    const [busqueda, setBusqueda] = useState('')
    const [filtro, setFiltro] = useState<'todos' | 'general' | 'noAplica'>('todos')
    const filtradas = useMemo(() => entradas.filter((e) => (filtro === 'todos' || e.modalidad === filtro) && (e.resumen + ' ' + e.texto).toLowerCase().includes(busqueda.toLowerCase())), [entradas, filtro, busqueda])
    const grupos = useMemo(() => agruparPorDia(filtradas), [filtradas])
    const [abierto, setAbierto] = useState<string | null>(null)
    const [copiado, setCopiado] = useState<string | null>(null)
    const [confirmando, setConfirmando] = useState(false)

    useEscape(onCerrar)

    async function copiar(e: EntradaHistorial) {
        const ok = await copiarAlPortapapeles(e.texto)
        if (!ok) return
        setCopiado(e.id)
        window.setTimeout(() => setCopiado((actual) => (actual === e.id ? null : actual)), 1800)
    }

    return (
        <>
            <div className="fixed inset-0 z-40 bg-black/30" onClick={onCerrar} />
            <aside
                role="dialog"
                aria-label="Historial"
                className="fixed inset-y-0 right-0 z-40 flex w-full max-w-md animate-fade-up flex-col border-l border-slate-200 bg-white shadow-2xl"
            >
                <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                    <div>
                        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                            <History className="size-4 text-blue-600" />
                            Historial
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Últimos {DIAS_HISTORIAL} días · {filtradas.length} resultados
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onCerrar}
                        aria-label="Cerrar"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    >
                        <X className="size-4" />
                    </button>
                </div>

                <div className="space-y-3 border-b border-slate-100 px-5 py-4"><input value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar nombre, ANI o contenido…" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500" /><div className="flex gap-1 rounded-lg bg-slate-100 p-1">{(['todos', 'general', 'noAplica'] as const).map((v) => <button key={v} type="button" onClick={() => setFiltro(v)} className={`rounded-md px-3 py-1.5 text-xs font-medium ${filtro === v ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}>{v === 'todos' ? 'Todos' : v === 'general' ? 'General' : 'No aplica'}</button>)}</div></div>
                <div className="flex-1 overflow-y-auto px-5 py-4">
                    {grupos.length === 0 ? (
                        <p className="mt-16 text-center text-sm text-slate-400">
                            {entradas.length ? 'No hay resultados para tu búsqueda.' : 'Aún no hay plantillas copiadas.'}
                        </p>
                    ) : (
                        <div className="space-y-6">
                            {grupos.map((g) => (
                                <section key={g.clave}>
                                    <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                        {g.etiqueta} · {g.entradas.length}
                                    </h4>
                                    <ul className="space-y-2">
                                        {g.entradas.map((e) => {
                                            const expandida = abierto === e.id
                                            return (
                                                <li
                                                    key={e.id}
                                                    className="rounded-xl border border-slate-200 bg-white"
                                                >
                                                    <button
                                                        type="button"
                                                        onClick={() => setAbierto(expandida ? null : e.id)}
                                                        aria-expanded={expandida}
                                                        className="flex w-full items-center gap-3 px-3 py-2.5 text-left"
                                                    >
                                                        <span className="font-mono text-xs text-slate-500">
                                                            {formatoHora(e.fecha)}
                                                        </span>
                                                        <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-600">
                                                            {e.modalidad === 'general' ? 'General' : 'NO APLICA'}
                                                        </span>
                                                        <span className="min-w-0 flex-1 truncate text-sm text-slate-700">
                                                            {e.resumen || 'Sin nombre / ANI'}
                                                        </span>
                                                        <ChevronDown
                                                            className={`size-4 shrink-0 text-slate-400 transition-transform ${expandida ? 'rotate-180' : ''
                                                                }`}
                                                        />
                                                    </button>

                                                    {expandida && (
                                                        <div className="border-t border-slate-200 p-3">
                                                            <pre className="max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-slate-50 p-3 font-mono text-xs leading-5 text-slate-800">
                                                                {e.texto}
                                                            </pre>
                                                            <div className="mt-3 flex gap-2">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => copiar(e)}
                                                                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                                                                >
                                                                    {copiado === e.id ? (
                                                                        <>
                                                                            <Check className="size-4" /> Copiada
                                                                        </>
                                                                    ) : (
                                                                        <>
                                                                            <Copy className="size-4" /> Copiar de nuevo
                                                                        </>
                                                                    )}
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => onEliminar(e.id)}
                                                                    aria-label="Eliminar entrada"
                                                                    className="rounded-lg border border-slate-200 px-3 py-2 text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                                                                >
                                                                    <Trash2 className="size-4" />
                                                                </button>
                                                            </div>
                                                        </div>
                                                    )}
                                                </li>
                                            )
                                        })}
                                    </ul>
                                </section>
                            ))}
                        </div>
                    )}
                </div>

                {grupos.length > 0 && (
                    <div className="border-t border-slate-200 p-4">
                        <button
                            type="button"
                            onClick={() => setConfirmando(true)}
                            className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                        >
                            <Trash2 className="size-4" />
                            Vaciar historial
                        </button>
                    </div>
                )}
            </aside>

            <ConfirmDialog
                abierto={confirmando}
                titulo="¿Vaciar el historial?"
                mensaje="Se eliminarán todas las plantillas guardadas en este navegador."
                textoConfirmar="Sí, vaciar"
                onConfirmar={() => {
                    onVaciar()
                    setConfirmando(false)
                }}
                onCancelar={() => setConfirmando(false)}
            />
        </>
    )
}