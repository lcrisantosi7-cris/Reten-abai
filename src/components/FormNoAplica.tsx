import { Info, PhoneOff } from 'lucide-react'
import {
    buscarResultadoNoAplica,
    DETALLES_RAPIDOS,
    formatoResultadoNoAplica,
    RESULTADOS_NO_APLICA,
} from '../data/noAplica'
import type { DatosNoAplica } from '../types'
import { Panel, SelectField, TextField } from './ui'

interface Props {
    datos: DatosNoAplica
    onChange: (cambios: Partial<DatosNoAplica>) => void
}

const GRUPOS = Array.from(new Set(RESULTADOS_NO_APLICA.map((r) => r.motivo)))

export default function FormNoAplica({ datos, onChange }: Props) {
    const seleccionado = buscarResultadoNoAplica(datos.resultado)
    const partes = datos.detalle
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean)

    const incluido = (d: string) => partes.some((p) => p.toLowerCase() === d.toLowerCase())

    function alternar(d: string) {
        const nuevas = incluido(d)
            ? partes.filter((p) => p.toLowerCase() !== d.toLowerCase())
            : [...partes, d]
        onChange({ detalle: nuevas.join(', ') })
    }

    return (
        <Panel titulo="Datos de la llamada" icono={<PhoneOff className="size-4" />}>
            <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="Nombre" value={datos.nombre} onChange={(v) => onChange({ nombre: v })} />
                <TextField label="ConnID" value={datos.connId} onChange={(v) => onChange({ connId: v })} />
                <TextField label="ANI" value={datos.ani} onChange={(v) => onChange({ ani: v })} />
                <TextField label="NAC" value={datos.nac} onChange={(v) => onChange({ nac: v })} />
                <TextField
                    label="N.º Referencia"
                    value={datos.nroReferencia}
                    onChange={(v) => onChange({ nroReferencia: v })}
                />

                <div className="sm:col-span-2">
                    <SelectField
                        label="Resultado"
                        value={datos.resultado}
                        onChange={(v) => onChange({ resultado: v })}
                    >
                        {GRUPOS.map((grupo) => (
                            <optgroup key={grupo} label={grupo}>
                                {RESULTADOS_NO_APLICA.filter((r) => r.motivo === grupo).map((r) => (
                                    <option key={r.submotivo} value={formatoResultadoNoAplica(r)}>
                                        {r.submotivo}
                                    </option>
                                ))}
                            </optgroup>
                        ))}
                    </SelectField>

                    {seleccionado && (
                        <p className="animate-fade-up mt-2 flex gap-2 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
                            <Info className="mt-0.5 size-3.5 shrink-0 text-blue-500" />
                            {seleccionado.leyenda}
                        </p>
                    )}
                </div>

                <div className="space-y-2 sm:col-span-2">
                    <TextField
                        label="Detalle adicional (opcional)"
                        value={datos.detalle}
                        onChange={(v) => onChange({ detalle: v })}
                        placeholder="Ej.: Consulta, tiene recibo, línea suspendida…"
                    />
                    <div className="flex flex-wrap gap-2">
                        {DETALLES_RAPIDOS.map((d) => {
                            const activo = incluido(d)
                            return (
                                <button
                                    key={d}
                                    type="button"
                                    aria-pressed={activo}
                                    onClick={() => alternar(d)}
                                    className={`rounded-full border px-3 py-1 text-xs font-medium transition active:scale-95 ${activo
                                            ? 'border-blue-600 bg-blue-600 text-white'
                                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                                        }`}
                                >
                                    {d}
                                </button>
                            )
                        })}
                    </div>
                </div>
            </div>
        </Panel>
    )
}