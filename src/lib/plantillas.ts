import type {DatosGeneral} from '../types'
const clean=(v?:string|null)=>(v??'').trim()
const line=(p:string,k:string,v?:string|null)=>`${p}${k}: ${clean(v)}`
export function generarPlantillaGeneral(d:DatosGeneral):string{
 const tools=[...d.herramientas];if(d.herramientaOtro.trim())tools.push(d.herramientaOtro.trim())
 const details:string[]=[]
 if(d.herramientas.includes('CAPL MAX. #Plan')&&d.caplMaxPlan)details.push(`Plan: S/${d.caplMaxPlan}`)
 if(d.herramientas.includes('Ajuste Digital')){if(d.ajusteMonto)details.push(`Ajuste: S/${d.ajusteMonto}`);if(d.ajustePagar)details.push(`Monto a pagar: S/${d.ajustePagar}`)}
 if(d.herramientas.includes('Cambio de Número #númeroNuevo')&&d.nuevoNumero)details.push(`Nuevo número: ${d.nuevoNumero}`)
 const toolText=[...tools,...details].join(' | ')
 const lines=[line('! ','Transferido',d.transferido),line('✓ ','Nombre',d.nombre),line('✓ ','ConnID',d.connId),line('✓ ','Ani',d.ani),line('✓ ','Nac',d.nac),line('✓ ','Nº Referencia',d.nroReferencia),line('✓ ','Intención',d.intencion),line('✓ ','Motivo',d.motivo),line('✓ ','Sub. Motivo',d.subMotivo),line('✓ ','Plan',d.plan),line('✓ ','Ciclo',d.ciclo),line('✓ ','Caso ID',d.casoId),line('✓ ','Herramienta',d.retencion==='No retenido'?'NO RETENIDO':toolText),line('✓ ','Nº Orden',d.retencion==='No retenido'?'NO APLICA - CLIENTE NO RETENIDO':d.nroOrden),line('✓ ','Resultado',d.retencion||d.resultado),line('✓ ','Cod. Visor',d.codVisor)]
 if(d.intencion==='Baja Postpago'){lines.push(line('! ','Token',d.tokenNoAplica?'NO APLICA':d.token));if(d.tokenNoAplicaMotivos.length)lines.push(line('✓ ','Motivo NO APLICA',d.tokenNoAplicaMotivos.join(' | ')))}
 return lines.join('\n')
}
export const tieneDatos=(d:Record<string,unknown>)=>Object.values(d).some(v=>Array.isArray(v)?v.length>0:typeof v==='boolean'?v:String(v??'').trim()!=='')