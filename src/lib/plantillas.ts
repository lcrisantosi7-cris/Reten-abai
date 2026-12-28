import type {DatosGeneral} from '../types'
const clean=(v?:string|null)=>(v??'').trim()
const line=(p:string,k:string,v?:string|null)=>`${p}${k}: ${clean(v)}`
const BAJAS=['Baja Postpago','Baja Prepago']
export function generarPlantillaGeneral(d:DatosGeneral):string{
 const baja=BAJAS.includes(d.intencion)
 const noAplica=d.intencion==='No aplica'||(baja&&d.tokenNoAplica)||d.retencion==='No aplica'
 const motivosToken=d.tokenNoAplicaMotivos.map(v=>v.replace(/^NO APLICA\s*-\s*/i,'').trim()).filter(Boolean)
 const tools=d.herramientas.map(t=>t==='CAPL MAX'&&d.caplMaxPlan?`CAPL MAX. ${d.caplMaxPlan}`:t)
 if(d.herramientaOtro.trim())tools.push(d.herramientaOtro.trim())
 if(d.herramientas.includes('Ajuste Digital')){
  if(d.ajusteMonto)tools.push(`Ajuste S/${d.ajusteMonto}`)
  if(d.ajustePagar)tools.push(`Monto a pagar S/${d.ajustePagar}`)
 }
 if(d.herramientas.includes('Cambio de Número')&&d.nuevoNumero)tools.push(`Cambio de número ${d.nuevoNumero}`)
 const lines:string[]=[]
 if(d.transferido)lines.push(line('! ','Transferido',d.transferido))
 lines.push(line('✓ ','Nombre',d.nombre),line('✓ ','ConnID',d.connId),line('✓ ','ANI',d.ani),line('✓ ','NAC',d.nac),line('✓ ','N.º Referencia',d.nroReferencia))
 if(d.plan.trim())lines.push(line('✓ ','Plan',d.plan))
 if(d.ciclo.trim())lines.push(line('✓ ','Ciclo',d.ciclo))
 if(d.casoId.trim())lines.push(line('✓ ','Caso ID',d.casoId))
 if(noAplica){
  if(d.intencion)lines.push(line('✓ ','Intención',d.intencion))
  lines.push(line('✓ ','Resultado','NO APLICA'))
  if(baja){
   if(motivosToken.length)motivosToken.forEach(m=>lines.push(line('✓ ','Motivo',m)))
   else lines.push(line('✓ ','Motivo','NO TIENE TOKEN ACTIVO'))
  }else{
   if(d.motivo)lines.push(line('✓ ','Motivo - Otros',d.motivo))
   if(d.subMotivo)lines.push(line('✓ ','Sub Motivo',d.subMotivo))
   if(d.noAplicaDetalles.length)lines.push(line('✓ ','Detalle',d.noAplicaDetalles.join(' | ')))
   if(d.noAplicaObservacion.trim())lines.push(line('✓ ','Observación',d.noAplicaObservacion))
  }
 }else{
  if(d.intencion)lines.push(line('✓ ','Intención',d.intencion))
  if(d.motivo)lines.push(line('✓ ','Motivo',d.motivo))
  if(d.subMotivo)lines.push(line('✓ ','Sub. Motivo',d.subMotivo))
  if(d.retencion==='No retenido')lines.push(line('✓ ','Herramienta','NO RETENIDO'))
  else lines.push(line('✓ ','Herramienta',tools.join(' | ')))
  if(d.retencion==='No retenido')lines.push(line('✓ ','N.º Orden',d.nroOrden||'NO APLICA - CLIENTE NO RETENIDO'))
  else if(d.nroOrden.trim())lines.push(line('✓ ','N.º Orden',d.nroOrden))
  lines.push(line('✓ ','Resultado',d.retencion||d.resultado))
  if(d.codVisor)lines.push(line('✓ ','Cod. Visor',d.codVisor))
 }
 if(baja)lines.push(d.tokenNoAplica?'! Token: NO TIENE TOKEN ACTIVO':line('! ','Token',d.token))
 return lines.join('\n')
}
export const tieneDatos=(d:Record<string,unknown>)=>Object.values(d).some(v=>Array.isArray(v)?v.length>0:typeof v==='boolean'?v:String(v??'').trim()!=='')
