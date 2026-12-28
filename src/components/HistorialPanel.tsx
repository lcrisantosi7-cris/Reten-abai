import {useMemo,useState} from 'react'
import {Check,Copy,History,Search,Trash2,TrendingUp} from 'lucide-react'
import {copiarAlPortapapeles} from '../lib/clipboard'
import {formatoHora,agruparPorDia} from '../lib/historial'
import type {CategoriaHistorial,EntradaHistorial} from '../types'
interface Props{entradas:EntradaHistorial[];onEliminar:(id:string)=>void;onVaciar:()=>void}
const CATEGORIAS:CategoriaHistorial[]=['Migración a Prepago','Baja Prepago','Baja Postpago','No aplica']
const COLORES:Record<CategoriaHistorial,string>={'Migración a Prepago':'bg-orange-100 text-orange-800 border-orange-200','Baja Prepago':'bg-rose-100 text-rose-800 border-rose-200','Baja Postpago':'bg-red-100 text-red-800 border-red-200','No aplica':'bg-slate-100 text-slate-700 border-slate-200'}
function intencionDe(e:EntradaHistorial):string{return e.intencion??e.texto.match(/Intención: (.+)/)?.[1]??''}
function resultadoDe(e:EntradaHistorial):string{return e.retencion??(e.texto.includes('Resultado: NO APLICA')?'No aplica':e.texto.includes('Resultado: No retenido')?'No retenido':e.texto.includes('Resultado: Retenido')?'Retenido':'')}
function categoriaDe(e:EntradaHistorial):CategoriaHistorial{
 const i=intencionDe(e)
 if(e.categoria==='No aplica')return 'No aplica'
 if(i==='Migración a Prepago')return 'Migración a Prepago'
 if(i==='Baja Prepago')return 'Baja Prepago'
 if(i==='Baja Postpago')return 'Baja Postpago'
 return 'No aplica'
}
export default function HistorialPanel({entradas,onEliminar,onVaciar}:Props){
 const [busqueda,setBusqueda]=useState('')
 const [filtro,setFiltro]=useState<'todos'|CategoriaHistorial>('todos')
 const [abierto,setAbierto]=useState<string|null>(null)
 const [copiado,setCopiado]=useState<string|null>(null)
 const [confirmando,setConfirmando]=useState(false)
 const metricas=useMemo(()=>CATEGORIAS.map(intencion=>{
  const llamadas=entradas.filter(e=>intencion==='No aplica'?categoriaDe(e)==='No aplica':categoriaDe(e)===intencion)
  const retenidas=llamadas.filter(e=>resultadoDe(e)==='Retenido').length
  const noRetenidas=llamadas.filter(e=>resultadoDe(e)==='No retenido').length
  const noAplica=llamadas.filter(e=>resultadoDe(e)==='No aplica').length
  const totalCategoria=llamadas.length
  const base=retenidas+noRetenidas
  const porcentaje=intencion==='No aplica'||intencion==='Baja Prepago'?(entradas.length?totalCategoria/entradas.length*100:0):(base?retenidas/base*100:0)
  return {intencion,llamadas,retenidas,noRetenidas,noAplica,total:totalCategoria,base,porcentaje}
 }),[entradas])
 const total=entradas.length
 const filtradas=useMemo(()=>entradas.filter(e=>(filtro==='todos'||categoriaDe(e)===filtro)&&(e.resumen+' '+e.texto).toLowerCase().includes(busqueda.toLowerCase())),[entradas,filtro,busqueda])
 const grupos=useMemo(()=>agruparPorDia(filtradas),[filtradas])
 async function copiar(e:EntradaHistorial){if(await copiarAlPortapapeles(e.texto)){setCopiado(e.id);window.setTimeout(()=>setCopiado(v=>v===e.id?null:v),1600)}}
 return <div className="animate-fade-up space-y-5">
  <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between"><div><h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-slate-950"><History className="size-6 text-blue-600"/>Historial</h1><p className="mt-1 text-sm text-slate-500">Resumen de llamadas registradas al copiar una plantilla.</p></div>{total>0&&<button type="button" onClick={()=>setConfirmando(true)} className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600"><Trash2 className="size-4"/>Vaciar historial</button>}</div>
  <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"><div className="mb-4 flex flex-wrap items-center justify-between gap-2"><div><h2 className="flex items-center gap-2 text-sm font-semibold text-slate-800"><TrendingUp className="size-4 text-blue-600"/>Estadísticas de llamadas</h2><p className="mt-1 text-xs text-slate-500">Retención en migración y baja postpago. Baja prepago y No aplica se contabilizan por separado.</p></div><span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">Total: {total}</span></div>
   <div className="grid gap-3 sm:grid-cols-2">{metricas.map(m=>{const color=m.intencion==='Migración a Prepago'?'bg-orange-500':m.intencion==='Baja Prepago'?'bg-rose-500':m.intencion==='Baja Postpago'?'bg-red-500':'bg-slate-500';const label=m.intencion==='No aplica'||m.intencion==='Baja Prepago'?'Del total de llamadas':'Tasa de retención';return <article key={m.intencion} className="rounded-xl border border-slate-200 bg-slate-50 p-4"><div className="flex items-center justify-between gap-2"><p className="text-sm font-semibold text-slate-800">{m.intencion}</p><span className={`rounded-full border px-2.5 py-1 text-xs font-bold ${COLORES[m.intencion]}`}>{m.porcentaje.toFixed(1)}%</span></div><div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-200"><div className={`h-full rounded-full transition-all ${color}`} style={{width:`${Math.min(100,m.porcentaje)}%`}}/></div><div className="mt-3 grid grid-cols-3 gap-2 text-center"><div><p className="text-lg font-bold tabular-nums text-slate-900">{m.total}</p><p className="text-[11px] text-slate-500">Llamadas</p></div><div><p className="text-lg font-bold tabular-nums text-emerald-700">{m.retenidas}</p><p className="text-[11px] text-slate-500">Retenidas</p></div><div><p className="text-lg font-bold tabular-nums text-red-600">{m.intencion==='No aplica'?m.noAplica:m.noRetenidas}</p><p className="text-[11px] text-slate-500">{m.intencion==='No aplica'?'No aplica':'No retenidas'}</p></div></div><p className="mt-2 text-xs text-slate-500">{label} · {m.intencion==='No aplica'||m.intencion==='Baja Prepago'?`${m.total} de ${total} llamadas`:`${m.retenidas} retenidas de ${m.base} gestiones`}</p></article>})}</div>
  </section>
  <section className="space-y-3"><div className="flex flex-col gap-3 sm:flex-row"><label className="relative min-w-0 flex-1"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"/><input value={busqueda} onChange={e=>setBusqueda(e.target.value)} placeholder="Buscar nombre, ANI o contenido…" className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500"/></label><select value={filtro} onChange={e=>setFiltro(e.target.value as 'todos'|CategoriaHistorial)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"><option value="todos">Todas las categorías</option>{CATEGORIAS.map(c=><option key={c} value={c}>{c}</option>)}</select></div>
   {grupos.length===0?<div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-14 text-center text-sm text-slate-400">{total?'No hay resultados para tu búsqueda.':'Aún no hay llamadas registradas. Copia una plantilla desde Tipificaciones para que aparezca aquí.'}</div>:grupos.map(g=><section key={g.clave} className="space-y-2"><h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">{g.etiqueta} · {g.entradas.length}</h3>{g.entradas.map(e=>{const cat=categoriaDe(e),expanded=abierto===e.id;return <article key={e.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white"><button type="button" onClick={()=>setAbierto(expanded?null:e.id)} className="flex w-full flex-wrap items-center gap-3 px-4 py-3 text-left"><span className="font-mono text-xs text-slate-500">{formatoHora(e.fecha)}</span><span className={`rounded-full border px-2 py-1 text-[11px] font-semibold ${COLORES[cat]}`}>{cat}</span><span className="min-w-0 flex-1 truncate text-sm text-slate-700">{e.resumen||'Sin nombre / ANI'}</span><span className="text-xs text-slate-400">{expanded?'Cerrar':'Ver detalle'}</span></button>{expanded&&<div className="border-t border-slate-100 p-3"><pre className="max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-slate-50 p-3 font-mono text-xs leading-5 text-slate-800">{e.texto}</pre><div className="mt-3 flex gap-2"><button type="button" onClick={()=>copiar(e)} className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white">{copiado===e.id?<><Check className="size-4"/>Copiada</>:<><Copy className="size-4"/>Copiar de nuevo</>}</button><button type="button" onClick={()=>onEliminar(e.id)} aria-label="Eliminar llamada" className="rounded-lg border border-slate-200 px-3 py-2 text-slate-500 hover:bg-red-50 hover:text-red-600"><Trash2 className="size-4"/></button></div></div>}</article>})}</section>)}
  </section>
  {confirmando&&<div className="rounded-xl border border-red-200 bg-red-50 p-4"><p className="text-sm font-semibold text-red-900">¿Vaciar todo el historial?</p><p className="mt-1 text-xs text-red-700">Se eliminarán las llamadas guardadas en este navegador.</p><div className="mt-3 flex justify-end gap-2"><button type="button" onClick={()=>setConfirmando(false)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm">Cancelar</button><button type="button" onClick={()=>{onVaciar();setConfirmando(false)}} className="rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white">Sí, vaciar</button></div></div>}
 </div>
}
