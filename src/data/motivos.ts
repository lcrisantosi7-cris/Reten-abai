export type MotivoCatalogo = {
    motivo: string
    submotivos: string[]
}

export const MOTIVOS_MOVIL: MotivoCatalogo[] = [
    {
        motivo: 'ECONÓMICO',
        submotivos: [
            'Cliente no puede pagar su plan actual',
            'Cliente no quiere pagar su plan actual',
            'Incremento de precio',
        ],
    },
    {
        motivo: 'FACTURACIÓN',
        submotivos: [
            'Desconoce Valor Facturado',
            'Descuento no entregado',
            'No reconoce cobro de paquetes o SVAs',
        ],
    },
    {
        motivo: 'AVERÍA-MAL FUNCIONAMIENTO DEL PRODUCTO',
        submotivos: [
            'Problemas para llamar / fijo',
            'Problemas para navegar / internet',
            'Problemas con la señal / cable',
            'Problemas con la entrega de beneficios',
        ],
    },
    {
        motivo: 'MUDANZA / VIAJE',
        submotivos: ['Viaje'],
    },
    {
        motivo: 'OFERTA COMERCIAL DE LA COMPETENCIA',
        submotivos: [
            'Equipos más baratos en otro operador/No tiene oferta de equipos',
            'Mejores planes en otro operador',
            'Calidad del servicio',
        ],
    },
    {
        motivo: 'MALA VENTA',
        submotivos: ['Mala información en la venta'],
    },
    {
        motivo: 'NO USA EL SERVICIO',
        submotivos: [
            'Tiene otra línea con la competencia',
            'Tiene otra línea en Movistar / Baja por Alta',
            'Su Empleador le dio otra línea',
        ],
    },
    {
        motivo: 'INSATISFACCIÓN CON EL SERVICIO',
        submotivos: ['Mala atención call center/tiendas', 'Reclamo no solucionado'],
    },
    {
        motivo: 'OTROS',
        submotivos: [
            'Bloqueo de IMEI inválido',
            'Titular fallecido',
            'Llamadas de Hostigamiento',
            'Movistar Play',
            'Cliente no quiere dar motivo',
        ],
    },
    {
        motivo: 'SUSPENSIÓN APC',
        submotivos: ['Viaje', 'Mudanza', 'Otros Motivos'],
    },
]