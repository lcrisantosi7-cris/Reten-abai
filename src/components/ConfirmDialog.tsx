import { useEffect } from 'react'
import { TriangleAlert } from 'lucide-react'

interface Props {
    abierto: boolean
    titulo: string
    mensaje: string
    textoConfirmar: string
    onConfirmar: () => void
    onCancelar: () => void
}

export default function ConfirmDialog({
    abierto,
    titulo,
    mensaje,
    textoConfirmar,
    onConfirmar,
    onCancelar,
}: Props) {
    useEffect(() => {
        if (!abierto) return
        const alTeclear = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onCancelar()
        }
        window.addEventListener('keydown', alTeclear)
        return () => window.removeEventListener('keydown', alTeclear)
    }, [abierto, onCancelar])

    if (!abierto) return null

    return (
        <div
            className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4 backdrop-blur-sm"
            onClick={onCancelar}
        >
            <div
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="confirm-titulo"
                onClick={(e) => e.stopPropagation()}
                className="animate-pop w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl"
            >
                <div className="flex items-start gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-red-50 text-red-600">
                        <TriangleAlert className="size-4" />
                    </span>
                    <div>
                        <h4 id="confirm-titulo" className="text-sm font-semibold text-slate-900">
                            {titulo}
                        </h4>
                        <p className="mt-1 text-sm text-slate-500">{mensaje}</p>
                    </div>
                </div>
                <div className="mt-5 flex justify-end gap-2">
                    <button
                        type="button"
                        onClick={onCancelar}
                        className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                    >
                        Cancelar
                    </button>
                    <button
                        type="button"
                        onClick={onConfirmar}
                        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                    >
                        {textoConfirmar}
                    </button>
                </div>
            </div>
        </div>
    )
}