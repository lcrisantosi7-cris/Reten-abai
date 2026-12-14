import { useState } from 'react'
import AjustesPanel from './components/AjustesPanel'
import Header from './components/Header'
import HistorialPanel from './components/HistorialPanel'
import Tipificaciones from './components/Tipificaciones'
import LinksHerramientas from './components/LinksHerramientas'
import Speech from './components/Speech'
import { useAjustes } from './hooks/useAjustes'
import { useHistorial } from './hooks/useHistorial'
import { AJUSTES_INICIALES, DATOS_GENERAL_INICIAL } from './types'
import type { DatosGeneral, Seccion } from './types'
type Panel = 'ajustes' | 'historial' | null
export default function App() {
 const [seccion,setSeccion]=useState<Seccion>('tipificaciones')
 const [general,setGeneral]=useState<DatosGeneral>(DATOS_GENERAL_INICIAL)
 const [panel,setPanel]=useState<Panel>(null)
 const [ajustes,setAjustes]=useAjustes()
 const historial=useHistorial()
 return <div className="min-h-screen bg-slate-50 text-slate-900">
  <Header seccion={seccion} onNavegar={setSeccion} onAbrirHistorial={()=>setPanel('historial')} onAbrirAjustes={()=>setPanel('ajustes')} totalHistorial={historial.entradas.length}/>
  <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
   {seccion==='tipificaciones'&&<Tipificaciones general={general} setGeneral={setGeneral} onCopiada={historial.agregar}/>}
   {seccion==='links'&&<LinksHerramientas/>}
   {seccion==='speech'&&<Speech/>}
  </main>
  {panel==='ajustes'&&<AjustesPanel ajustes={ajustes} onChange={c=>setAjustes(p=>({...p,...c}))} onRestablecer={()=>setAjustes(AJUSTES_INICIALES)} onCerrar={()=>setPanel(null)}/>}
  {panel==='historial'&&<HistorialPanel entradas={historial.entradas} onEliminar={historial.eliminar} onVaciar={historial.vaciar} onCerrar={()=>setPanel(null)}/>}
 </div>
}