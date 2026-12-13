import { useEffect, useRef, useState } from 'react'
import { AlertCircle, Bot, Check, Copy, GraduationCap, LoaderCircle, MessageSquareText, RotateCcw, Send, Sparkles, User, WandSparkles } from 'lucide-react'
import { copiarAlPortapapeles } from '../lib/clipboard'

type Modo = 'asesor' | 'speech' | 'objeciones' | 'simulador'
type Mensaje = { id: string; rol: 'assistant' | 'user'; texto: string; fecha: string }
type EstadoApi = 'comprobando' | 'conectado' | 'error'

const CLAVE = 'retentool:copiloto:gemini:v3'
const modos: { id: Modo; label: string; descripcion: string; icon: typeof Bot }[] = [
  { id: 'asesor', label: 'Asesor', descripcion: 'Analiza el caso y recomienda el siguiente paso.', icon: Bot },
  { id: 'speech', label: 'Preparar speech', descripcion: 'Redacta una respuesta natural y breve.', icon: WandSparkles },
  { id: 'objeciones', label: 'Objeciones', descripcion: 'Responde a una objeción sin salir del Mix.', icon: MessageSquareText },
  { id: 'simulador', label: 'Practicar llamada', descripcion: 'Simula un cliente y evalúa tu respuesta.', icon: GraduationCap },
]
const sugerencias: Record<Modo, string[]> = {
  asesor: ['Cliente quiere cancelar por precio. ¿Qué reviso primero?', '¿Cómo procedo si no acepta la REPO?', 'Cliente tiene permanencia y solicita la baja.'],
  speech: ['Prepara un speech empático para una objeción por precio.', 'Dame una forma natural de ofrecer los 30 GB por 6 meses.', 'Adapta el speech para un cliente molesto por una avería.'],
  objeciones: ['No quiero más gigas, quiero pagar menos.', 'No me interesa quedarme en Movistar.', 'Otra operadora me ofrece un precio menor.'],
  simulador: ['Simula un cliente que quiere cancelar por precio.', 'Practiquemos una objeción por mala señal.', 'Evalúa cómo manejo el rechazo de una oferta.'],
}

async function leerJson<T>(response: Response): Promise<T> {
  const raw = await response.text()
  try { return JSON.parse(raw) as T } catch {
    throw new Error('El servidor respondió algo que no es JSON (HTTP ' + response.status + '). Revisa los Runtime Logs de Vercel.')
  }
}

export default function AsistenteRetenciones() {
  const [mensajes, setMensajes] = useState<Mensaje[]>(() => {
    try { return JSON.parse(localStorage.getItem(CLAVE) || '[]') as Mensaje[] } catch { return [] }
  })
  const [entrada, setEntrada] = useState('')
  const [copiado, setCopiado] = useState<string | null>(null)
  const [cargando, setCargando] = useState(false)
  const [modo, setModo] = useState<Modo>('asesor')
  const [error, setError] = useState('')
  const [estadoApi, setEstadoApi] = useState<EstadoApi>('comprobando')
  const [estadoDetalle, setEstadoDetalle] = useState('Comprobando conexión segura…')
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    try { localStorage.setItem(CLAVE, JSON.stringify(mensajes.slice(-40))) } catch { /* almacenamiento opcional */ }
  }, [mensajes])

  async function probarConexion() {
    setEstadoApi('comprobando')
    setEstadoDetalle('Comprobando conexión con Gemini…')
    try {
      const response = await fetch('/api/copilot', { method: 'GET', cache: 'no-store' })
      const data = await leerJson<{ ok?: boolean; model?: string; error?: string }>(response)
      if (!response.ok || !data.ok) throw new Error(data.error || 'La función respondió HTTP ' + response.status)
      setEstadoApi('conectado')
      setEstadoDetalle('Conectado · ' + (data.model || 'Gemini disponible'))
    } catch (err) {
      setEstadoApi('error')
      setEstadoDetalle(err instanceof Error ? err.message : 'No se pudo conectar con el copiloto.')
    }
  }

  useEffect(() => {
    let activo = true
    fetch('/api/copilot', { method: 'GET', cache: 'no-store' })
      .then(async (response) => {
        const data = await leerJson<{ ok?: boolean; model?: string; error?: string }>(response)
        if (!activo) return
        if (!response.ok || !data.ok) throw new Error(data.error || 'La función respondió HTTP ' + response.status)
        setEstadoApi('conectado')
        setEstadoDetalle('Conectado · ' + (data.model || 'Gemini disponible'))
      })
      .catch((err: unknown) => {
        if (!activo) return
        setEstadoApi('error')
        setEstadoDetalle(err instanceof Error ? err.message : 'No se pudo conectar con el copiloto.')
      })
    return () => { activo = false }
  }, [])
  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' }) }, [mensajes, cargando])

  async function consultar(conversacion: Mensaje[]) {
    if (!conversacion.length || cargando) return
    setCargando(true)
    setError('')
    try {
      const response = await fetch('/api/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          context: 'copiloto-principal',
          mode: modo,
          messages: conversacion.slice(-12).map((m) => ({ role: m.rol, text: m.texto })),
        }),
      })
      const data = await leerJson<{ answer?: string; error?: string }>(response)
      if (!response.ok || !data.answer) throw new Error(data.error || 'No se recibió una respuesta de Gemini.')
      setMensajes((prev) => [...prev, { id: crypto.randomUUID(), rol: 'assistant', texto: data.answer!, fecha: new Date().toISOString() }])
      setEstadoApi('conectado')
      setEstadoDetalle('Conectado · respuesta recibida')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ocurrió un error al consultar Gemini.')
    } finally {
      setCargando(false)
    }
  }

  function enviar(texto = entrada) {
    const pregunta = texto.trim()
    if (!pregunta || cargando) return
    const usuario: Mensaje = { id: crypto.randomUUID(), rol: 'user', texto: pregunta, fecha: new Date().toISOString() }
    const conversacion = [...mensajes, usuario]
    setMensajes(conversacion)
    setEntrada('')
    void consultar(conversacion)
  }

  async function copiar(id: string, texto: string) {
    if (await copiarAlPortapapeles(texto)) {
      setCopiado(id)
      window.setTimeout(() => setCopiado(null), 1400)
    }
  }

  function reiniciar() {
    setMensajes([])
    setError('')
    try { localStorage.removeItem(CLAVE) } catch { /* almacenamiento opcional */ }
  }

  const modoActivo = modos.find((m) => m.id === modo)!

  return (
    <section className="mx-auto max-w-5xl space-y-4">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-700">Asistente de gestión · Gemini</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">Copiloto de retenciones</h1>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">Consulta el Mix, prepara tus respuestas y practica objeciones. El copiloto debe respetar las ofertas y reglas cargadas en RetenTool.</p>
        </div>
        <button type="button" onClick={reiniciar} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
          <RotateCcw className="size-4" /> Nueva conversación
        </button>
      </header>

      <div className="grid gap-3 sm:grid-cols-4">
        {modos.map(({ id, label, descripcion, icon: Icon }) => (
          <button key={id} type="button" onClick={() => setModo(id)} aria-pressed={modo === id}
            className={`rounded-xl border p-3 text-left transition ${modo === id ? 'border-blue-300 bg-blue-50 ring-1 ring-blue-100' : 'border-slate-200 bg-white hover:border-slate-300'}`}>
            <span className={`grid size-8 place-items-center rounded-lg ${modo === id ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'}`}><Icon className="size-4" /></span>
            <span className="mt-2 block text-sm font-semibold text-slate-900">{label}</span>
            <span className="mt-1 block text-xs leading-5 text-slate-500">{descripcion}</span>
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-blue-600 text-white"><Bot className="size-5" /></span>
            <div>
              <p className="text-sm font-semibold text-slate-900">{modoActivo.label}</p>
              <p className="flex items-center gap-1.5 text-xs text-slate-500">
                <span className={`size-1.5 rounded-full ${estadoApi === 'conectado' ? 'bg-emerald-500' : estadoApi === 'error' ? 'bg-red-500' : 'animate-pulse bg-amber-400'}`} />
                {estadoDetalle}
              </p>
            </div>
          </div>
          <button type="button" onClick={() => void probarConexion()} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50">
            <Sparkles className="size-3.5" /> Probar conexión
          </button>
        </div>

        <div ref={scrollRef} className="min-h-[320px] max-h-[560px] space-y-4 overflow-y-auto bg-slate-50/50 p-4 sm:p-5" aria-live="polite">
          {mensajes.length === 0 ? (
            <div className="mx-auto flex min-h-[270px] max-w-xl flex-col items-center justify-center text-center">
              <span className="grid size-12 place-items-center rounded-2xl bg-blue-50 text-blue-600"><Sparkles className="size-6" /></span>
              <h2 className="mt-3 text-base font-semibold text-slate-800">¿Qué está pasando con tu cliente?</h2>
              <p className="mt-1 text-sm text-slate-500">Elige una sugerencia o describe el caso de forma anónima.</p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {sugerencias[modo].map((s) => <button key={s} type="button" onClick={() => enviar(s)} className="rounded-full border border-blue-100 bg-white px-3 py-2 text-xs font-medium text-blue-700 transition hover:border-blue-300 hover:bg-blue-50">{s}</button>)}
              </div>
            </div>
          ) : mensajes.map((m) => (
            <div key={m.id} className={`flex gap-2.5 ${m.rol === 'user' ? 'justify-end' : 'justify-start'}`}>
              {m.rol === 'assistant' && <span className="mt-1 grid size-8 shrink-0 place-items-center rounded-lg bg-blue-100 text-blue-700"><Bot className="size-4" /></span>}
              <div className={`max-w-[88%] rounded-2xl px-3.5 py-3 text-sm leading-6 sm:max-w-[82%] ${m.rol === 'user' ? 'rounded-br-md bg-blue-600 text-white' : 'rounded-bl-md border border-slate-200 bg-white text-slate-700'}`}>
                <p className="whitespace-pre-wrap">{m.texto}</p>
                {m.rol === 'assistant' && <button type="button" onClick={() => void copiar(m.id, m.texto)} className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline">{copiado === m.id ? <Check className="size-3" /> : <Copy className="size-3" />}{copiado === m.id ? 'Copiado' : 'Copiar respuesta'}</button>}
              </div>
              {m.rol === 'user' && <span className="mt-1 grid size-8 shrink-0 place-items-center rounded-lg bg-slate-200 text-slate-600"><User className="size-4" /></span>}
            </div>
          ))}
          {cargando && <div className="flex items-center gap-2 pl-10 text-xs text-slate-500"><LoaderCircle className="size-4 animate-spin text-blue-600" /> Gemini está consultando el Mix…</div>}
          {error && <div role="alert" className="ml-10 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900"><div className="flex items-center gap-1.5 font-semibold"><AlertCircle className="size-3.5" /> No se pudo completar la consulta</div><p className="mt-1">{error}</p><button type="button" onClick={() => void consultar(mensajes)} disabled={cargando || !mensajes.length} className="mt-2 font-semibold underline disabled:opacity-50">Reintentar</button></div>}
        </div>

        <form onSubmit={(e) => { e.preventDefault(); enviar() }} className="flex items-end gap-2 border-t border-slate-100 bg-white p-3 sm:p-4">
          <div className="min-w-0 flex-1">
            <label htmlFor="copiloto-prompt" className="mb-1.5 block text-xs font-semibold text-slate-600">Describe el caso</label>
            <textarea id="copiloto-prompt" value={entrada} onChange={(e) => setEntrada(e.target.value)} maxLength={2500} rows={2}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); enviar() } }}
              placeholder="Ej. Cliente con CF 39.90, tiene permanencia y quiere cancelar porque encontró un plan más barato…"
              className="max-h-36 min-h-11 w-full resize-y rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10" />
            <p className="mt-1 text-[10px] text-slate-400">Enter para enviar · Shift + Enter para nueva línea · Máximo 2,500 caracteres</p>
          </div>
          <button type="submit" disabled={!entrada.trim() || cargando} aria-label="Enviar consulta" className="grid size-11 shrink-0 place-items-center rounded-xl bg-blue-600 text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"><Send className="size-4" /></button>
        </form>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3">
        <p className="text-xs font-semibold text-amber-900">Privacidad y uso responsable</p>
        <p className="mt-1 text-xs leading-5 text-amber-800">No ingreses DNI, ANI, teléfonos, nombres completos ni datos que identifiquen al cliente. Gemini es un apoyo: confirma siempre la oferta, permanencia y lineamiento en los sistemas oficiales antes de comunicarla.</p>
      </div>
    </section>
  )
}
