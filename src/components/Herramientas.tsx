import { useState } from 'react'
import { Check, Copy, Layers, Lightbulb, Search, TriangleAlert } from 'lucide-react'
import {
    CASOS_ADICIONAL,
    FILAS_ANTIGUA,
    IP_BLOQUE,
    MOTIVOS_REGLAS,
    PARRILLA,
    REGLAS_ADICIONAL,
    REGLAS_ANTIGUA,
    REGLAS_MAXIMO,
    SPEECH_REPO,
    ULTIMA_OPCION,
} from '../data/herramientas'
import type { Bloque, Speech } from '../data/herramientas'
import { copiarAlPortapapeles } from '../lib/clipboard'
import { Panel, SelectField } from './ui'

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

function tienePendientes(texto: string) {
    return /\[XX\]|\bXX%|\bxx%|S\/\s*XX|\[Nombre del cliente\]|manteniendo el mismo\s*$/i.test(texto)
}

function speechDesdeOferta(texto: string): Speech {
    const precio = texto.match(/CAPL\s+(\d+(?:\.\d+)?)\s*\((.+)\)/i)
    if (precio) {
        const beneficio = precio[2]
            .replace(/\s+del Plan Max\.?/i, ' del Plan Máximo')
            .replace(/(\d+)GBx6m/gi, '$1 GB adicionales por 6 meses')
            .replace(/(\d+)GB/gi, '$1 GB')
        return {
            etiqueta: 'Speech CAPL · S/' + Number(precio[1]).toFixed(2),
            texto: 'Comprendo tu situación. Como alternativa, puedo ofrecerte un cambio a un plan de S/' + Number(precio[1]).toFixed(2) + ' con ' + beneficio + '. Así mantienes tu número y accedes a los beneficios de ese plan. ¿Te gustaría que revisemos la activación?',
        }
    }
    if (/si no acepta REPO solo/i.test(texto)) {
        const descuento = texto.match(/Dscto\s*S\/(\d+(?:\.\d+)?)/i)
        const porcentaje = texto.match(/(\d{1,2})\s*%/)
        return {
            etiqueta: 'Speech · condición de oferta',
            texto: 'Si acepta la REPO, el Mix indica REPO + ' + (porcentaje ? porcentaje[1] + '% de descuento por 6 meses' : 'beneficio indicado en la parrilla') + '. Si no acepta la REPO, la alternativa es únicamente un descuento de S/' + (descuento?.[1] || 'por confirmar') + ' por 6 meses. No combines ambos escenarios.',
        }
    }
    const porcentaje = texto.match(/(\d{1,2})\s*%/)
    const bono = texto.match(/Bono\s*(\d+)\s*GBx6m/i)
    if (porcentaje && bono) {
        return { etiqueta: 'Speech · alternativas del Mix', texto: 'Para ayudarte a pagar menos, puedo ofrecerte una de estas alternativas: un descuento del ' + porcentaje[1] + '% por 6 meses o un bono manual de ' + bono[1] + ' GB por 6 meses. ¿Cuál te resultaría más conveniente?' }
    }
    if (porcentaje) {
        return { etiqueta: 'Speech · descuento', texto: 'Quiero ayudarte a seguir disfrutando tu servicio. Según la alternativa disponible, puedo ofrecerte un descuento del ' + porcentaje[1] + '% por 6 meses. ¿Te gustaría mantener tu plan con este beneficio?' }
    }
    const bonoSolo = texto.match(/Bono\s*(\d+)\s*GBx6m/i)
    if (bonoSolo) {
        return { etiqueta: 'Speech · bono manual', texto: 'Quiero darte una razón para seguir disfrutando tu plan: puedo gestionar un bono manual de ' + bonoSolo[1] + ' GB adicionales por 6 meses. ¿Te parece si revisamos esta alternativa?' }
    }
    return { etiqueta: 'Speech por validar', texto: 'El Mix contiene esta alternativa, pero no hay un speech completo asociado. Confirma el texto y las condiciones con el lineamiento vigente antes de comunicarla.', incompleto: true }
}

function SpeechItem({ s }: { s: Speech }) {
    const incompleto = Boolean(s.incompleto || tienePendientes(s.texto))
    return (
        <div className="rounded-lg bg-slate-50 p-3">
            <div className="mb-1 flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    {s.etiqueta}
                </span>
                {!incompleto && <CopiarBtn texto={s.texto} />}
            </div>
            <p className="text-sm leading-relaxed text-slate-700">{s.texto}</p>
            {incompleto && (
                <p className="mt-2 flex items-center gap-1.5 text-xs text-amber-600">
                    <TriangleAlert className="size-3.5 shrink-0" />
                    Plantilla incompleta: no la uses como speech final ni completes los campos por intuición. Solicita el Mix vigente.
                </p>
            )}
        </div>
    )
}

function BloqueCard({ b }: { b: Bloque }) {
    const incompleto = Boolean(b.texto && tienePendientes(b.texto))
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
                {b.texto && !incompleto && <CopiarBtn texto={b.texto} />}
            </div>
            {incompleto && <p className="mt-2 flex items-center gap-1.5 text-xs text-amber-600"><TriangleAlert className="size-3.5 shrink-0" />Dato pendiente del PDF. No copiar ni ofrecer hasta validar el valor oficial.</p>}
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
            { titulo: 'Oferta 1', texto: fila.o1, speeches: fila.o1 ? [speechDesdeOferta(fila.o1)] : [] },
            { titulo: 'Oferta 2', texto: fila.o2, speeches: fila.o2 ? [speechDesdeOferta(fila.o2)] : [] },
            { titulo: 'Oferta 3', texto: fila.o3, speeches: fila.o3 ? [speechDesdeOferta(fila.o3)] : [] },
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
    const [busqueda, setBusqueda] = useState('')
    const termino = busqueda.trim().toLocaleLowerCase('es')
    const indice = [
        ...FILAS_ANTIGUA.map((f) => ({ categoria: 'Parrilla antigua', titulo: 'CF S/ ' + f.cf, detalle: [f.repo, f.o1, f.o2, f.o3].filter(Boolean).join(' · '), vista: 'antigua' as Vista })),
        ...PARRILLA.map((p) => ({ categoria: 'Plan Máximo', titulo: 'CF S/ ' + p.cf, detalle: p.antes + ' GB anteriores → ' + p.ahora + ' en Plan Máximo', vista: 'maximo' as Vista })),
        ...CASOS_ADICIONAL.map((c) => ({ categoria: 'Adicional / Porta', titulo: c.titulo, detalle: c.bloques.map((b) => b.titulo + ': ' + (b.texto || 'Por confirmar')).join(' · '), vista: 'adicional' as Vista })),
        ...MOTIVOS_REGLAS.map((m) => ({ categoria: 'Por motivo', titulo: m.motivo, detalle: m.accion, vista: 'motivos' as Vista })),
        ...[...REGLAS_ANTIGUA, ...REGLAS_MAXIMO, ...REGLAS_ADICIONAL].map((r) => ({ categoria: 'Lineamiento', titulo: r, detalle: r, vista: 'motivos' as Vista })),
    ]
    const resultados = termino ? indice.filter((r) => (r.categoria + ' ' + r.titulo + ' ' + r.detalle).toLocaleLowerCase('es').includes(termino)).slice(0, 12) : []

    return (
        <div className="animate-fade-up space-y-5">
            <header className="flex flex-col gap-1"><h1 className="text-2xl font-semibold tracking-tight text-slate-950">Mix de herramientas</h1><p className="text-sm text-slate-500">Busca una tarifa, oferta, beneficio o motivo sin recorrer cada sección.</p></header>
            <div className="rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
                <label htmlFor="buscar-mix" className="mb-2 block text-xs font-semibold text-slate-600">Buscar en todo el Mix</label>
                <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/10"><Search className="size-4 shrink-0 text-slate-400"/><input id="buscar-mix" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Ej. CF 39.90, REPO, permanencia, avería, S/5..." className="min-w-0 flex-1 border-0 bg-transparent py-2.5 text-sm outline-none placeholder:text-slate-400"/>{busqueda && <button type="button" onClick={() => setBusqueda('')} className="text-xs text-slate-500 hover:text-slate-900">Limpiar</button>}</div>
                {termino && <div className="mt-3 space-y-2">{resultados.length ? resultados.map((r, i) => <div key={r.categoria + '-' + i} className="flex flex-col gap-2 rounded-lg bg-slate-50 p-3 sm:flex-row sm:items-start sm:justify-between"><div className="min-w-0"><span className="text-[10px] font-semibold uppercase tracking-wide text-blue-700">{r.categoria}</span><p className="mt-0.5 text-sm font-semibold text-slate-900">{r.titulo}</p><p className="mt-1 text-xs leading-5 text-slate-600">{r.detalle}</p>{tienePendientes(r.titulo + " " + r.detalle) && <p className="mt-1 text-xs text-amber-600">Contiene campos pendientes: valida el Mix antes de usarlo.</p>}</div><div className="flex shrink-0 gap-2"><button type="button" onClick={() => setVista(r.vista)} className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-blue-300">Abrir sección</button>{!tienePendientes(r.titulo + " " + r.detalle) && <CopiarBtn texto={r.titulo + '\n' + r.detalle}/>}</div></div>) : <p className="rounded-lg bg-slate-50 px-3 py-4 text-center text-xs text-slate-500">No hay coincidencias en el Mix cargado. Prueba con otra palabra o tarifa.</p>}</div>}
            </div>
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
        </div>
    )
}