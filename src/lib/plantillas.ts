import type {DatosGeneral} from '../types'
import {MOTIVOS_NO_APLICA_MOVIL} from '../data/motivosNoAplica'
const clean=(v?:string|null)=>(v??'').trim()
const line=(p:string,k:string,v?:string|null)=>`${p}${k}: ${clean(v)}`
export function generarPlantillaGeneral(d:DatosGeneral):string{
 const noAplica=d.intencion==='No aplica'||(d.intencion==='Baja Postpago'&&d.tokenNoAplica)
 const motivosToken=d.tokenNoAplicaMotivos.map(v=>v.replace(/^NO APLICA\s*-\s*/i,'').trim()).filter(Boolean)
 const seleccionNoAplica=MOTIVOS_NO_APLICA_MOVIL.find(m=>m.motivo===d.motivo)
 const detalleNoAplica=seleccionNoAplica?.submotivos.find(m=>m.nombre===d.subMotivo)
 const tools=[...d.herramientas];if(d.herramientaOtro.trim())tools.push(d.herramientaOtro.trim())
 const details:string[]=[]
 if(d.herramientas.includes('CAPL MAX. #Plan')&&d.caplMaxPlan)details.push(`Plan: S/${d.caplMaxPlan}`)
 if(d.herramientas.includes('Ajuste Digital')){if(d.ajusteMonto)details.push(`Ajuste: S/${d.ajusteMonto}`);if(d.ajustePagar)details.push(`Monto a pagar: S/${d.ajustePagar}`)}
 if(d.herramientas.includes('Cambio de Número #númeroNuevo')&&d.nuevoNumero)details.push(`Nuevo número: ${d.nuevoNumero}`)
 const toolText=[...tools,...details].join(' | ')
 const lines=[
  line('! ','Transferido',d.transferido),
  line('✓ ','Nombre',d.nombre),
  line('✓ ','ConnID',d.connId),
  line('✓ ','Ani',d.ani),
  line('✓ ','Nac',d.nac),
  line('✓ ','Nº Referencia',d.nroReferencia),
 ]
 if(d.plan.trim())lines.push(line('✓ ','Plan',d.plan))
 if(d.ciclo.trim())lines.push(line('✓ ','Ciclo',d.ciclo))
 if(d.casoId.trim()&&!noAplica)lines.push(line('✓ ','Caso ID',d.casoId))
 if(noAplica){
  lines.push(line('✓ ','Resultado','NO APLICA'))
  if(d.intencion==='Baja Postpago' && d.tokenNoAplica){
   for(const motivo of motivosToken) lines.push(line('✓ ','Motivo',motivo))
   if(motivosToken.length===0) lines.push(line('✓ ','Motivo','NO TIENE TOKEN ACTIVO'))
  }else{
   if(d.motivo) lines.push(line('✓ ','Motivo - Otros',d.motivo))
   if(d.subMotivo) lines.push(line('✓ ','Sub Motivo',d.subMotivo))
   if(detalleNoAplica?.leyenda) lines.push(line('✓ ','Leyenda',detalleNoAplica.leyenda))
  }
 }else{
  if(d.intencion)lines.push(line('✓ ','Intención',d.intencion))
  if(d.motivo)lines.push(line('✓ ','Motivo',d.motivo))
  if(d.subMotivo)lines.push(line('✓ ','Sub. Motivo',d.subMotivo))
  lines.push(line('✓ ','Herramienta',d.retencion==='No retenido'?'NO RETENIDO':toolText))
  lines.push(line('✓ ','Nº Orden',d.retencion==='No retenido'?'NO APLICA - CLIENTE NO RETENIDO':d.nroOrden))
  lines.push(line('✓ ','Resultado',d.retencion||d.resultado))
  if(d.codVisor)lines.push(line('✓ ','Cod. Visor',d.codVisor))
 }
 if(d.intencion==='Baja Postpago')lines.push(d.tokenNoAplica?'! TOKEN: NO TIENE TOKEN ACTIVO':line('! ','Token',d.token))
 return lines.join('\n')
}
export const tieneDatos=(d:Record<string,unknown>)=>Object.values(d).some(v=>Array.isArray(v)?v.length>0:typeof v==='boolean'?v:String(v??'').trim()!=='')
