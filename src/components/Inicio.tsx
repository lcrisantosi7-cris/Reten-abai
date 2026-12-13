import { ArrowRight, Headset } from 'lucide-react'

export default function Inicio({ onComenzar }: { onComenzar: () => void }) {
    return (
        <section className="animate-fade-up mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center text-center">
            <span className="mb-6 grid size-14 place-items-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
                <Headset className="size-7" />
            </span>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Hola, Luis. ¿Comenzamos?
            </h1>
            <p className="mt-3 max-w-md text-base text-slate-500">
                Tu espacio de trabajo para gestionar y agilizar tus tipificaciones de Retenciones.
            </p>
            <button
                type="button"
                onClick={onComenzar}
                className="group mt-8 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-[0.98]"
            >
                Ir a Tipificaciones
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </button>
        </section>
    )
}