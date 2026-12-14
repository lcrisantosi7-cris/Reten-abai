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
 const conteos=useMemo(()=>CATEGORIAS.map(c=>({categoria:c,total:entradas.filter(e=>categoriaDe(e)===c).length})),[entradas])
 const total=entradas.length
 const filtradas=useMemo(()=>entradas.filter(e=>(filtro==='todos'||categoriaDe(e)===filtro)&&(e.resumen+' '+e.texto).toLowerCase().includes(busqueda.toLowerCase())),[entradas,filtro,busqueda])
 const grupos=useMemo(()=>agruparPorDia(filtradas),[filtradas])
 async function copiar(e:EntradaHistorial){if(await copiarAlPortapapeles(e.texto)){setCopiado(e.id);window.setTimeout(()=>setCopiado(v=>v===e.id?null:v),1600)}}
 return <div className="animate-fade-up space-y-5">
  <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between"><div><h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-slate-950"><History className="size-6 text-blue-600"/>Historial</h1><p className="mt-1 text-sm text-slate-500">Resumen de llamadas registradas al copiar una plantilla.</p></div>{total>0&&<button type="button" onClick={()=>setConfirmando(true)} className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600"><Trash2 className="size-4"/>Vaciar historial</button>}</div>
  <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"><div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h2 className="text-sm font-semibold text-slate-800">Estadísticas de llamadas</h2><span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">Total: {total}</span></div>
   <div className="grid gap-3 sm:grid-cols-3">{conteos.map(({categoria,cantidad,total:count})=><div key={categoria} className="rounded-xl border border-slate-200 bg-slate-50 p-3"><p className="text-xs font-medium text-slate-500">{categoria}</p><p className="mt-1 text-2xl font-semibold tabular-nums text-slate-900">{count}</p><p className="mt-1 text-sm font-semibold text-blue-700">{total?Math.round(count/total*100):0}%</p></div>)}</div>
   <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[420px] text-left text-sm"><thead><tr className="border-b border-slate-200 text-xs text-slate-500"><th className="py-2 font-medium">Categoría</th><th className="py-2 text-right font-medium">Llamadas</th><th className="py-2 text-right font-medium">Porcentaje</th></tr></thead><tbody>{conteos.map(({categoria,total:count})=><tr key={categoria} className="border-b border-slate-100 last:border-0"><td className="py-2.5 font-medium text-slate-700">{categoria}</td><td className="py-2.5 text-right tabular-nums text-slate-700">{count}</td><td className="py-2.5 text-right font-semibold tabular-nums text-slate-900">{total?Math.round(count/total*100):0}%</td></tr>)}</tbody></table></div>
  </section>
  <section className="space-y-3"><div className="flex flex-col gap-3 sm:flex-row"><label className="relative min-w-0 flex-1"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"/><input value={busqueda} onChange={e=>setBusqueda(e.target.value)} placeholder="Buscar nombre, ANI o contenido…" className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500"/></label><select value={filtro} onChange={e=>setFiltro(e.target.value as 'todos'|CategoriaHistorial)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"><option value="todos">Todas las categorías</option>{CATEGORIAS.map(c=><option key={c} value={c}>{c}</option>)}</select></div>
   {grupos.length===0?<div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-14 text-center text-sm text-slate-400">{total?'No hay resultados para tu búsqueda.':'Aún no hay llamadas registradas. Copia una plantilla desde Tipificaciones para que aparezca aquí.'}</div>:grupos.map(g=><section key={g.clave} className="space-y-2"><h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">{g.etiqueta} · {g.entradas.length}</h3>{g.entradas.map(e=>{const cat=categoriaDe(e),expanded=abierto===e.id;return <article key={e.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white"><button type="button" onClick={()=>setAbierto(expanded?null:e.id)} className="flex w-full flex-wrap items-center gap-3 px-4 py-3 text-left"><span className="font-mono text-xs text-slate-500">{formatoHora(e.fecha)}</span><span className="rounded-full bg-blue-50 px-2 py-1 text-[11px] font-semibold text-blue-700">{cat}</span><span className="min-w-0 flex-1 truncate text-sm text-slate-700">{e.resumen||'Sin nombre / ANI'}</span><span className="text-xs text-slate-400">{expanded?'Cerrar':'Ver detalle'}</span></button>{expanded&&<div className="border-t border-slate-100 p-3"><pre className="max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-slate-50 p-3 font-mono text-xs leading-5 text-slate-800">{e.texto}</pre><div className="mt-3 flex gap-2"><button type="button" onClick={()=>copiar(e)} className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white">{copiado===e.id?<><Check className="size-4"/>Copiada</>:<><Copy className="size-4"/>Copiar de nuevo</>}</button><button type="button" onClick={()=>onEliminar(e.id)} aria-label="Eliminar llamada" className="rounded-lg border border-slate-200 px-3 py-2 text-slate-500 hover:bg-red-50 hover:text-red-600"><Trash2 className="size-4"/></button></div></div>}</article>})}</section>)}
  </section>
  <ConfirmDialog abierto={confirmando} titulo="¿Vaciar el historial?" mensaje="Se eliminarán todas las llamadas guardadas en este navegador." textoConfirmar="Sí, vaciar" onConfirmar={()=>{onVaciar();setConfirmando(false)}} onCancelar={()=>setConfirmando(false)}/>
 </div>
}
