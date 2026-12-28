import {useMemo,useState} from 'react'
import type {Dispatch,SetStateAction} from 'react'
import {Eraser} from 'lucide-react'
import {generarPlantillaGeneral,tieneDatos} from '../lib/plantillas'
import {DATOS_GENERAL_INICIAL} from '../types'
import type {CategoriaHistorial,DatosGeneral,EntradaHistorial} from '../types'
import FormGeneral from './FormGeneral'
import Preview from './Preview'
interface Props{general:DatosGeneral;setGeneral:Dispatch<SetStateAction<DatosGeneral>>;onCopiada:(e:Omit<EntradaHistorial,'id'|'fecha'>)=>void}
export default function Tipificaciones({general,setGeneral,onCopiada}:Props){
 const [confirmando,setConfirmando]=useState(false)
 const texto=useMemo(()=>generarPlantillaGeneral(general),[general])
 const hayDatos=tieneDatos(general)
 const baja=['Baja Postpago','Baja Prepago'].includes(general.intencion)
 const cierre=general.retencion==='Retenido'||general.retencion==='No retenido'
 const requiereCierre=!!general.intencion&&general.intencion!=='No aplica'&&!(baja&&general.tokenNoAplica)
 const requeridos:[string,string][]=[['Nombre',general.nombre],['ConnID',general.connId],['ANI',general.ani],['NAC',general.nac],['Plan',general.plan],['Ciclo',general.ciclo],['Caso ID',general.casoId]]
 if(general.herramientas.includes('CAPL MAX')&&!general.caplMaxPlan.trim())requeridos.push(['Plan CAPL MAX',general.caplMaxPlan])
 const faltantes=cierre?requeridos.filter(([,v])=>!v.trim()).map(([k])=>k):[]
 const tokenValido=!baja||!!general.token.trim()||general.tokenNoAplica
 const valido=!!general.intencion&&tokenValido&&(!requiereCierre||!!general.retencion)&&(!cierre||faltantes.length===0)
 const resumen=[general.nombre.trim(),general.ani.trim(),general.intencion].filter(Boolean).join(' · ')
 const categoria:CategoriaHistorial=general.intencion==='No aplica'||general.retencion==='No aplica'?'No aplica':general.intencion==='Baja Prepago'?'Baja Prepago':general.intencion==='Baja Postpago'?'Baja Postpago':'Migración a Prepago'
 const bloqueo=!general.intencion?'Selecciona una intención para generar la plantilla.':!tokenValido?'Ingresa el token o marca NO APLICA para continuar.':!general.retencion&&requiereCierre?'Selecciona el resultado de la gestión.':faltantes.length?`Completa los campos obligatorios para cerrar: ${faltantes.join(', ')}.`:'Completa los datos requeridos para continuar.'
 return <div className="animate-fade-up space-y-5">
 <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><h1 className="text-2xl font-semibold tracking-tight text-slate-950">Tipificaciones</h1><p className="mt-1 text-sm text-slate-500">Completa los datos de la llamada y genera la plantilla automáticamente.</p></div></div>
 <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]"><FormGeneral datos={general} onChange={c=>setGeneral(p=>({...p,...c}))}/><div className="space-y-3 lg:sticky lg:top-20"><Preview titulo="Plantilla de tipificación" texto={texto} disabled={!valido} mensajeBloqueo={bloqueo} onCopiada={()=>onCopiada({modalidad:'general',texto,resumen,categoria,intencion:general.intencion,retencion:general.retencion,huella:JSON.stringify(general)})}/></div></div>
 <div className="flex justify-end"><button type="button" disabled={!hayDatos} onClick={()=>setConfirmando(true)} className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"><Eraser className="size-4"/>Limpiar campos</button></div>
 {confirmando&&<div className="rounded-xl border border-red-200 bg-red-50 p-4"><p className="text-sm font-semibold text-red-900">¿Deseas borrar toda la tipificación?</p><p className="mt-1 text-xs text-red-700">Esta acción limpiará los datos ingresados en este formulario.</p><div className="mt-3 flex justify-end gap-2"><button type="button" onClick={()=>setConfirmando(false)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700">Cancelar</button><button type="button" onClick={()=>{setGeneral({...DATOS_GENERAL_INICIAL});setConfirmando(false)}} className="rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white">Sí, limpiar campos</button></div></div>}
 </div>
}
