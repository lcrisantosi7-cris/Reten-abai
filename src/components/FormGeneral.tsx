import {FileText,Layers,PhoneIncoming,ShieldCheck,Wrench} from 'lucide-react'
import {MOTIVOS_MOVIL} from '../data/motivos'
import {MOTIVOS_NO_APLICA_MOVIL} from '../data/motivosNoAplica'
import {OPCIONES_INTENCION,OPCIONES_RETENCION,OPCIONES_TRANSFERIDO} from '../types'
import type {DatosGeneral,Intencion,Retencion} from '../types'
import {ChoiceGroup,Panel,SelectField} from './ui'
const TOOLS=['Bono 30GB * 6 Meses','Bono 50GB * 6 Meses','20% dscto * 6 meses','50% dscto * 6 meses','30% dscto * 6 meses','Reset','CAPL MAX','Cambio de Número','Suspensión APC','Argumentario','Ajuste Digital']
const TOKEN_REASONS=['NO APLICA - NO PUEDE ACTIVAR TOKEN | SE ENVÍA SMS/CORREO','NO APLICA - NO ES TITULAR','NO APLICA - TOKEN INCORRECTO MÁS DE 3 VECES']
const BAJAS:Intencion[]=['Baja Postpago','Baja Prepago']
function Field({label,value,onChange,disabled=false,placeholder='',inputMode='text',required=false}:{label:string;value:string;onChange:(v:string)=>void;disabled?:boolean;placeholder?:string;inputMode?:'text'|'numeric'|'decimal'|'tel';required?:boolean}){
 return <label className="block"><span className="mb-1 block text-xs font-medium text-slate-600">{label}{required&&<span className="ml-1 text-red-500">*</span>}</span><input value={value} disabled={disabled} required={required} inputMode={inputMode} autoComplete="off" spellCheck={false} placeholder={placeholder} onChange={e=>onChange(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"/></label>
}
export default function FormGeneral({datos:d,onChange:c}:{datos:DatosGeneral;onChange:(v:Partial<DatosGeneral>)=>void}){
 const baja=BAJAS.includes(d.intencion)
 const migra=d.intencion==='Migración a Prepago'
 const noAplicaIntencion=d.intencion==='No aplica'
 const bajaPrepago=d.intencion==='Baja Prepago'
 const noAplicaSeleccionado=MOTIVOS_NO_APLICA_MOVIL.find(m=>m.motivo===d.motivo)
 const sub=MOTIVOS_MOVIL.find(m=>m.motivo===d.motivo)?.submotivos??[]
 const sugerencias:Record<string,string[]>={'No contesta / Abandono llamada':['Cliente no responde','Cliente corta la llamada','Abandona la llamada'],'Se volvera a comunicar / Irá otro canal':['Se comunicará nuevamente','Acudirá a oficina','Irá a otro canal','Volverá a llamar'],'Titular Fallecido (voz)':['Se deriva a oficina','Familiar solicita información'],'Línea con Penalidad / Financiamiento':['Tiene penalidad','Tiene financiamiento pendiente','Se explica condición al cliente'],'Incidencia Masiva (con ID)':['Se informa incidencia masiva','Se indica volver a comunicarse'],'Cliente con Ped. Pdte / Susp. Deuda o Deuda vencida (cambio de plan)':['Tiene recibo pendiente','Tiene deuda vencida','Tiene pedido pendiente'],'Reclamo':['Tiene reclamo pendiente','Se deriva a canal de reclamos'],'Corte por Robo':['Solicita bloqueo por robo','Se deriva a canal de bloqueos'],'Devolución de llamada':['No se logra contacto','Se deja intento de devolución']}
 const chips=sugerencias[d.subMotivo]??[]
 const locked=noAplicaIntencion||(baja&&(!d.token.trim()||d.tokenNoAplica))||d.retencion==='No retenido'||d.retencion==='No aplica'
 const showTools=(migra||d.intencion==='Baja Postpago')&&!locked
 const toggleTool=(t:string)=>c({herramientas:d.herramientas.includes(t)?d.herramientas.filter(x=>x!==t):[...d.herramientas,t]})
 const toggleReason=(t:string)=>c({tokenNoAplicaMotivos:d.tokenNoAplicaMotivos.includes(t)?d.tokenNoAplicaMotivos.filter(x=>x!==t):[...d.tokenNoAplicaMotivos,t]})
 const toggleDetalle=(v:string)=>c({noAplicaDetalles:d.noAplicaDetalles.includes(v)?d.noAplicaDetalles.filter(x=>x!==v):[...d.noAplicaDetalles,v]})
 const setIntencion=(v:Intencion)=>c({intencion:v,motivo:'',subMotivo:'',noAplicaDetalles:[],noAplicaObservacion:'',token:'',tokenNoAplica:false,tokenNoAplicaMotivos:[],retencion:'',resultado:'',herramientas:[],herramientaOtro:'',nroOrden:'',codVisor:'',caplMaxPlan:''})
 return <div className="space-y-4">
  <Panel titulo="Datos de la llamada" icono={<PhoneIncoming className="size-4"/>}>
   <div className="grid gap-4 sm:grid-cols-2"><div className="sm:col-span-2"><ChoiceGroup label="Transferido" options={OPCIONES_TRANSFERIDO} value={d.transferido} onChange={v=>c({transferido:v})}/></div>
   <Field label="Nombre" value={d.nombre} onChange={v=>c({nombre:v})}/><Field label="ConnID" value={d.connId} placeholder="Solo números y guiones" onChange={v=>c({connId:v.replace(/[^0-9-]/g,'')})}/><Field label="ANI" value={d.ani} inputMode="numeric" onChange={v=>c({ani:v.replace(/\D/g,'')})}/><Field label="NAC" value={d.nac} inputMode="numeric" onChange={v=>c({nac:v.replace(/\D/g,'')})}/><Field label="N.º Referencia" value={d.nroReferencia} inputMode="numeric" onChange={v=>c({nroReferencia:v.replace(/\D/g,'')})}/></div>
  </Panel>
  <Panel titulo="Clasificación / Intención" icono={<Layers className="size-4"/>}>
   <ChoiceGroup label="Intención" options={OPCIONES_INTENCION} value={d.intencion} optionStyles={{'Baja Postpago':'border-red-600 bg-red-600 text-white shadow-sm','Baja Prepago':'border-rose-600 bg-rose-600 text-white shadow-sm','Migración a Prepago':'border-orange-500 bg-orange-500 text-white shadow-sm','No aplica':'border-slate-500 bg-slate-600 text-white shadow-sm'}} onChange={setIntencion}/>
   {noAplicaIntencion?<div className="mt-4 space-y-3"><div className="grid gap-4 sm:grid-cols-2"><SelectField label="Motivo - Otros" value={d.motivo} onChange={v=>c({motivo:v,subMotivo:''})}>{MOTIVOS_NO_APLICA_MOVIL.map(m=><option key={m.motivo} value={m.motivo}>{m.motivo}</option>)}</SelectField><SelectField label="Sub Motivo" value={d.subMotivo} onChange={v=>c({subMotivo:v})} disabled={!noAplicaSeleccionado} placeholder="Selecciona un submotivo">{(noAplicaSeleccionado?.submotivos??[]).map(m=><option key={m.nombre} value={m.nombre}>{m.nombre}</option>)}</SelectField></div>
    {d.subMotivo&&<div className="space-y-3"><div><p className="mb-2 text-xs font-semibold text-slate-600">Detalles opcionales</p><div className="flex flex-wrap gap-2">{chips.map(v=><button key={v} type="button" aria-pressed={d.noAplicaDetalles.includes(v)} onClick={()=>toggleDetalle(v)} className={`rounded-full border px-3 py-1.5 text-xs font-medium ${d.noAplicaDetalles.includes(v)?'border-blue-500 bg-blue-50 text-blue-700':'border-slate-200 bg-white text-slate-600'}`}>{v}</button>)}</div></div><label className="block"><span className="mb-1 block text-xs font-medium text-slate-600">Observación adicional (opcional)</span><textarea value={d.noAplicaObservacion} onChange={e=>c({noAplicaObservacion:e.target.value})} rows={2} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" placeholder="Detalle opcional…"/></label></div>}</div>
    :d.intencion&&<div className="mt-4 grid gap-4 sm:grid-cols-2"><SelectField label="Motivo" value={d.motivo} onChange={v=>c({motivo:v,subMotivo:''})}>{MOTIVOS_MOVIL.map(m=><option key={m.motivo} value={m.motivo}>{m.motivo}</option>)}</SelectField><SelectField label="Submotivo" value={d.subMotivo} onChange={v=>c({subMotivo:v})} disabled={!d.motivo} placeholder="Selecciona submotivo">{sub.map(s=><option key={s} value={s}>{s}</option>)}</SelectField></div>}
  </Panel>
  {baja&&<Panel titulo="Validación de titularidad" icono={<ShieldCheck className="size-4"/>}>
   <div className="grid gap-4 sm:grid-cols-2"><Field label="Token (obligatorio)" value={d.token} inputMode="numeric" disabled={d.tokenNoAplica} onChange={v=>c({token:v.replace(/\D/g,'')})} placeholder="Ingresa el token"/><div className="flex flex-col justify-end"><button type="button" aria-pressed={d.tokenNoAplica} onClick={()=>c({tokenNoAplica:!d.tokenNoAplica,token:'',tokenNoAplicaMotivos:[],retencion:!d.tokenNoAplica?'No aplica':'',resultado:!d.tokenNoAplica?'No aplica':''})} className={`rounded-lg border px-3 py-2 text-sm font-semibold ${d.tokenNoAplica?'border-amber-400 bg-amber-50 text-amber-800':'border-slate-200 bg-white text-slate-600'}`}>{d.tokenNoAplica?'✓ NO APLICA seleccionado':'Marcar NO APLICA'}</button></div></div>
   {d.tokenNoAplica&&<div className="mt-4 space-y-3 rounded-xl border border-amber-200 bg-amber-50/60 p-3"><p className="text-xs font-semibold text-amber-900">Selecciona la razón de no contar con token</p>{TOKEN_REASONS.map(t=><label key={t} className="flex cursor-pointer items-start gap-2 text-sm text-slate-700"><input type="checkbox" checked={d.tokenNoAplicaMotivos.includes(t)} onChange={()=>toggleReason(t)} className="mt-0.5 size-4 accent-blue-600"/><span>{t}</span></label>)}</div>}
   {!d.tokenNoAplica&&!d.token&&<p className="mt-3 text-xs text-amber-700">El token es obligatorio para habilitar la gestión y el cierre.</p>}
  </Panel>}
  {d.intencion&&!noAplicaIntencion&&<Panel titulo="Gestión" icono={<FileText className="size-4"/>}>
   <div className="grid gap-4 sm:grid-cols-2"><Field label="Plan" required value={d.plan} disabled={locked} onChange={v=>c({plan:v})}/><Field label="Ciclo" required value={d.ciclo} disabled={locked} inputMode="numeric" onChange={v=>c({ciclo:v.replace(/\D/g,'')})}/><Field label="Caso ID" required value={d.casoId} disabled={locked} inputMode="numeric" onChange={v=>c({casoId:v.replace(/\D/g,'')})}/></div>
   {locked&&<p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">Completa la validación del token. Si el resultado es No retenido, las herramientas quedan bloqueadas.</p>}
  </Panel>}
  {showTools&&<Panel titulo="Herramientas aplicadas" icono={<Wrench className="size-4"/>}>
   <div className="grid gap-3 sm:grid-cols-2">{TOOLS.map(t=><label key={t} className={`flex cursor-pointer items-start gap-2 rounded-lg border px-3 py-2.5 text-sm ${d.herramientas.includes(t)?'border-blue-300 bg-blue-50 text-blue-800':'border-slate-200 bg-white text-slate-700'}`}><input type="checkbox" checked={d.herramientas.includes(t)} onChange={()=>toggleTool(t)} className="mt-0.5 size-4 accent-blue-600"/><span>{t}</span></label>)}</div>
   {d.herramientas.includes('CAPL MAX')&&<div className="mt-4"><Field label="Plan CAPL MAX (S/)" required value={d.caplMaxPlan} inputMode="decimal" placeholder="Ej. 20.9" onChange={v=>c({caplMaxPlan:v.replace(/[^0-9.]/g,'')})}/></div>}
   {d.herramientas.includes('Ajuste Digital')&&<div className="mt-4 grid gap-4 sm:grid-cols-2"><Field label="Monto del ajuste (S/)" value={d.ajusteMonto} inputMode="decimal" onChange={v=>c({ajusteMonto:v.replace(/[^0-9.]/g,'')})}/><Field label="Monto a pagar (S/)" value={d.ajustePagar} inputMode="decimal" onChange={v=>c({ajustePagar:v.replace(/[^0-9.]/g,'')})}/></div>}
   {d.herramientas.includes('Cambio de Número')&&<div className="mt-4"><Field label="Nuevo número" value={d.nuevoNumero} inputMode="numeric" onChange={v=>c({nuevoNumero:v.replace(/\D/g,'')})}/></div>}
   <div className="mt-4"><Field label="Otra herramienta (opcional)" value={d.herramientaOtro} onChange={v=>c({herramientaOtro:v})}/></div>
  </Panel>}
  {!noAplicaIntencion&&<Panel titulo="Cierre de la gestión" icono={<ShieldCheck className="size-4"/>}>
   {d.tokenNoAplica&&baja?<p className="rounded-lg bg-amber-50 px-3 py-2 text-sm font-medium text-amber-800">Resultado: NO APLICA (por validación de token).</p>:<ChoiceGroup label="Resultado de retención" options={bajaPrepago?['No retenido']:OPCIONES_RETENCION.filter(x=>x!=='No aplica')} value={d.retencion} onChange={v=>c({retencion:v as Retencion,resultado:v,nroOrden:v==='No retenido'?'NO APLICA - CLIENTE NO RETENIDO':d.nroOrden,herramientas:v==='No retenido'?[]:d.herramientas})}/>}
   <div className="mt-4 grid gap-4 sm:grid-cols-2"><Field label="N.º Orden (opcional)" value={d.nroOrden} disabled={d.retencion==='No retenido'||d.tokenNoAplica} placeholder="Si no aplica, se completa automáticamente" onChange={v=>c({nroOrden:v})}/><Field label="Cod. Visor (opcional)" value={d.codVisor} onChange={v=>c({codVisor:v})}/></div>
   {d.retencion==='No retenido'&&<p className="mt-2 text-xs text-amber-700">Las herramientas se bloquearon porque el resultado es No retenido.</p>}
  </Panel>}
 </div>
}
