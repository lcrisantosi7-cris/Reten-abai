import {useMemo,useState} from 'react'
import {Check,Copy,History,Search,Trash2} from 'lucide-react'
import {copiarAlPortapapeles} from '../lib/clipboard'
import {formatoHora,agruparPorDia} from '../lib/historial'
import type {CategoriaHistorial,EntradaHistorial} from '../types'
import ConfirmDialog from './ConfirmDialog'
interface Props{entradas:EntradaHistorial[];onEliminar:(id:string)=>void;onVaciar:()=>void}
const CATEGORIAS:CategoriaHistorial[]=['Retenido','Baja Postpago','No aplica']
function categoriaDe(e:EntradaHistorial):CategoriaHistorial{
 if(e.categoria)return e.categoria
 const t=e.texto.toLowerCase()
 if(t.includes('resultado: no aplica'))return 'No aplica'
 if(t.includes('resultado: retenido'))return 'Retenido'
 if(t.includes('resultado: no retenido')||t.includes('no aplica - cliente no retenido'))return 'Baja Postpago'
 return 'No aplica'
}
export default function HistorialPanel({entradas,onEliminar,onVaciar}:Props){
 const [busqueda,setBusqueda]=useState('')
 const [filtro,setFiltro]=useState<'todos'|CategoriaHistorial>('todos')
 const [abierto,setAbierto]=useState<string|null>(null)
 const [copiado,setCopiado]=useState<string|null>(null)
 const [confirmando,setConfirmando]=useState(false)
 const metricas=useMemo(()=>['Migración a Prepago','Baja Postpago'].map(intencion=>{
  const llamadas=entradas.filter(e=>(e.intencion??(e.texto.match(/Intención: (.+)/)?.[1]??''))===intencion)
  const retenidas=llamadas.filter(e=>(e.retencion??(e.texto.includes('Resultado: Retenido')?'Retenido':e.texto.includes('Resultado: No retenido')?'No retenido':''))==='Retenido').length
  const noRetenidas=llamadas.filter(e=>(e.retencion??(e.texto.includes('Resultado: No retenido')?'No retenido':''))==='No retenido').length
  const total=retenidas+noRetenidas
  const porcentaje=total?retenidas/total*100:0
  return {intencion,total,retenidas,noRetenidas,porcentaje}
 }),[entradas])
 const totalNoAplica=entradas.filter(e=>(e.intencion??(e.texto.match(/Intención: (.+)/)?.[1]??''))==='No aplica'||categoriaDe(e)==='No aplica').length
 const total=entradas.length
 const filtradas=useMemo(()=>entradas.filter(e=>(filtro==='todos'||categoriaDe(e)===filtro)&&(e.resumen+' '+e.texto).toLowerCase().includes(busqueda.toLowerCase())),[entradas,filtro,busqueda])
 const grupos=useMemo(()=>agruparPorDia(filtradas),[filtradas])
 async function copiar(e:EntradaHistorial){if(await copiarAlPortapapeles(e.texto)){setCopiado(e.id);window.setTimeout(()=>setCopiado(v=>v===e.id?null:v),1600)}}
 return <div className="animate-fade-up space-y-5">
  <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between"><div><h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-slate-950"><History className="size-6 text-blue-600"/>Historial</h1><p className="mt-1 text-sm text-slate-500">Resumen de llamadas registradas al copiar una plantilla.</p></div>{total>0&&<button type="button" onClick={()=>setConfirmando(true)} className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600"><Trash2 className="size-4"/>Vaciar historial</button>}</div>
  <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"><div className="mb-4 flex flex-wrap items-center justify-between gap-2"><div><h2 className="text-sm font-semibold text-slate-800">Rendimiento de retención</h2><p className="mt-1 text-xs text-slate-500">El porcentaje se calcula por intención: retenidas ÷ (retenidas + no retenidas).</p></div><span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">Total: {total}</span></div>
   <div className="grid gap-3 md:grid-cols-2">{metricas.map(m=><div key={m.intencion} className="rounded-xl border border-slate-200 bg-slate-50 p-4"><div className="flex items-center justify-between gap-2"><p className="text-sm font-semibold text-slate-800">{m.intencion}</p><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${m.total===0?'bg-slate-200 text-slate-600':m.porcentaje>=66.7?'bg-emerald-100 text-emerald-700':'bg-red-100 text-red-700'}`}>{m.total?m.porcentaje.toFixed(1):'0.0'}%</span></div><div className="mt-3 h-2.5 overflow-hidden rounded-full bg-red-100"><div className="h-full rounded-full bg-emerald-500 transition-all" style={{width:`${m.porcentaje}%`}}/></div><div className="mt-3 grid grid-cols-3 gap-2 text-center"><div><p className="text-lg font-bold tabular-nums text-slate-900">{m.total}</p><p className="text-[11px] text-slate-500">Intenciones</p></div><div><p className="text-lg font-bold tabular-nums text-emerald-700">{m.retenidas}</p><p className="text-[11px] text-slate-500">Retenidas</p></div><div><p className="text-lg font-bold tabular-nums text-red-600">{m.noRetenidas}</p><p className="text-[11px] text-slate-500">No retenidas</p></div></div><p className={`mt-3 text-xs font-medium ${m.total&&m.porcentaje<66.7?'text-red-600':'text-slate-500'}`}>{m.total===0?'Sin gestiones registradas':m.porcentaje<66.7?'Por debajo de la meta de 66.7%':'Meta de 66.7% alcanzada'}</p></div>)}</div>
   <div className="mt-3 flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3"><div><p className="text-sm font-semibold text-slate-700">No aplica</p><p className="text-xs text-slate-500">Se contabiliza aparte; no afecta el porcentaje de retención.</p></div><p className="text-xl font-bold tabular-nums text-slate-700">{totalNoAplica}</p></div>
  </section>
  <section className="space-y-3"><div className="flex flex-col gap-3 sm:flex-row"><label className="relative min-w-0 flex-1"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"/><input value={busqueda} onChange={e=>setBusqueda(e.target.value)} placeholder="Buscar nombre, ANI o contenido…" className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500"/></label><select value={filtro} onChange={e=>setFiltro(e.target.value as 'todos'|CategoriaHistorial)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"><option value="todos">Todas las categorías</option>{CATEGORIAS.map(c=><option key={c} value={c}>{c}</option>)}</select></div>
   {grupos.length===0?<div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-14 text-center text-sm text-slate-400">{total?'No hay resultados para tu búsqueda.':'Aún no hay llamadas registradas. Copia una plantilla desde Tipificaciones para que aparezca aquí.'}</div>:grupos.map(g=><section key={g.clave} className="space-y-2"><h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">{g.etiqueta} · {g.entradas.length}</h3>{g.entradas.map(e=>{const cat=categoriaDe(e),expanded=abierto===e.id;return <article key={e.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white"><button type="button" onClick={()=>setAbierto(expanded?null:e.id)} className="flex w-full flex-wrap items-center gap-3 px-4 py-3 text-left"><span className="font-mono text-xs text-slate-500">{formatoHora(e.fecha)}</span><span className="rounded-full bg-blue-50 px-2 py-1 text-[11px] font-semibold text-blue-700">{cat}</span><span className="min-w-0 flex-1 truncate text-sm text-slate-700">{e.resumen||'Sin nombre / ANI'}</span><span className="text-xs text-slate-400">{expanded?'Cerrar':'Ver detalle'}</span></button>{expanded&&<div className="border-t border-slate-100 p-3"><pre className="max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-slate-50 p-3 font-mono text-xs leading-5 text-slate-800">{e.texto}</pre><div className="mt-3 flex gap-2"><button type="button" onClick={()=>copiar(e)} className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white">{copiado===e.id?<><Check className="size-4"/>Copiada</>:<><Copy className="size-4"/>Copiar de nuevo</>}</button><button type="button" onClick={()=>onEliminar(e.id)} aria-label="Eliminar llamada" className="rounded-lg border border-slate-200 px-3 py-2 text-slate-500 hover:bg-red-50 hover:text-red-600"><Trash2 className="size-4"/></button></div></div>}</article>})}</section>)}
  </section>
  <ConfirmDialog abierto={confirmando} titulo="¿Vaciar el historial?" mensaje="Se eliminarán todas las llamadas guardadas en este navegador." textoConfirmar="Sí, vaciar" onConfirmar={()=>{onVaciar();setConfirmando(false)}} onCancelar={()=>setConfirmando(false)}/>
 </div>
}
