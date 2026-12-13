import { useEffect, useMemo, useRef, useState } from 'react'
import { Bot, Check, Copy, MessageCircle, RotateCcw, Send, Sparkles, User, WandSparkles, MessageSquareText, GraduationCap, LoaderCircle } from 'lucide-react'
import { copiarAlPortapapeles } from '../lib/clipboard'

type Contexto = 'inicio' | 'antigua' | 'maximo' | 'adicional' | 'motivos'
type Modo = 'asesor' | 'speech' | 'objeciones' | 'simulador'
type Mensaje = { id: string; rol: 'assistant' | 'user'; texto: string; fecha: string }
type EstadoApi = 'comprobando' | 'conectado' | 'error'
const CLAVE = 'retentool:copiloto:gemini:v2'
const modos: { id: Modo; label: string; icon: typeof Bot }[] = [
  { id: 'asesor', label: 'Asesor', icon: Bot }, { id: 'speech', label: 'Speech', icon: WandSparkles },
  { id: 'objeciones', label: 'Objeciones', icon: MessageSquareText }, { id: 'simulador', label: 'Practicar', icon: GraduationCap },
]
const sugerencias: Record<Contexto, string[]> = {
  inicio: ['Analiza un cliente que quiere cancelar por precio', '¿Cómo respondo si no acepta la REPO?', 'Ayúdame a preparar un speech empático'],
  antigua: ['¿Cuándo aplica REPO?', 'Mi cliente no acepta REPO', '¿Se pueden combinar las ofertas?'],
  maximo: ['¿Aplica REPO en Plan Máximo?', '¿Qué es CAPL Upsell?', 'Cliente solicita pagar menos'],
  adicional: ['¿Cuál es la primera oferta?', 'No acepta el descuento de S/5', '¿Qué debo informar si no acepta?'],
  motivos: ['Cliente reporta avería', 'Cliente reclama facturación', 'Menciona incremento de precio'],
}

export default function AsistenteRetenciones({ contexto = 'inicio' }: { contexto?: Contexto }) {
  const [mensajes, setMensajes] = useState<Mensaje[]>(() => { try { return JSON.parse(localStorage.getItem(`${CLAVE}:${contexto}`) || '[]') as Mensaje[] } catch { return [] } })
  const [entrada, setEntrada] = useState(''); const [copiado, setCopiado] = useState<string | null>(null)
  const [cargando, setCargando] = useState(false); const [modo, setModo] = useState<Modo>('asesor'); const [error, setError] = useState('')
  const [estadoApi, setEstadoApi] = useState<EstadoApi>('comprobando'); const [estadoDetalle, setEstadoDetalle] = useState('Verificando conexión con Gemini…'); const [claveCargada, setClaveCargada] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null); const clave = useMemo(() => `${CLAVE}:${contexto}`, [contexto])
  useEffect(() => { try { setMensajes(JSON.parse(localStorage.getItem(clave) || '[]') as Mensaje[]) } catch { setMensajes([]) } setClaveCargada(clave) }, [clave])
  useEffect(() => { if (claveCargada !== clave) return; try { localStorage.setItem(clave, JSON.stringify(mensajes.slice(-40))) } catch { /* almacenamiento opcional */ } }, [clave, claveCargada, mensajes])
  useEffect(() => { let activo = true; setEstadoApi('comprobando'); setEstadoDetalle('Verificando conexión con Gemini…'); fetch('/api/copilot', { method: 'GET', cache: 'no-store' }).then(async (r) => { const d = await r.json() as { ok?: boolean; model?: string; error?: string }; if (!activo) return; if (r.ok && d.ok) { setEstadoApi('conectado'); setEstadoDetalle('Gemini disponible · ' + (d.model || 'modelo activo')) } else { setEstadoApi('error'); setEstadoDetalle(d.error || 'No se pudo conectar con Gemini.') } }).catch(() => { if (activo) { setEstadoApi('error'); setEstadoDetalle('No se encontró /api/copilot. Verifica el deployment de Vercel.') } }); return () => { activo = false } }, [])
  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' }) }, [mensajes, cargando])
  async function enviar(texto = entrada) {
    const pregunta = texto.trim(); if (!pregunta || cargando) return
    const usuario: Mensaje = { id: crypto.randomUUID(), rol: 'user', texto: pregunta, fecha: new Date().toISOString() }
    const conversacion = [...mensajes, usuario].slice(-12); setMensajes((prev) => [...prev, usuario]); setEntrada(''); setError(''); setCargando(true)
    try {
      const response = await fetch('/api/copilot', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ context: contexto, mode: modo, messages: conversacion.map((m) => ({ role: m.rol, text: m.texto })) }) })
      const data = await response.json() as { answer?: string; error?: string }
      if (!response.ok || !data.answer) throw new Error(data.error || 'No se pudo conectar con el copiloto.')
      setMensajes((prev) => [...prev, { id: crypto.randomUUID(), rol: 'assistant', texto: data.answer!, fecha: new Date().toISOString() }])
    } catch (err) { setError(err instanceof Error ? err.message : 'Ocurrió un error al consultar Gemini.') } finally { setCargando(false) }
  }
  async function copiar(id: string, texto: string) { if (await copiarAlPortapapeles(texto)) { setCopiado(id); window.setTimeout(() => setCopiado(null), 1400) } }
  function reiniciar() { setMensajes([]); setError(''); try { localStorage.removeItem(clave) } catch { /* almacenamiento opcional */ } }
  return (
    <section className="overflow-hidden rounded-2xl border border-blue-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-blue-100 bg-gradient-to-r from-blue-50 to-white px-4 py-3 sm:px-5">
        <div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-blue-600 text-white"><Bot className="size-5" /></span><div><h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">Copiloto IA de retenciones <Sparkles className="size-3.5 text-blue-500" /></h3><p className="flex items-center gap-1.5 text-xs text-slate-500"><span className={`size-1.5 rounded-full ${estadoApi === 'conectado' ? 'bg-emerald-500' : estadoApi === 'error' ? 'bg-red-500' : 'animate-pulse bg-amber-400'}`} />{estadoDetalle}</p></div></div>
        <div className="flex gap-2"><button type="button" onClick={() => { setEstadoApi('comprobando'); fetch('/api/copilot', { method: 'GET', cache: 'no-store' }).then(async r => { const d = await r.json() as { ok?: boolean; model?: string; error?: string }; setEstadoApi(r.ok && d.ok ? 'conectado' : 'error'); setEstadoDetalle(d.error || (d.model ? 'Gemini disponible · ' + d.model : 'No se pudo conectar con Gemini.')) }).catch(() => { setEstadoApi('error'); setEstadoDetalle('No se encontró /api/copilot.') }) }} title="Comprobar conexión con Gemini" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"><Sparkles className="size-3.5" /><span className="hidden sm:inline">Probar IA</span></button><button type="button" onClick={reiniciar} title="Nueva conversación" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"><RotateCcw className="size-3.5" /><span className="hidden sm:inline">Nuevo chat</span></button></div>
      </div>
      <div className="flex flex-wrap gap-1.5 border-b border-slate-100 px-3 py-2.5 sm:px-4">{modos.map(({ id, label, icon: Icon }) => <button key={id} type="button" onClick={() => setModo(id)} className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${modo === id ? 'bg-blue-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}><Icon className="size-3.5" />{label}</button>)}</div>
      <div ref={scrollRef} className="max-h-[430px] min-h-[190px] space-y-3 overflow-y-auto p-4" aria-live="polite">
        {mensajes.length === 0 ? <div className="py-4 text-center"><MessageCircle className="mx-auto size-7 text-blue-300" /><p className="mt-2 text-sm font-semibold text-slate-700">{modo === 'simulador' ? 'Practiquemos una llamada' : modo === 'speech' ? 'Prepara tu speech' : modo === 'objeciones' ? 'Trabajemos una objeción' : '¿Qué necesitas resolver?'}</p><p className="mt-1 text-xs text-slate-500">Respuestas basadas en el Mix cargado en Reten-Abai.</p></div> : mensajes.map((m) => <div key={m.id} className={`flex gap-2 ${m.rol === 'user' ? 'justify-end' : 'justify-start'}`}>
          {m.rol === 'assistant' && <span className="mt-1 grid size-7 shrink-0 place-items-center rounded-lg bg-blue-100 text-blue-700"><Bot className="size-4" /></span>}
          <div className={`max-w-[90%] rounded-2xl px-3 py-2.5 text-sm leading-relaxed ${m.rol === 'user' ? 'rounded-br-md bg-blue-600 text-white' : 'rounded-bl-md bg-slate-100 text-slate-700'}`}><p className="whitespace-pre-wrap">{m.texto}</p>{m.rol === 'assistant' && <button type="button" onClick={() => copiar(m.id, m.texto)} className="mt-2 inline-flex items-center gap-1 text-xs text-blue-700 hover:underline">{copiado === m.id ? <Check className="size-3" /> : <Copy className="size-3" />}{copiado === m.id ? 'Copiado' : 'Copiar respuesta'}</button>}</div>
          {m.rol === 'user' && <span className="mt-1 grid size-7 shrink-0 place-items-center rounded-lg bg-slate-200 text-slate-600"><User className="size-4" /></span>}
        </div>)}
        {cargando && <div className="flex items-center gap-2 pl-9 text-xs text-slate-400"><LoaderCircle className="size-3.5 animate-spin" /> Gemini está analizando el Mix y tu consulta…</div>}
        {error && <div role="alert" className="ml-9 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">{error} <button type="button" onClick={() => enviar(mensajes.filter((m) => m.rol === 'user').at(-1)?.texto || '')} className="ml-1 font-semibold underline">Reintentar</button></div>}
      </div>
      {mensajes.length === 0 && <div className="flex flex-wrap gap-2 px-4 pb-3">{sugerencias[contexto].map((s) => <button key={s} type="button" onClick={() => enviar(s)} className="rounded-full border border-blue-100 bg-blue-50/70 px-3 py-1.5 text-xs font-medium text-blue-700 transition hover:border-blue-300 hover:bg-blue-100">{s}</button>)}</div>}
      <form onSubmit={(e) => { e.preventDefault(); enviar() }} className="flex gap-2 border-t border-slate-100 p-3 sm:p-4"><input value={entrada} onChange={(e) => setEntrada(e.target.value)} maxLength={2500} placeholder={modo === 'simulador' ? 'Responde al cliente simulado…' : 'Describe el caso sin datos personales…'} className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15" /><button type="submit" disabled={!entrada.trim() || cargando} aria-label="Enviar consulta" className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-600 text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"><Send className="size-4" /></button></form>
      <p className="border-t border-slate-100 px-4 py-2 text-[10px] leading-relaxed text-slate-400">Gemini procesa el texto enviado junto con el Mix comercial. No ingreses ANI, DNI, teléfonos, nombres completos ni datos identificables. Verifica siempre el lineamiento vigente.</p>
    </section>
  )
}