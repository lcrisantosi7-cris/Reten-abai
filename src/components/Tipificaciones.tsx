import {useMemo,useState} from 'react'
import type {Dispatch,SetStateAction} from 'react'
import {Eraser} from 'lucide-react'
import {generarPlantillaGeneral,tieneDatos} from '../lib/plantillas'
import {DATOS_GENERAL_INICIAL} from '../types'
import type {CategoriaHistorial,DatosGeneral,EntradaHistorial} from '../types'
import ConfirmDialog from './ConfirmDialog'
import FormGeneral from './FormGeneral'
import Preview from './Preview'
interface Props{general:DatosGeneral;setGeneral:Dispatch<SetStateAction<DatosGeneral>>;onCopiada:(e:Omit<EntradaHistorial,'id'|'fecha'>)=>void}
export default function Tipificaciones({general,setGeneral,onCopiada}:Props){
 const [confirmando,setConfirmando]=useState(false)
 const texto=useMemo(()=>generarPlantillaGeneral(general),[general])
 const hayDatos=tieneDatos(general)
 const resumen=[general.nombre.trim(),general.ani.trim(),general.intencion].filter(Boolean).join(' · ')
 const categoria:CategoriaHistorial=general.intencion==='No aplica'||(general.intencion==='Baja Postpago'&&general.tokenNoAplica)?'No aplica':general.retencion==='Retenido'?'Retenido':general.retencion==='No retenido'?'Baja Postpago':general.intencion==='Baja Postpago'?'Baja Postpago':'No aplica'
 return <div className="animate-fade-up space-y-5">
 <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><h1 className="text-2xl font-semibold tracking-tight text-slate-950">Tipificaciones</h1><p className="mt-1 text-sm text-slate-500">Completa los datos de la llamada y genera la plantilla automáticamente.</p></div><button type="button" disabled={!hayDatos} onClick={()=>setConfirmando(true)} className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"><Eraser className="size-4"/>Limpiar campos</button></div>
 <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]"><FormGeneral datos={general} onChange={c=>setGeneral(p=>({...p,...c}))}/><div className="lg:sticky lg:top-20"><Preview titulo="Plantilla de tipificación" texto={texto} onCopiada={()=>onCopiada({modalidad:'general',texto,resumen,categoria,intencion:general.intencion,retencion:general.retencion,huella:JSON.stringify(general)})}/></div></div>
 <ConfirmDialog abierto={confirmando} titulo="¿Limpiar los campos?" mensaje="Se borrará toda la información de la tipificación actual." textoConfirmar="Sí, limpiar" onConfirmar={()=>{setGeneral(DATOS_GENERAL_INICIAL);setConfirmando(false)}} onCancelar={()=>setConfirmando(false)}/>
 </div>
}
