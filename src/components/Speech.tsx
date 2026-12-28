import {useMemo,useState} from 'react'
import {Check,Copy,MessageCircle,ShieldCheck,Sparkles,Target,Wallet,Info} from 'lucide-react'
import {copiarAlPortapapeles} from '../lib/clipboard'
import type {DatosGeneral} from '../types'

type Props={general:DatosGeneral}
type Etapa='apertura'|'diagnostico'|'oferta'|'objeciones'|'cierre'
const ETAPAS:{id:Etapa;label:string;hint:string}[]=[
 {id:'apertura',label:'Conectar',hint:'Empatía y apertura'},
 {id:'diagnostico',label:'Entender',hint:'Preguntas de diagnóstico'},
 {id:'oferta',label:'Proponer',hint:'Oferta adaptada'},
 {id:'objeciones',label:'Rebatir',hint:'Responder objeciones'},
 {id:'cierre',label:'Cerrar',hint:'Confirmar y acordar'}
]
const OBJECIONES=['Sigue siendo caro','No necesito más gigas','No confío en las promociones','Me voy a otra operadora','Ya decidí darme de baja','Tengo que pensarlo','No quiero permanencia ni compromisos']
const money=(v:string)=>{const n=Number(v);return v.trim()!==''&&Number.isFinite(n)?'S/'+n.toFixed(2):''}
const precioEnTexto=(v:string)=>{const m=v.match(/(?:S\/\s*)?(\d{1,3}(?:[.,]\d{1,2})?)/i);return m?Number(m[1].replace(',','.')):NaN}
function rebate(obj:string,nombre:string){
 const quien=nombre||'entiendo'
 if(obj==='Sigue siendo caro')return 'Te entiendo, '+quien+'. No quiero insistirte con una opción que se salga de tu presupuesto. Revisemos una alternativa de menor cargo o comparemos el ahorro real de esta propuesta frente a lo que pagas hoy. Si no representa una diferencia que te ayude, buscamos otra opción.'
 if(obj==='No necesito más gigas')return 'Perfectamente, '+quien+'. Entonces no tiene sentido ofrecerte más datos si no los vas a utilizar. Enfoquémonos en lo que sí te aporta valor: pagar menos, mantener tu número o contar con los beneficios que realmente usas.'
 if(obj==='No confío en las promociones')return 'Es razonable que quieras tenerlo claro. Antes de aceptar, revisemos juntos el precio promocional, cuánto dura, desde cuándo aplica y cuál será el cargo regular después. No quiero que aceptes con dudas ni que tengas una sorpresa en tu recibo.'
 if(obj==='Me voy a otra operadora')return 'Entiendo que estés comparando y respeto que busques lo que más te conviene. Si me permites, revisemos la oferta completa: precio, datos, cobertura, vigencia y condiciones. Si tenemos una alternativa competitiva para tu línea, te la presento con transparencia para que puedas decidir.'
 if(obj==='Ya decidí darme de baja')return 'Comprendo, '+quien+'. No quiero hacerte repetir toda la situación ni presionarte. Antes de continuar, quisiera confirmar si hay algo concreto que podamos resolver hoy. Si existe una alternativa que responda a ese motivo, te la explico brevemente; si no, respeto tu decisión.'
 if(obj==='Tengo que pensarlo')return 'Claro, es una decisión que merece tranquilidad. Para que puedas evaluarla, te resumo el beneficio, el precio durante la promoción, el precio posterior y su vigencia. ¿Qué punto te gustaría revisar con más detalle antes de decidir?'
 return 'Lo entiendo. No voy a ofrecerte algo que te ate a una condición que no necesitas. Revisemos las condiciones exactas de la alternativa y confirmemos si existe algún compromiso. Si no se ajusta a lo que buscas, vemos otra opción.'
}
function buildSpeech(etapa:Etapa,g:DatosGeneral,ctx:{nombre:string;plan:string;precio:string;ofertaPlan:string;ofertaPrecio:string;ofertaAlternativa:string;alternativaPrecio:string;descuento:string;meses:string;gb:string;prueba:boolean;objecion:string;detalle:string}){
 const n=ctx.nombre||''
 const saludo=n?' '+n:''
 const sub=g.subMotivo?g.subMotivo.toLowerCase():''
 const precio=ctx.precio?money(ctx.precio):'el importe actual de tu plan'
 const planActual=ctx.plan||'tu plan actual'
 const pOferta=ctx.ofertaPlan||'la alternativa disponible'
 const descuento=ctx.descuento?ctx.descuento+'%':'el descuento disponible'
 const meses=ctx.meses||'la vigencia informada'
 const gb=ctx.gb?ctx.gb+' GB':'los beneficios incluidos'
 const empatiaEconomico='Te entiendo'+saludo+'. Cuando uno contrata un servicio organiza sus gastos considerando un monto. Si ese importe cambia o deja de acomodarse al presupuesto, es completamente válido que quieras revisarlo. Mi intención es ayudarte a encontrar una opción sostenible, no ofrecerte algo que termine costándote más.'
 const empatiaMala='Antes que nada, quiero ofrecerte una disculpa por la experiencia que has tenido con nuestra atención. Entiendo que comunicarte, explicar lo ocurrido y sentir que no recibes una respuesta clara genera frustración. Gracias por contármelo; voy a tomar en serio lo que me dices y revisar qué alternativa concreta podemos gestionar.'
 const empatias:Record<string,string>={
  'ECONÓMICO':empatiaEconomico,
  'FACTURACIÓN':'Entiendo tu preocupación'+saludo+'. Cuando el recibo llega con un importe distinto al esperado, lo primero es aclarar de dónde viene la diferencia. Antes de hablar de cambios, revisemos el detalle para darte una explicación concreta.',
  'MALA VENTA':'Lamento que la información que recibiste al contratar no haya coincidido con lo que finalmente encontraste. Entiendo que eso afecta la confianza. Primero revisemos qué se te ofreció y qué quedó registrado; no quiero sumarte otra promesa sin aclarar la anterior.',
  'INSATISFACCIÓN CON EL SERVICIO':empatiaMala,
  'AVERÍA-MAL FUNCIONAMIENTO DEL PRODUCTO':'Qué incómodo'+saludo+'. Entiendo que necesitas que el servicio funcione, no solamente pagar por él. Primero vamos a identificar la falla y encaminar la atención técnica; no sería correcto intentar compensar un problema técnico con una oferta comercial sin revisar la causa.',
  'OFERTA COMERCIAL DE LA COMPETENCIA':'Está bien que compares opciones'+saludo+'. Lo importante es que elijas la que te dé mejor valor por tu dinero. Si me cuentas qué te ofrecieron, podemos comparar condiciones completas y revisar si tenemos algo que realmente te convenga.',
  'NO USA EL SERVICIO':'Te entiendo'+saludo+'. Si casi no utilizas la línea, es lógico que te preguntes si vale la pena mantener el gasto. Veamos qué uso le das y si existe una alternativa más sencilla o económica que tenga sentido para ti.',
  'MUDANZA / VIAJE':'Claro, los cambios de lugar o los viajes pueden modificar la forma en que utilizas tu línea. Antes de darla de baja, revisemos si es algo temporal y qué opciones reales existen para tu situación.',
  'OTROS':'Gracias por explicarme lo que está pasando'+saludo+'. Quiero entender qué es lo que más te incomoda para no darte una respuesta genérica. Revisemos una alternativa que responda a tu necesidad real.'
 }
 const apertura=empatias[g.motivo]||('Gracias por contarme lo que sucede'+saludo+'. Quiero entender bien tu situación y revisar qué podemos hacer según las condiciones de tu línea.')
 const diagnostico:Record<string,string>={
  'ECONÓMICO':'Para orientarte bien, ¿qué te ayudaría más en este momento: reducir el pago mensual, mantener un monto parecido al que pagabas antes o conservar tus beneficios sin que aumente el gasto? ¿Hay un importe máximo con el que te sentirías cómodo?',
  'FACTURACIÓN':'¿Qué concepto del recibo te genera la duda: el cargo fijo, un consumo adicional, un descuento que no se aplicó o algún servicio que no reconoces? ¿Desde qué recibo notas la diferencia?',
  'MALA VENTA':'¿Qué fue exactamente lo que te ofrecieron: un precio, una cantidad de datos, un descuento o una condición? ¿Recuerdas cuándo realizaste la contratación o por qué canal?',
  'INSATISFACCIÓN CON EL SERVICIO':'Para no hacerte repetir todo, ¿cuál es el problema que sigue pendiente y qué respuesta recibiste en tu última atención? ¿Tienes algún código o número de caso que podamos revisar?',
  'AVERÍA-MAL FUNCIONAMIENTO DEL PRODUCTO':'¿La falla ocurre en una zona específica o en cualquier lugar? ¿Desde cuándo sucede y afecta llamadas, navegación o ambos? ¿Ya se realizaron pruebas o tienes un reporte abierto?',
  'OFERTA COMERCIAL DE LA COMPETENCIA':'¿Qué es lo que más te interesa de la otra propuesta: pagar menos, tener más datos, mejor cobertura o algún beneficio específico? ¿El precio que te ofrecieron es promocional o regular?',
  'NO USA EL SERVICIO':'¿Ya no utilizas la línea por completo o todavía la necesitas para recibir llamadas, códigos o mantener tu número? ¿La dejarías de usar definitivamente o solo la utilizas menos?',
  'MUDANZA / VIAJE':'¿El cambio será temporal o definitivo? ¿Seguirás utilizando tu número durante ese tiempo o necesitas conservarlo para cuando regreses?',
  'OTROS':'¿Qué tendría que cambiar para que conservar la línea todavía tuviera sentido para ti? Quiero identificar qué es prioritario antes de proponerte algo.'
 }
 const diagnosticoBase=diagnostico[g.motivo]||'¿Qué es lo más importante que necesitas resolver hoy?'
 const diagnosticoFinal=(sub?'Por lo que me comentas, el punto principal es '+sub+'. ':'')+diagnosticoBase+(ctx.detalle?' Considero también lo que me indicaste: '+ctx.detalle:'')
 let oferta='Con la información que tenemos, primero voy a validar las alternativas habilitadas para tu línea. Quiero comparar el precio, los beneficios y las condiciones antes de recomendarte un cambio.'
 if(g.motivo==='ECONÓMICO'){
  if(ctx.ofertaPrecio){
   const descuentoNum=Number(ctx.descuento)||0
   const promo=descuentoNum>0?money((Number(ctx.ofertaPrecio)*(1-descuentoNum/100)).toFixed(2)):money(ctx.ofertaPrecio)
   oferta='Actualmente tienes '+planActual+' ('+precio+' como referencia). Revisando una alternativa, podríamos evaluar '+pOferta+' con un precio regular de '+money(ctx.ofertaPrecio)+(descuentoNum>0?', aplicando '+descuento+' durante '+meses+' meses el importe promocional sería '+promo:'')+'. Incluye '+gb+'. '+(ctx.prueba?'Si la campaña permite una prueba de un mes, podemos revisar esa opción y dejar clara la fecha de término para que evalúes si te conviene.':'Antes de solicitar cualquier cambio, confirmaremos que la oferta esté habilitada, su vigencia y el precio que pagarías cuando termine el beneficio.')+' La idea es que compares el costo real con lo que pagas hoy ('+precio+') y decidas con tranquilidad.'
  }else oferta='Quiero revisar una opción que se acerque a tu presupuesto. Si priorizas pagar menos, buscaremos un plan de menor cargo; si necesitas conservar tus gigas, compararemos una promoción que reduzca temporalmente el importe. No quiero darte un precio estimado: primero confirmaré qué campaña está habilitada para tu línea y cuánto pagarías después de la promoción.'
 }else if(g.motivo==='MALA VENTA'||g.motivo==='INSATISFACCIÓN CON EL SERVICIO'){
  oferta='Lo primero es revisar el antecedente y dejar claro qué podemos resolver. Como gesto de atención, puedo validar si tu línea tiene algún beneficio comercial o descuento autorizado. Si existe, te explicaré el importe, la duración y las condiciones; no quiero presentarte un descuento como sustituto de una solución pendiente ni prometer un ajuste que no esté aprobado.'
 }else if(g.motivo==='FACTURACIÓN')oferta='Primero identifiquemos y validemos el concepto del recibo. Si corresponde una corrección, te explicaré el procedimiento y seguimiento. Una vez aclarado, puedo revisar un plan o beneficio para que el cargo mensual se ajuste mejor a tu consumo.'
 else if(g.motivo==='AVERÍA-MAL FUNCIONAMIENTO DEL PRODUCTO')oferta='Primero debemos realizar las validaciones técnicas y, si corresponde, registrar o continuar el reporte. Cuando el servicio esté estable, revisamos si el plan se ajusta a tu uso. No sería justo pedirte que aceptes una oferta sin atender primero la falla.'
 else oferta='Voy a revisar las opciones que realmente estén disponibles para tu línea. Podemos comparar un plan de menor cargo, beneficios adicionales o una alternativa temporal, siempre confirmando elegibilidad, precio regular y vigencia antes de ofrecerla.'
 const cierre='Quiero que tomes una decisión con toda la información. Si esta alternativa te resulta conveniente, revisamos las condiciones y el siguiente paso. Si no se ajusta a lo que necesitas, dímelo con confianza y buscamos otra opción; y si prefieres mantener tu solicitud, también respetaré tu decisión.'
 if(etapa==='apertura')return apertura
 if(etapa==='diagnostico')return diagnosticoFinal
 if(etapa==='oferta')return oferta
 if(etapa==='objeciones')return rebate(ctx.objecion,n)
 return cierre
}
export default function Speech({general}:Props){
 const [etapa,setEtapa]=useState<Etapa>('apertura')
 const [objecion,setObjecion]=useState(OBJECIONES[0])
 const [ofertaPlan,setOfertaPlan]=useState('')
 const [ofertaPrecio,setOfertaPrecio]=useState('')
 const [ofertaAlternativa,setOfertaAlternativa]=useState('')
 const [alternativaPrecio,setAlternativaPrecio]=useState('')
 const [descuento,setDescuento]=useState('')
 const [meses,setMeses]=useState('6')
 const [gb,setGb]=useState('')
 const [prueba,setPrueba]=useState(false)
 const [detalle,setDetalle]=useState('')
 const [copiado,setCopiado]=useState('')
 const nombre=general.nombre.trim()
 const plan=general.plan.trim()
 const precioDetectado=useMemo(()=>{const n=precioEnTexto(plan);return Number.isFinite(n)?String(n):''},[plan])
 const [precioManual,setPrecioManual]=useState('')
 const precio=precioManual||precioDetectado
 const ctx={nombre,plan,precio,ofertaPlan,ofertaPrecio,ofertaAlternativa,alternativaPrecio,descuento,meses,gb,prueba,objecion,detalle}
 const texto=useMemo(()=>buildSpeech(etapa,general,ctx),[etapa,general,ofertaPlan,ofertaPrecio,ofertaAlternativa,alternativaPrecio,descuento,meses,gb,prueba,objecion,nombre,plan,precio,detalle])
 const todo=useMemo(()=>ETAPAS.map(x=>buildSpeech(x.id,general,ctx)).join('\n\n'),[general,nombre,plan,precio,ofertaPlan,ofertaPrecio,ofertaAlternativa,alternativaPrecio,descuento,meses,gb,prueba,objecion,detalle])
 async function copy(key:string,value:string){const ok=await copiarAlPortapapeles(value);setCopiado(ok?key:'error');window.setTimeout(()=>setCopiado(''),1800)}
 const sinContexto=!general.intencion
 const motivo=general.motivo||'Motivo aún no seleccionado'
 const rebaja=Number(descuento)>0&&Number(ofertaPrecio)>0?(Number(ofertaPrecio)*(1-Number(descuento)/100)).toFixed(2):''
 return <div className="animate-fade-up space-y-5">
  <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><div className="mb-2 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700"><Sparkles className="size-3.5"/>COPILOTO DE RETENCIONES</div><h1 className="text-2xl font-semibold tracking-tight text-slate-950">Una mejor conversación, paso a paso.</h1><p className="mt-1 max-w-2xl text-sm text-slate-500">Argumentos adaptados al motivo, submotivo y plan de la llamada. El asesor conduce; el copiloto prepara la siguiente respuesta.</p></div><button type="button" onClick={()=>copy('todo',todo)} className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"><Copy className="size-4"/>{copiado==='todo'?'Guion copiado':'Copiar flujo completo'}</button></div>
  <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
   <div className="mb-3 flex items-center justify-between gap-2"><h2 className="flex items-center gap-2 text-sm font-semibold text-slate-800"><ShieldCheck className="size-4 text-blue-600"/>Contexto de la llamada</h2><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">Vinculado a Tipificaciones</span></div>
   {sinContexto?<div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-600">Aún no hay una intención seleccionada. Completa los datos en Tipificaciones y vuelve aquí; el contexto se actualizará automáticamente.</div>:<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
    {[['Cliente',nombre||'Sin nombre'],['Plan actual',plan||'No ingresado'],['Intención',general.intencion],['Motivo',motivo],['Submotivo',general.subMotivo||'No especificado'],['Resultado',general.retencion||'En gestión'],['Ciclo',general.ciclo||'No ingresado'],['Caso ID',general.casoId||'No ingresado']].map(([k,v])=><div key={k} className="rounded-xl bg-slate-50 px-3 py-2.5"><p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">{k}</p><p className="mt-1 truncate text-sm font-semibold text-slate-800" title={v}>{v}</p></div>)}
   </div>}
  </section>
  <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(320px,.8fr)]">
   <section className="space-y-4">
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
     <div className="mb-4"><h2 className="text-sm font-semibold text-slate-900">Ruta de conversación</h2><p className="mt-1 text-xs text-slate-500">Selecciona la etapa que necesitas durante la llamada.</p></div>
     <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">{ETAPAS.map((e,i)=><button key={e.id} type="button" onClick={()=>setEtapa(e.id)} className={'rounded-xl border p-3 text-left transition '+(etapa===e.id?'border-blue-500 bg-blue-50 ring-1 ring-blue-100':'border-slate-200 bg-white hover:bg-slate-50')}><span className="text-[10px] font-bold text-slate-400">0{i+1}</span><p className={'mt-1 text-sm font-semibold '+(etapa===e.id?'text-blue-700':'text-slate-800')}>{e.label}</p><p className="mt-1 text-[10px] leading-4 text-slate-500">{e.hint}</p></button>)}</div>
     <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/50 p-4"><div className="mb-3 flex items-center justify-between gap-2"><h3 className="flex items-center gap-2 text-sm font-semibold text-blue-950"><MessageCircle className="size-4"/>{ETAPAS.find(x=>x.id===etapa)?.hint}</h3><button type="button" onClick={()=>copy('actual',texto)} className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-white px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50">{copiado==='actual'?<Check className="size-3.5"/>:<Copy className="size-3.5"/>}{copiado==='actual'?'Copiado':'Copiar argumento'}</button></div><p className="whitespace-pre-line text-sm leading-7 text-slate-800">{texto}</p></div>
    </div>
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"><h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900"><Target className="size-4 text-blue-600"/>Respuesta a la objeción</h2><p className="mt-1 text-xs text-slate-500">Elige lo que acaba de decir el cliente y recibe un rebate listo para adaptar.</p><select value={objecion} onChange={e=>{setObjecion(e.target.value);setEtapa('objeciones')}} className="mt-3 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm">{OBJECIONES.map(o=><option key={o}>{o}</option>)}</select><p className="mt-3 text-xs leading-5 text-slate-500">Tip: reconoce primero la preocupación, responde solo a esa objeción y termina con una pregunta abierta. Evita discutir o repetir la oferta sin escuchar.</p></section>
   </section>
   <aside className="space-y-4">
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"><div className="mb-3 flex items-center gap-2"><Wallet className="size-4 text-emerald-600"/><div><h2 className="text-sm font-semibold text-slate-900">Constructor de oferta</h2><p className="text-xs text-slate-500">Completa solo lo que esté confirmado en tus herramientas.</p></div></div>
     <div className="space-y-3"><label className="block"><span className="mb-1 block text-xs font-medium text-slate-600">Precio actual (S/)</span><input value={precioManual} onChange={e=>setPrecioManual(e.target.value.replace(/[^0-9.]/g,''))} placeholder={precioDetectado||'Ej. 29.90'} className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"/></label><label className="block"><span className="mb-1 block text-xs font-medium text-slate-600">Plan / campaña que puedes ofrecer</span><input value={ofertaPlan} onChange={e=>setOfertaPlan(e.target.value)} placeholder="Nombre del plan o campaña" className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"/></label><label className="block"><span className="mb-1 block text-xs font-medium text-slate-600">Precio regular (S/)</span><input value={ofertaPrecio} onChange={e=>setOfertaPrecio(e.target.value.replace(/[^0-9.]/g,''))} placeholder="Ej. 25.90" className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"/></label><div className="grid grid-cols-2 gap-3"><label className="block"><span className="mb-1 block text-xs font-medium text-slate-600">Segunda opción (opcional)</span><input value={ofertaAlternativa} onChange={e=>setOfertaAlternativa(e.target.value)} placeholder="Plan alternativo" className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"/></label><label className="block"><span className="mb-1 block text-xs font-medium text-slate-600">Precio segunda opción (S/)</span><input value={alternativaPrecio} onChange={e=>setAlternativaPrecio(e.target.value.replace(/[^0-9.]/g,''))} placeholder="Ej. 20.90" className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"/></label></div><div className="grid grid-cols-2 gap-3"><label className="block"><span className="mb-1 block text-xs font-medium text-slate-600">Descuento (%)</span><input value={descuento} onChange={e=>setDescuento(e.target.value.replace(/[^0-9.]/g,''))} placeholder="Ej. 20" className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"/></label><label className="block"><span className="mb-1 block text-xs font-medium text-slate-600">Vigencia (meses)</span><input value={meses} onChange={e=>setMeses(e.target.value.replace(/\D/g,''))} placeholder="6" className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"/></label></div><label className="block"><span className="mb-1 block text-xs font-medium text-slate-600">Datos / beneficios (GB)</span><input value={gb} onChange={e=>setGb(e.target.value.replace(/\D/g,''))} placeholder="Ej. 60" className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"/></label><label className="flex items-start gap-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-600"><input type="checkbox" checked={prueba} onChange={e=>setPrueba(e.target.checked)} className="mt-0.5 size-4 accent-blue-600"/><span>La campaña permite probar por un mes y evaluar después (solo marcar si está confirmado).</span></label></div>
     {rebaja&&<div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3"><p className="text-xs font-semibold text-emerald-800">Estimación del precio promocional</p><p className="mt-1 text-2xl font-bold tabular-nums text-emerald-900">S/{rebaja}</p><p className="mt-1 text-xs text-emerald-700">{money(ofertaPrecio)} menos {descuento}% durante {meses||'—'} meses. Confirma impuestos, redondeos y condiciones en el sistema comercial.</p></div>}
     <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900"><Info className="mt-0.5 size-4 shrink-0"/>El copiloto no consulta campañas reales. Nunca ofrece automáticamente un descuento, precio o beneficio: el asesor debe validar elegibilidad, vigencia y precio posterior.</div>
    </section>
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><h2 className="text-sm font-semibold text-slate-900">Notas de la conversación</h2><textarea value={detalle} onChange={e=>setDetalle(e.target.value)} rows={3} placeholder="Anota qué necesita el cliente, qué objeción repite o qué alternativa le interesó…" className="mt-2 w-full resize-y rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"/></section>
   </aside>
  </div>
  <section className="rounded-2xl border border-slate-200 bg-slate-900 p-4 text-white sm:p-5"><h2 className="text-sm font-semibold">Reglas de una retención bien hecha</h2><div className="mt-3 grid gap-3 sm:grid-cols-3"><div><p className="text-sm font-semibold text-white">Escucha antes de ofrecer</p><p className="mt-1 text-xs leading-5 text-slate-300">Identifica la causa real y confirma qué resultado espera el cliente.</p></div><div><p className="text-sm font-semibold text-white">Promete solo lo validado</p><p className="mt-1 text-xs leading-5 text-slate-300">Descuentos, bonos, pruebas y ajustes dependen de elegibilidad y autorización.</p></div><div><p className="text-sm font-semibold text-white">Cierra con claridad</p><p className="mt-1 text-xs leading-5 text-slate-300">Repite precio, vigencia, condiciones y siguiente paso; respeta la decisión del cliente.</p></div></div></section>
 </div>
}
