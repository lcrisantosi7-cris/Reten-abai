export type Seccion='tipificaciones'|'links'|'speech'|'historial'
export type Modalidad='general'
export const OPCIONES_TRANSFERIDO=['Sí','No'] as const
export const OPCIONES_INTENCION=['Migración a Prepago','Baja Postpago','Baja Prepago','No aplica'] as const
export const OPCIONES_RETENCION=['Retenido','No retenido','No aplica'] as const
export type Transferido=(typeof OPCIONES_TRANSFERIDO)[number]|''
export type Intencion=(typeof OPCIONES_INTENCION)[number]|''
export type Retencion=(typeof OPCIONES_RETENCION)[number]|''
export type CategoriaHistorial='Migración a Prepago'|'Baja Prepago'|'Baja Postpago'|'No aplica'
export type DatosGeneral={
 transferido:Transferido; nombre:string; connId:string; ani:string; nac:string; nroReferencia:string
 intencion:Intencion; motivo:string; subMotivo:string; noAplicaDetalles:string[]; noAplicaObservacion:string; plan:string; ciclo:string; casoId:string
 herramientas:string[]; herramientaOtro:string; caplMaxPlan:string; ajusteMonto:string; ajustePagar:string; nuevoNumero:string
 nroOrden:string; resultado:string; codVisor:string; token:string; tokenNoAplica:boolean; tokenNoAplicaMotivos:string[]; retencion:Retencion
}
export const DATOS_GENERAL_INICIAL:DatosGeneral={
 transferido:'',nombre:'',connId:'',ani:'',nac:'',nroReferencia:'',intencion:'',motivo:'',subMotivo:'',noAplicaDetalles:[],noAplicaObservacion:'',plan:'',ciclo:'',casoId:'',
 herramientas:[],herramientaOtro:'',caplMaxPlan:'',ajusteMonto:'',ajustePagar:'',nuevoNumero:'',nroOrden:'',resultado:'',codVisor:'',
 token:'',tokenNoAplica:false,tokenNoAplicaMotivos:[],retencion:''
}
export type Tema='claro'|'oscuro'|'sistema'
export type Acento='azul'|'violeta'|'verde'|'rosa'|'naranja'
export type TamanoTexto='pequeno'|'normal'|'grande'
export type Ajustes={tema:Tema;acento:Acento;texto:TamanoTexto;animaciones:boolean}
export const AJUSTES_INICIALES:Ajustes={tema:'claro',acento:'azul',texto:'normal',animaciones:true}
export type EntradaHistorial={id:string;fecha:string;modalidad:Modalidad;resumen:string;texto:string;categoria?:CategoriaHistorial;intencion?:Intencion;retencion?:Retencion;huella?:string}
