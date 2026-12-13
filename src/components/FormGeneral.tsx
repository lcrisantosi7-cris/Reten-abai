import { FileText, Layers, PhoneIncoming } from 'lucide-react'
import { MOTIVOS_MOVIL } from '../data/motivos'
import { OPCIONES_INTENCION, OPCIONES_TRANSFERIDO } from '../types'
import type { DatosGeneral } from '../types'
import { ChoiceGroup, Panel, SelectField, TextField } from './ui'

interface Props {
    datos: DatosGeneral
    onChange: (cambios: Partial<DatosGeneral>) => void
}

export default function FormGeneral({ datos, onChange }: Props) {
    const submotivos = MOTIVOS_MOVIL.find((m) => m.motivo === datos.motivo)?.submotivos ?? []

    return (
        <div className="space-y-4">
            <Panel titulo="Datos de la llamada" icono={<PhoneIncoming className="size-4" />}>
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                        <ChoiceGroup
                            label="Transferido"
                            options={OPCIONES_TRANSFERIDO}
                            value={datos.transferido}
                            onChange={(v) => onChange({ transferido: v })}
                        />
                    </div>
                    <TextField label="Nombre" value={datos.nombre} onChange={(v) => onChange({ nombre: v })} />
                    <TextField label="ConnID" value={datos.connId} onChange={(v) => onChange({ connId: v })} />
                    <TextField label="ANI" value={datos.ani} onChange={(v) => onChange({ ani: v })} />
                    <TextField label="NAC" value={datos.nac} onChange={(v) => onChange({ nac: v })} />
                    <TextField
                        label="N.º Referencia"
                        value={datos.nroReferencia}
                        onChange={(v) => onChange({ nroReferencia: v })}
                    />
                </div>
            </Panel>

            <Panel titulo="Clasificación" icono={<Layers className="size-4" />}>
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                        <ChoiceGroup
                            label="Intención"
                            options={OPCIONES_INTENCION}
                            value={datos.intencion}
                            onChange={(v) => onChange({ intencion: v })}
                        />
                    </div>
                    <SelectField
                        label="Motivo"
                        value={datos.motivo}
                        onChange={(v) => onChange({ motivo: v, subMotivo: '' })}
                    >
                        {MOTIVOS_MOVIL.map((m) => (
                            <option key={m.motivo} value={m.motivo}>
                                {m.motivo}
                            </option>
                        ))}
                    </SelectField>
                    <SelectField
                        label="Sub. Motivo"
                        value={datos.subMotivo}
                        onChange={(v) => onChange({ subMotivo: v })}
                        disabled={datos.motivo === ''}
                        placeholder={datos.motivo === '' ? 'Primero elige un motivo' : 'Seleccionar…'}
                    >
                        {submotivos.map((s) => (
                            <option key={s} value={s}>
                                {s}
                            </option>
                        ))}
                    </SelectField>
                </div>
            </Panel>

            <Panel titulo="Gestión" icono={<FileText className="size-4" />}>
                <div className="grid gap-4 sm:grid-cols-2">
                    <TextField label="Plan" value={datos.plan} onChange={(v) => onChange({ plan: v })} />
                    <TextField label="Ciclo" value={datos.ciclo} onChange={(v) => onChange({ ciclo: v })} />
                    <TextField label="Caso ID" value={datos.casoId} onChange={(v) => onChange({ casoId: v })} />
                    <TextField
                        label="Herramienta"
                        value={datos.herramienta}
                        onChange={(v) => onChange({ herramienta: v })}
                    />
                    <TextField
                        label="N.º Orden"
                        value={datos.nroOrden}
                        onChange={(v) => onChange({ nroOrden: v })}
                    />
                    <TextField
                        label="Resultado"
                        value={datos.resultado}
                        onChange={(v) => onChange({ resultado: v })}
                    />
                    <TextField
                        label="Cod. Visor"
                        value={datos.codVisor}
                        onChange={(v) => onChange({ codVisor: v })}
                    />
                    <TextField label="Token" value={datos.token} onChange={(v) => onChange({ token: v })} />
                </div>
            </Panel>
        </div>
    )
}