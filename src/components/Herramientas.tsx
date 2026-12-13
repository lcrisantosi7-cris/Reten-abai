import { useState } from 'react'
import { Check, Copy, Layers, Lightbulb, TriangleAlert } from 'lucide-react'
import {
    CASOS_ADICIONAL,
    FILAS_ANTIGUA,
    IP_BLOQUE,
    MOTIVOS_REGLAS,
    PARRILLA,
    REGLAS_ADICIONAL,
    REGLAS_ANTIGUA,
    REGLAS_MAXIMO,
    SPEECH_OFERTA_1,
    SPEECH_REPO,
    SPEECHS_CAPL,
    ULTIMA_OPCION,
} from '../data/herramientas'
import type { Bloque, Speech } from '../data/herramientas'
import { copiarAlPortapapeles } from '../lib/clipboard'
import { Panel, SelectField } from './ui'
import AsistenteRetenciones from './AsistenteRetenciones'

type Vista = 'antigua' | 'maximo' | 'adicional' | 'motivos'

const VISTAS: { id: Vista; nombre: string }[] = [
    { id: 'antigua', nombre: 'Parrilla antigua' },
    { id: 'maximo', nombre: 'Plan Máximo' },
    { id: 'adicional', nombre: 'Adicional / Porta' },
    { id: 'motivos', nombre: 'Por motivo' },
]

function CopiarBtn({ texto }: { texto: string }) {
    const [ok, setOk] = useState(false)

    async function copiar() {
        if (await copiarAlPortapapeles(texto)) {
            setOk(true)
            window.setTimeout(() => setOk(false), 1500)
        }
    }

    return (
        <button
            type="button"
            onClick={copiar}
            aria-label="Copiar"
            title="Copiar"
            className="shrink-0 rounded-lg border border-slate-200 p-1.5 text-slate-500 transition hover:bg-slate-50 hover:text-slate-900 active:scale-95"
        >
            {ok ? <Check className="size-3.5 text-emerald-500" /> : <Copy className="size-3.5" />}
        </button>
    )
}

function SpeechItem({ s }: { s: Speech }) {
    return (
        <div className="rounded-lg bg-slate-50 p-3">
            <div className="mb-1 flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    {s.etiqueta}
                </span>
                <CopiarBtn texto={s.texto} />
            </div>
            <p className="text-sm leading-relaxed text-slate-700">{s.texto}</p>
            {s.incompleto && (
                <p className="mt-2 flex items-center gap-1.5 text-xs text-amber-600">
                    <TriangleAlert className="size-3.5 shrink-0" />
                    El PDF corta este texto; revísalo antes de usarlo.
                </p>
            )}
        </div>
    )
}

function BloqueCard({ b }: { b: Bloque }) {
    return (
        <section className="animate-fade-up rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                        {b.titulo}
                    </h4>
                    {b.texto ? (
                        <p className="mt-1 text-sm font-medium text-slate-900">{b.texto}</p>
                    ) : (
                        <p className="mt-1 flex items-center gap-1.5 text-sm text-amber-600">
                            <TriangleAlert className="size-4 shrink-0" />
                            Por confirmar: no se pudo leer del PDF
                        </p>
                    )}
                </div>
                {b.texto && <CopiarBtn texto={b.texto} />}
            </div>
            {b.texto && b.speeches && b.speeches.length > 0 && (
                <div className="mt-3 space-y-2">
                    {b.speeches.map((s) => (
                        <SpeechItem key={s.etiqueta} s={s} />
                    ))}
                </div>
            )}
        </section>
    )
}

function Reglas({ titulo, items }: { titulo: string; items: string[] }) {
    return (
        <section className="rounded-2xl border border-slate-200 bg-blue-50 p-4">
            <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-800">
                <Lightbulb className="size-4 text-blue-600" />
                {titulo}
            </h3>
            <ul className="space-y-1.5 text-sm leading-relaxed text-slate-700">
                {items.map((t) => (
                    <li key={t} className="flex gap-2">
                        <span className="mt-2 size-1 shrink-0 rounded-full bg-slate-400" />
                        {t}
                    </li>
                ))}
            </ul>
        </section>
    )
}

function Vacio({ texto }: { texto: string }) {
    return (
        <div className="grid min-h-48 place-items-center rounded-2xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-400">
            {texto}
        </div>
    )
}

function Antigua() {
    const [cf, setCf] = useState('')
    const fila = FILAS_ANTIGUA.find((f) => f.cf === cf)

    const bloques: Bloque[] = fila
        ? [
            { titulo: 'REPO', texto: fila.repo, speeches: SPEECH_REPO[fila.grupo] },
            { titulo: 'Oferta 1', texto: fila.o1, speeches: [SPEECH_OFERTA_1] },
            { titulo: 'Oferta 2', texto: fila.o2, speeches: SPEECHS_CAPL },
            { titulo: 'Oferta 3', texto: fila.o3, speeches: SPEECHS_CAPL },
        ]
        : []

    return (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
            <div className="space-y-4">
                <Panel titulo="Cliente con parrilla antigua" icono={<Layers className="size-4" />}>
                    <SelectField
                        label="Cargo fijo (CF) actual"
                        value={cf}
                        onChange={setCf}
                        placeholder="Selecciona el CF"
                    >
                        {FILAS_ANTIGUA.map((f) => (
                            <option key={f.cf} value={f.cf}>
                                S/ {f.cf}
                            </option>
                        ))}
                    </SelectField>
                    {fila && (
                        <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                            {fila.antes} GB → <strong>{fila.ahora}</strong> en Plan Máximo
                        </p>
                    )}
                </Panel>
                <Reglas titulo="Reglas de la parrilla antigua" items={REGLAS_ANTIGUA} />
            </div>

            <div className="space-y-4">
                {fila ? (
                    bloques.map((b) => <BloqueCard key={b.titulo} b={b} />)
                ) : (
                    <Vacio texto="Elige el CF del cliente para ver REPO y ofertas." />
                )}
            </div>
        </div>
    )
}

function Maximo() {
    return (
        <div className="grid items-start gap-6 lg:grid-cols-2">
            <Reglas titulo="Cliente con parrilla nueva Plan Máximo" items={REGLAS_MAXIMO} />
            <Panel titulo="Parrilla anterior vs. Plan Máximo" icono={<Layers className="size-4" />}>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="border-b border-slate-200 text-xs text-slate-500">
                                <th className="py-2 pr-3 font-medium">CF</th>
                                <th className="py-2 pr-3 font-medium">GB anterior</th>
                                <th className="py-2 font-medium">GB Plan Máximo (Jul26)</th>
                            </tr>
                        </thead>
                        <tbody>
                            {PARRILLA.map((p) => (
                                <tr key={p.cf} className="border-b border-slate-100 text-slate-700">
                                    <td className="py-2 pr-3 font-medium text-slate-900">
                                        {/^\d/.test(p.cf) ? `S/ ${p.cf}` : p.cf}
                                    </td>
                                    <td className="py-2 pr-3">{p.antes}</td>
                                    <td className="py-2">{p.ahora}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Panel>
        </div>
    )
}

function Adicional() {
    const [id, setId] = useState('')
    const caso = CASOS_ADICIONAL.find((c) => c.id === id)

    return (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
            <div className="space-y-4">
                <Panel titulo="Plan adicional o Porta" icono={<Layers className="size-4" />}>
                    <SelectField label="Plan / CF" value={id} onChange={setId} placeholder="Selecciona el caso">
                        {CASOS_ADICIONAL.map((c) => (
                            <option key={c.id} value={c.id}>
                                {c.titulo}
                            </option>
                        ))}
                    </SelectField>
                </Panel>
                <Reglas titulo="Reglas para adicionales y portas" items={REGLAS_ADICIONAL} />
            </div>
            <div className="space-y-4">
                {caso ? (
                    caso.bloques.map((b) => <BloqueCard key={b.titulo} b={b} />)
                ) : (
                    <Vacio texto="Elige el plan para ver REPO y ofertas." />
                )}
            </div>
        </div>
    )
}

function Motivos() {
    return (
        <div className="grid items-start gap-6 lg:grid-cols-2">
            <Panel titulo="Qué ofrecer según el motivo" icono={<Lightbulb className="size-4" />}>
                <ul className="space-y-4">
                    {MOTIVOS_REGLAS.map((m) => (
                        <li key={m.motivo}>
                            <p className="text-sm font-semibold text-slate-900">{m.motivo}</p>
                            <p className="mt-0.5 text-sm text-slate-600">{m.accion}</p>
                        </li>
                    ))}
                </ul>
            </Panel>
            <div className="space-y-4">
                <BloqueCard b={ULTIMA_OPCION} />
                <BloqueCard b={IP_BLOQUE} />
            </div>
        </div>
    )
}

export default function Herramientas() {
    const [vista, setVista] = useState<Vista>('antigua')

    return (
        <div className="animate-fade-up space-y-5">
            <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
                <div className="inline-flex rounded-xl bg-slate-200/70 p-1" role="tablist">
                    {VISTAS.map((v) => {
                        const activa = vista === v.id
                        return (
                            <button
                                key={v.id}
                                type="button"
                                role="tab"
                                aria-selected={activa}
                                onClick={() => setVista(v.id)}
                                className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition ${activa
                                        ? 'bg-white text-slate-900 shadow-sm'
                                        : 'text-slate-500 hover:text-slate-800'
                                    }`}
                            >
                                {v.nombre}
                            </button>
                        )
                    })}
                </div>
            </div>

            {vista === 'antigua' && <Antigua />}
            {vista === 'maximo' && <Maximo />}
            {vista === 'adicional' && <Adicional />}
            {vista === 'motivos' && <Motivos />}
            <div className="pt-2"><AsistenteRetenciones contexto={vista} /></div>
        </div>
    )
}