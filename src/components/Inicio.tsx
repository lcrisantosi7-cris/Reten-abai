import { ArrowRight, Bot, ClipboardList, Clock3, Sparkles, Wrench } from 'lucide-react'

export default function Inicio({ onComenzar, onHerramientas, onCopiloto, totalHistorial }: { onComenzar: () => void; onHerramientas: () => void; onCopiloto: () => void; totalHistorial: number }) {
  return (
    <section className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-700">Espacio de trabajo · Retenciones móvil</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">Buenos días, Luis.</h1>
          <p className="mt-1.5 max-w-xl text-sm leading-6 text-slate-500">Tu centro de apoyo para resolver llamadas, consultar el Mix y preparar propuestas de retención.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onComenzar} className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"><ClipboardList className="size-4" /> Nueva tipificación <ArrowRight className="size-4" /></button>
          <button type="button" onClick={onHerramientas} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"><Wrench className="size-4" /> Mix de herramientas</button>
          <button type="button" onClick={onCopiloto} className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-medium text-blue-700 transition hover:bg-blue-100"><Bot className="size-4" /> Abrir copiloto</button>
        </div>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
          <span className="grid size-9 place-items-center rounded-lg bg-blue-50 text-blue-700"><Sparkles className="size-4" /></span>
          <div><p className="text-sm font-semibold text-slate-900">Copiloto Gemini</p><p className="text-xs text-slate-500">Asistencia comercial con IA</p></div>
        </div>
        <button type="button" onClick={onHerramientas} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-left transition hover:border-blue-200">
          <span className="grid size-9 place-items-center rounded-lg bg-violet-50 text-violet-700"><Wrench className="size-4" /></span>
          <div><p className="text-sm font-semibold text-slate-900">Herramientas</p><p className="text-xs text-slate-500">REPO, CAPL, descuentos y motivos</p></div>
        </button>
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
          <span className="grid size-9 place-items-center rounded-lg bg-emerald-50 text-emerald-700"><Clock3 className="size-4" /></span>
          <div><p className="text-sm font-semibold text-slate-900">Historial local</p><p className="text-xs text-slate-500">{totalHistorial} gestiones registradas</p></div>
        </div>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <button type="button" onClick={onCopiloto} className="group rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50 to-white p-6 text-left transition hover:border-blue-300 hover:shadow-sm">
          <span className="grid size-11 place-items-center rounded-xl bg-blue-600 text-white"><Bot className="size-5" /></span>
          <h2 className="mt-4 text-lg font-semibold text-slate-900">Copiloto IA de retenciones</h2>
          <p className="mt-1 max-w-md text-sm leading-6 text-slate-600">Consulta el Mix, prepara speeches, resuelve objeciones y practica llamadas con Gemini.</p>
          <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-700">Abrir copiloto <ArrowRight className="size-4 transition group-hover:translate-x-1" /></span>
        </button>
        <aside className="space-y-3">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="text-sm font-semibold text-slate-900">Durante la llamada</h2>
            <ul className="mt-3 space-y-3 text-xs leading-5 text-slate-600">
              <li className="flex gap-2"><span className="mt-1 size-1.5 shrink-0 rounded-full bg-blue-500" />Describe el motivo y el tipo de plan sin datos del titular.</li>
              <li className="flex gap-2"><span className="mt-1 size-1.5 shrink-0 rounded-full bg-blue-500" />Confirma el cargo fijo antes de aplicar una oferta.</li>
              <li className="flex gap-2"><span className="mt-1 size-1.5 shrink-0 rounded-full bg-blue-500" />Verifica permanencia y lineamientos vigentes.</li>
            </ul>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
            <p className="text-xs font-semibold text-amber-900">Uso responsable</p>
            <p className="mt-1.5 text-xs leading-5 text-amber-800">No ingreses DNI, ANI, teléfonos, nombres completos ni datos que identifiquen al cliente. La IA apoya tu gestión, pero no reemplaza los sistemas ni los lineamientos oficiales.</p>
          </div>
        </aside>
      </div>
    </section>
  )
}
