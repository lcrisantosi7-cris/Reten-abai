export type MotivoNoAplica = { motivo: string; submotivos: { nombre: string; leyenda: string }[] }

export const MOTIVOS_NO_APLICA_MOVIL: MotivoNoAplica[] = [
 { motivo: 'Malas transferencia - Tipo de cliente', submotivos: [
  { nombre: 'Cliente MT', leyenda: 'Cliente es MT, su atención no corresponde al pool fijo o móvil' },
  { nombre: 'Cliente Negocio', leyenda: 'Cliente es segmento negocios (RUC 20), su atención no corresponde al pool residencial' },
  { nombre: 'Cliente Fija', leyenda: 'Cliente es movistar fija, su atención no corresponde al pool móvil' },
 ]},
 { motivo: 'Malas transferencia - Tipo de solicitud', submotivos: [
  { nombre: 'Corte por Robo', leyenda: 'Desea bloquear su línea por robo o perdida' },
  { nombre: 'Averías', leyenda: 'Presenta solicitud de averías sin tener intención de baja o migración' },
  { nombre: 'Reclamo', leyenda: 'Presenta solicitud de reclamo sin tener intención de baja o migración. Cliente desconoce haber adquirido un equipo y linea.' },
  { nombre: 'Ventas', leyenda: 'Desea adquirir servicios o equipamiento' },
  { nombre: 'Consulta / Solicitud postventa', leyenda: 'Realiza consultas o solicitudes no correspodientes a la gestión de retenciones, corresponde a primera línea. Ejemplo: Consulta facturación, cargo fijo, cuota de equipo, ciclo de facturación, beneficios del plan, etc.' },
  { nombre: 'Cliente con Ped. Pdte / Susp. Deuda o Deuda vencida (cambio de plan)', leyenda: 'Cliente con gestiones pendientes o con suspensiones que no presenta solicitud de retención. Clientes que solicitan una migración a prepago, pero cuentan con deuda vencida.' },
 ]},
 { motivo: 'Malas transferencia - Llamada', submotivos: [
  { nombre: 'Llamada Vicio', leyenda: 'Llamada vacía donde no tenemos respuesta del cliente.' },
  { nombre: 'Incidencia Masiva (con ID)', leyenda: 'Existe una incidencia masiva, se le explica al cliente que debe comunicarse nuevamente.' },
  { nombre: 'No es Titular', leyenda: 'No es el titular de la línea, no se puede realizar gestión' },
 ]},
 { motivo: 'No solucionado', submotivos: [
  { nombre: 'No contesta / Abandono llamada', leyenda: 'Cliente no responde o abandona llamada en el transcurso de la misma' },
  { nombre: 'Se volvera a comunicar / Irá otro canal', leyenda: 'No se muestra conforme e indica que se dirigirá a otro canal o volverá a llamar para continuar con su solicitud. | Clientes que estan dentro del plazo establecido (flujo frío - 5días hábiles), vuelven a reiterar la llamada y cuenta con registro en visor de la solicitud. |Deuda emitida (tipificación temporal).' },
  { nombre: 'No valida Titularidad (en Retenciones)', leyenda: 'No pasa los filtros de validación según proceso de retención' },
  { nombre: 'Línea con Penalidad / Financiamiento', leyenda: 'Línea con penalidad o financiamiento de equipo en curso, pero cliente no acepta dicha información para gestionar la baja|migración|cambio de plan.' },
  { nombre: 'Titular Fallecido (voz)', leyenda: 'Usuario solicita gestión de un servicio porque el titular fallecido, se le deriva al cliente a realizarla en oficinas.' },
  { nombre: 'Falta de respeto cliente', leyenda: 'El cliente falta el respeto al asesor e impide mantener la comunicación' },
  { nombre: 'Devolución de llamada', leyenda: 'Intentos de devolución de llamadas por parte del asesor. Si hay contacto será tipificado con otro motivo acorde a lo indicado por el cliente.' },
 ]},
 { motivo: 'Reiterado', submotivos: [
  { nombre: 'Baja no registrada', leyenda: 'Indica que su solicitud de baja aún no se ejecuta. Clientes que ya pasaron el plazo establecido (flujo frío-5día habiles) cuentan con registro en VISOR, pero no cuentan con registro en +simple.' },
  { nombre: 'Downsell no registrado', leyenda: 'Indica que su solicitud de migración downsell aún no se ejecuta' },
  { nombre: 'Migra a prepago no registrado', leyenda: 'Indica que su línea sigue siendo postpago pese a solicitar migración a prepago.' },
 ]}
]
