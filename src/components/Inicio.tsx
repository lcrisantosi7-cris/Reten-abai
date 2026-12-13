import { ArrowRight, Clock3, ClipboardList, ShieldCheck, Sparkles, Wrench } from 'lucide-react'
import AsistenteRetenciones from './AsistenteRetenciones'

export default function Inicio({ onComenzar, onHerramientas, totalHistorial }: { onComenzar: () => void; onHerramientas: () => void; totalHistorial: number }) {
    return (
        <section className="animate-fade-up space-y-7">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-blue-800 px-6 py-8 text-white shadow-xl sm:px-9 sm:py-10">
                <div className="pointer-events-none absolute -right-12 -top-16 size-64 rounded-full border-[35px] border-white/5" />
                <div className="relative max-w-2xl">
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-blue-100"><Sparkles className="size-3.5" /> Tu espacio de trabajo</span>
                    <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">Hola, Luis. Vamos a retener. 👋</h1>
                    <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100/85 sm:text-base">Tu copiloto para gestionar llamadas, consultar el Mix de herramientas y preparar una propuesta clara para cada cliente Movistar.</p>
                    <div className="mt-7 flex flex-wrap gap-3">
                        <button type="button" onClick={onComenzar} className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-blue-900 shadow transition hover:bg-blue-50">Nueva tipificación <ArrowRight className="size-4" /></button>
                        <button type="button" onClick={onHerramientas} className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/15"><Wrench className="size-4" /> Consultar herramientas</button>
                    </div>
                </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
                <button type="button" onClick={onComenzar} className="rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"><span className="grid size-10 place-items-center rounded-xl bg-blue-50 text-blue-700"><ClipboardList className="size-5" /></span><p className="mt-3 text-sm font-semibold text-slate-900">Tipificaciones</p><p className="mt-1 text-xs leading-5 text-slate-500">Registra la gestión y copia tu plantilla.</p></button>
                <button type="button" onClick={onHerramientas} className="rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"><span className="grid size-10 place-items-center rounded-xl bg-violet-50 text-violet-700"><Wrench className="size-5" /></span><p className="mt-3 text-sm font-semibold text-slate-900">Mix de herramientas</p><p className="mt-1 text-xs leading-5 text-slate-500">Consulta REPO, CAPL, descuentos y motivos.</p></button>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><span className="grid size-10 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><Clock3 className="size-5" /></span><p className="mt-3 text-sm font-semibold text-slate-900">Historial reciente</p><p className="mt-1 text-xs leading-5 text-slate-500">{totalHistorial} plantillas guardadas en este navegador.</p></div>
            </div>
            <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_260px]">
                <AsistenteRetenciones contexto="inicio" />
                <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><span className="grid size-9 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><ShieldCheck className="size-5" /></span><h2 className="mt-3 text-sm font-bold text-slate-900">Asistencia responsable</h2><p className="mt-2 text-xs leading-5 text-slate-500">Las recomendaciones se basan en el Mix que cargaste. Si una condición no está confirmada, el copiloto te lo indicará en lugar de inventar una oferta.</p><div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-600">Evita ingresar ANI, DNI, teléfonos u otros datos personales en el chat.</div></aside>
            </div>
        </section>
    )
}
