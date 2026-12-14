import type {Seccion} from '../types'
import {BookOpen,ClipboardList,Clock,Headset,History,Settings} from 'lucide-react'
interface Props{seccion:Seccion;onNavegar:(s:Seccion)=>void;onAbrirHistorial:()=>void;onAbrirAjustes:()=>void;totalHistorial:number}
const TABS=[{id:'tipificaciones',nombre:'Tipificaciones',Icono:ClipboardList},{id:'links',nombre:'Links de herramientas',Icono:BookOpen},{id:'speech',nombre:'Speech',Icono:Clock},{id:'historial',nombre:'Historial',Icono:History}] as const
const iconBtn='relative grid size-9 shrink-0 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900'
export default function Header({seccion,onNavegar,onAbrirHistorial,onAbrirAjustes,totalHistorial}:Props){
 return <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/85 backdrop-blur"><div className="mx-auto flex h-14 w-full max-w-7xl items-center gap-3 px-4 sm:gap-6 sm:px-6">
 <button type="button" onClick={()=>onNavegar('tipificaciones')} className="flex shrink-0 items-center gap-2 font-semibold tracking-tight text-slate-900"><span className="grid size-8 place-items-center rounded-lg bg-blue-600 text-white shadow-sm"><Headset className="size-4"/></span><span className="hidden sm:inline">RetenTool</span></button>
 <nav className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto" aria-label="Secciones">{TABS.map(({id,nombre,Icono})=>{const active=seccion===id;return <button key={id} type="button" onClick={()=>onNavegar(id)} aria-current={active?'page':undefined} className={`relative flex h-14 shrink-0 items-center gap-2 px-3 text-sm font-medium transition-colors ${active?'text-blue-600':'text-slate-500 hover:text-slate-900'}`}><Icono className="size-4"/>{nombre}{id==='historial'&&totalHistorial>0&&<span className="rounded-full bg-blue-50 px-1.5 text-[10px] leading-4 text-blue-700">{totalHistorial}</span>}{active&&<span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-blue-600"/>}</button>})}</nav>
 <div className="flex shrink-0 items-center gap-1"><button type="button" onClick={onAbrirAjustes} title="Configuración visual" aria-label="Abrir configuración visual" className={iconBtn}><Settings className="size-[18px]"/></button></div>
 </div></header>
}
