import { useEffect, useMemo, useState } from 'react'
import { Bot, Check, Copy, MessageCircle, RotateCcw, Send, Sparkles, User } from 'lucide-react'
import { copiarAlPortapapeles } from '../lib/clipboard'

type Contexto = 'inicio' | 'antigua' | 'maximo' | 'adicional' | 'motivos'
type Mensaje = { id: string; rol: 'assistant' | 'user'; texto: string; fecha: string }

const CLAVE = 'retentool:copiloto:v1'
const sugerencias: Record<Contexto, string[]> = {
  inicio: ['¿Cuándo corresponde REPO?', '¿Qué hago si no acepta la oferta?', 'Cliente tiene avería, ¿qué corresponde?'],
  antigua: ['¿Cuándo aplica REPO?', 'Mi cliente no acepta REPO', '¿Se pueden combinar las ofertas?'],
  maximo: ['¿Aplica REPO en Plan Máximo?', '¿Qué es CAPL Upsell?', 'Cliente tiene permanencia'],
  adicional: ['¿Cuál es la primera oferta?', 'No acepta el descuento de S/5', '¿Qué debo informar si no acepta?'],
  motivos: ['Cliente reporta avería', 'Cliente reclama facturación', 'Menciona incremento de precio'],
}

function responder(pregunta: string, contexto: Contexto): string {
  const q = pregunta.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  if (q.includes('combinar') || q.includes('juntar')) return 'No. El Mix indica que las ofertas no se combinan; preséntalas por separado y respeta el orden que corresponda al caso.'
  if (q.includes('permanencia')) return contexto === 'adicional'
    ? 'En planes adicionales o Porta con permanencia, la primera opción es ofrecer S/5 de descuento durante 6 meses. Si no acepta, puedes pasar a las herramientas del cuadro e informar la penalidad según lineamientos.'
    : 'Si el cliente cuenta con permanencia, procede según el lineamiento vigente. No prometas exoneraciones ni condiciones que no estén confirmadas en el Mix.'
  if (q.includes('averia') || q.includes('navegacion') || q.includes('senal') || q.includes('internet')) return 'Para averías o problemas de navegación, internet o señal, el Mix indica brindar el reseteo como acompañamiento. Valida primero el inconveniente y acompaña al cliente; no reemplaces el procedimiento técnico por un descuento.'
  if (q.includes('factur') || q.includes('reclamo')) return 'Para facturación o reclamo no solucionado, el Mix indica brindar un ajuste. Revisa el caso y aplica el procedimiento vigente antes de ofrecer otras alternativas.'
  if (q.includes('incremento') || q.includes('precio') || q.includes('ip')) return 'Ante incremento de precio (IP), discúlpate y ofrece migrar al plan inicial antes del incremento o a uno similar. Si no desea, puedes ofrecer el Mix por cargo de origen. Si menciona IP explícitamente, el flujo indica speech disuasivo; luego descuento de S/2 o S/3 y recién después el Mix.'
  if (q.includes('mudanza') || q.includes('viaje')) return 'Para mudanza o viaje, el Mix indica brindar suspensión temporal como última opción.'
  if (q.includes('hostigamiento') || q.includes('llamadas')) return 'Si solicita baja o migración por hostigamiento telefónico u otro motivo, el Mix indica gestionar el cambio de número.'
  if (q.includes('no acepta') && contexto === 'adicional' && q.includes('repo')) return 'En adicional/Porta, la oferta del cuadro es REPO + 20% de descuento por 6 meses. Si no acepta la REPO, corresponde ofrecer únicamente el descuento de S/5 por 6 meses. No combines herramientas y comunica la penalidad según lineamientos si tiene permanencia.'\n  if (q.includes('no acepta') && (q.includes('repo') || contexto === 'antigua')) return 'Si es parrilla antigua y el cargo fijo coincide con un CF de Plan Máximo, corresponde ofrecer REPO y luego seguir con las ofertas disponibles para ese rango si no acepta. Si el CF no coincide, no corresponde REPO: utiliza bonos o descuentos manuales del rango. No combines ofertas.'
  if (q.includes('repo') && (q.includes('cuando') || q.includes('aplica') || q.includes('corresponde'))) return 'REPO aplica para clientes con parrilla antigua únicamente cuando el cargo fijo actual coincide con un cargo fijo de la nueva parrilla Plan Máximo. Si no coincide, no aplica REPO ni bonos automáticos asociados a ella.'
  if (q.includes('plan maximo') || q.includes('plan máximo')) return 'Si el cliente ya tiene la parrilla nueva Plan Máximo, no corresponde REPO: se ofrecen únicamente las ofertas 1, 2 y 3. Los bonos de S/25.90 a S/39.90 indicados en la parrilla son beneficios automáticos incluidos en el plan.'
  if (q.includes('adicional') || q.includes('porta') || q.includes('s/5') || q.includes('5 soles')) return 'Para planes adicionales y Porta con permanencia, ofrece primero S/5 de descuento durante 6 meses. Si no acepta, utiliza las herramientas específicas de su fila (por ejemplo, los casos de CF 39.90, 42.90, 49.90 o 52.90) y comunica la penalidad según lineamientos.'
  if (q.includes('upsell') || q.includes('mas gigas') || q.includes('más gigas')) return 'El Mix permite CAPL Upsell cuando el cliente solicita mayores beneficios o más gigas. El plan sale con el descuento correspondiente. Confirma que la opción esté permitida en el Mix vigente.'
  if (q.includes('20.90') || q.includes('ultima opcion') || q.includes('última opción')) return 'El plan de S/20.90 con 4GB + bono manual de 30GB por 6 meses figura como última opción para todos los motivos. No lo presentes antes de agotar las alternativas que correspondan.'
  if (q.includes('hola') || q.includes('ayuda') || q.includes('que puedes')) return 'Soy tu copiloto de retenciones. Puedo ayudarte a interpretar el Mix, ordenar las ofertas, preparar un speech y recordar las herramientas según el motivo. Dime el cargo fijo, tipo de plan y motivo del cliente (sin compartir datos personales).'
  return 'Con la información del Mix que tenemos cargada no puedo confirmar esa condición con seguridad. Dime si es parrilla antigua, Plan Máximo o adicional/Porta y cuál es el motivo. Evitaré inventar ofertas: cuando una condición no aparece en el documento, te indicaré que debes validarla con el lineamiento vigente.'
}

export default function AsistenteRetenciones({ contexto = 'inicio' }: { contexto?: Contexto }) {
  const [mensajes, setMensajes] = useState<Mensaje[]>(() => {\n    try { return JSON.parse(localStorage.getItem(`${CLAVE}:${contexto}`) || '[]') as Mensaje[] } catch { return [] }\n  })
  const [entrada, setEntrada] = useState('')
  const [copiado, setCopiado] = useState<string | null>(null)
  const [cargando, setCargando] = useState(false)
  const clave = useMemo(() => `${CLAVE}:${contexto}`, [contexto])

  useEffect(() => {
    try {
      const guardados = JSON.parse(localStorage.getItem(clave) || '[]') as Mensaje[]
      setMensajes(guardados)
    } catch { setMensajes([]) }
  }, [clave])

  useEffect(() => {
    try { localStorage.setItem(clave, JSON.stringify(mensajes.slice(-40))) } catch { /* almacenamiento opcional */ }
  }, [clave, mensajes])

  function enviar(texto = entrada) {
    const pregunta = texto.trim()
    if (!pregunta || cargando) return
    const ahora = new Date().toISOString()
    const usuario: Mensaje = { id: crypto.randomUUID(), rol: 'user', texto: pregunta, fecha: ahora }
    setMensajes(prev => [...prev, usuario])
    setEntrada('')
    setCargando(true)
    window.setTimeout(() => {
      const respuesta: Mensaje = { id: crypto.randomUUID(), rol: 'assistant', texto: responder(pregunta, contexto), fecha: new Date().toISOString() }
      setMensajes(prev => [...prev, respuesta])
      setCargando(false)
    }, 180)
  }

  async function copiar(id: string, texto: string) {
    if (await copiarAlPortapapeles(texto)) {
      setCopiado(id)
      window.setTimeout(() => setCopiado(null), 1400)
    }
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-blue-200 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-blue-100 bg-gradient-to-r from-blue-50 to-white px-4 py-3 sm:px-5">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-blue-600 text-white"><Bot className="size-5" /></span>
          <div><h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">Copiloto de retenciones <Sparkles className="size-3.5 text-blue-500" /></h3><p className="text-xs text-slate-500">Asistencia basada en tu Mix de herramientas</p></div>
        </div>
        <button type="button" onClick={() => setMensajes([])} title="Nueva conversación" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"><RotateCcw className="size-3.5" /><span className="hidden sm:inline">Reiniciar</span></button>
      </div>
      <div className="max-h-[390px] min-h-[170px] space-y-3 overflow-y-auto p-4" aria-live="polite">
        {mensajes.length === 0 ? <div className="py-3 text-center"><MessageCircle className="mx-auto size-7 text-blue-300" /><p className="mt-2 text-sm font-semibold text-slate-700">¿Qué necesitas resolver?</p><p className="mt-1 text-xs text-slate-500">Pregunta por REPO, CAPL, descuentos, motivos o speeches.</p></div> : mensajes.map(m => <div key={m.id} className={`flex gap-2 ${m.rol === 'user' ? 'justify-end' : 'justify-start'}`}>
          {m.rol === 'assistant' && <span className="mt-1 grid size-7 shrink-0 place-items-center rounded-lg bg-blue-100 text-blue-700"><Bot className="size-4" /></span>}
          <div className={`max-w-[88%] rounded-2xl px-3 py-2.5 text-sm leading-relaxed ${m.rol === 'user' ? 'rounded-br-md bg-blue-600 text-white' : 'rounded-bl-md bg-slate-100 text-slate-700'}`}><p className="whitespace-pre-wrap">{m.texto}</p>{m.rol === 'assistant' && <button type="button" onClick={() => copiar(m.id,m.texto)} className="mt-2 inline-flex items-center gap-1 text-xs text-blue-700 hover:underline">{copiado === m.id ? <Check className="size-3" /> : <Copy className="size-3" />}{copiado === m.id ? 'Copiado' : 'Copiar respuesta'}</button>}</div>
          {m.rol === 'user' && <span className="mt-1 grid size-7 shrink-0 place-items-center rounded-lg bg-slate-200 text-slate-600"><User className="size-4" /></span>}
        </div>)}
        {cargando && <p className="pl-9 text-xs text-slate-400">Analizando el Mix…</p>}
      </div>
      {mensajes.length === 0 && <div className="flex flex-wrap gap-2 px-4 pb-3">{sugerencias[contexto].map(s => <button key={s} type="button" onClick={() => enviar(s)} className="rounded-full border border-blue-100 bg-blue-50/70 px-3 py-1.5 text-xs font-medium text-blue-700 transition hover:border-blue-300 hover:bg-blue-100">{s}</button>)}</div>}
      <form onSubmit={e => { e.preventDefault(); enviar() }} className="flex gap-2 border-t border-slate-100 p-3 sm:p-4">
        <input value={entrada} onChange={e => setEntrada(e.target.value)} placeholder="Escribe tu consulta sobre el cliente…" className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15" />
        <button type="submit" disabled={!entrada.trim() || cargando} aria-label="Enviar consulta" className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-600 text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"><Send className="size-4" /></button>
      </form>
      <p className="border-t border-slate-100 px-4 py-2 text-[10px] leading-relaxed text-slate-400">Modo local: respuestas guiadas por el Mix cargado, sin enviar datos a terceros. Verifica siempre el lineamiento vigente. No ingreses ANI, DNI, teléfonos ni datos personales.</p>
    </section>
  )
}
