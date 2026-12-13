
import type { Seccion } from '../types'
import { Bot, ClipboardList, Clock, Headset, History, House, Settings, Wrench } from 'lucide-react'


interface HeaderProps {
    seccion: Seccion
    onNavegar: (s: Seccion) => void
    onAbrirHistorial: () => void
    onAbrirAjustes: () => void
    totalHistorial: number
}

const PESTAÑAS = [
    { id: 'inicio', nombre: 'Inicio', Icono: House },
    { id: 'tipificaciones', nombre: 'Tipificaciones', Icono: ClipboardList },
    { id: 'herramientas', nombre: 'Herramientas', Icono: Wrench },
    { id: 'copiloto', nombre: 'Copiloto IA', Icono: Bot },

] as const

const botonIcono =
    'relative grid size-9 shrink-0 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900'

export default function Header({
    seccion,
    onNavegar,
    onAbrirHistorial,
    onAbrirAjustes,
    totalHistorial,
}: HeaderProps) {
    return (
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/85 backdrop-blur">
            <div className="mx-auto flex h-14 w-full max-w-7xl items-center gap-3 px-4 sm:gap-6 sm:px-6">
                <button
                    type="button"
                    onClick={() => onNavegar('inicio')}
                    className="flex shrink-0 items-center gap-2 font-semibold tracking-tight text-slate-900"
                >
                    <span className="grid size-8 place-items-center rounded-lg bg-blue-600 text-white shadow-sm">
                        <Headset className="size-4" />
                    </span>
                    <span className="hidden sm:inline">RetenTool</span>
                </button>

                <nav className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto" aria-label="Secciones">
                    {PESTAÑAS.map(({ id, nombre, Icono }) => {
                        const activa = seccion === id
                        return (
                            <button
                                key={id}
                                type="button"
                                onClick={() => onNavegar(id)}
                                aria-current={activa ? 'page' : undefined}
                                className={`relative flex h-14 shrink-0 items-center gap-2 px-3 text-sm font-medium transition-colors ${activa ? 'text-blue-600' : 'text-slate-500 hover:text-slate-900'
                                    }`}
                            >
                                <Icono className="size-4" />
                                {nombre}
                                {activa && (
                                    <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-blue-600" />
                                )}
                            </button>
                        )
                    })}

                    {[1].map((n) => (
                        <span
                            key={n}
                            aria-disabled="true"
                            title="Próximamente"
                            className="hidden h-8 shrink-0 cursor-not-allowed select-none items-center gap-1.5 rounded-lg border border-dashed border-slate-200 px-3 text-xs text-slate-400 lg:flex"
                        >
                            <Clock className="size-3.5" />
                            Próximamente
                        </span>
                    ))}
                </nav>

                <div className="flex shrink-0 items-center gap-1">
                    <button
                        type="button"
                        onClick={onAbrirHistorial}
                        title="Historial"
                        aria-label="Abrir historial"
                        className={botonIcono}
                    >
                        <History className="size-[18px]" />
                        {totalHistorial > 0 && (
                            <span className="absolute -right-0.5 -top-0.5 grid min-w-4 place-items-center rounded-full bg-blue-600 px-1 text-[10px] font-semibold leading-4 text-white">
                                {totalHistorial > 99 ? '99+' : totalHistorial}
                            </span>
                        )}
                    </button>
                    <button
                        type="button"
                        onClick={onAbrirAjustes}
                        title="Configuración visual"
                        aria-label="Abrir configuración visual"
                        className={botonIcono}
                    >
                        <Settings className="size-[18px]" />
                    </button>
                </div>
            </div>
        </header>
    )
}