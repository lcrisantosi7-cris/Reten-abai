export type Speech = { etiqueta: string; texto: string; incompleto?: boolean }
export type Bloque = { titulo: string; texto: string | null; speeches?: Speech[] }

/* ---------- Parrilla anterior vs. Plan Máximo ---------- */
export const PARRILLA = [
    { cf: '20.9', antes: '2', ahora: '4 GB' },
    { cf: '25.9', antes: '4', ahora: '10GB+ 30GBx 6m' },
    { cf: '29.9', antes: '10', ahora: '20GB + 30GBx 6m' },
    { cf: '35.9', antes: '20', ahora: '30GB +50GBx 6m' },
    { cf: '39.9', antes: '30', ahora: '125GB +100GBx6m' },
    { cf: '45.9', antes: '40', ahora: '170 GB' },
    { cf: '49.9', antes: '45', ahora: '250 GB' },
    { cf: '55.9', antes: '66', ahora: '280 GB' },
    { cf: '59.9', antes: '75', ahora: '500 GB' },
    { cf: '65.9', antes: '100', ahora: '600 GB' },
    { cf: '69.9', antes: '110', ahora: '650 GB' },
    { cf: '74.9', antes: '120', ahora: '700 GB' },
    { cf: '79.9', antes: '125', ahora: 'Ilimitado' },
    { cf: '85.9', antes: '130', ahora: 'Ilimitado' },
    { cf: '99.9', antes: '200', ahora: 'Ilimitado' },
    { cf: '114.9', antes: '205', ahora: 'Ilimitado' },
    { cf: 'MT', antes: '125', ahora: 'Ilimitado' },
    { cf: 'PLAN_LA_PORTA', antes: '125', ahora: 'No existe' },
]

/* ---------- Speeches ---------- */
const NC = 'No críticos (económicos)'
const CR = 'Críticos (averías, facturación, cobertura, problemas con GB, etc.)'

export const SPEECH_REPO: Record<'A' | 'B' | 'C', Speech[]> = {
    // CF 20.9 a 39.9
    A: [
        {
            etiqueta: NC,
            texto:
                'queremos darte una razón más para seguir disfrutando tu plan Movistar: podemos aumentar tus GB y regalarte 30 GB adicionales por 6 meses, manteniendo el mismo',
            incompleto: true,
        },
        {
            etiqueta: CR,
            texto:
                '(Nombre del cliente), lamento mucho por los inconvenientes que pasaste y por tu permanencia, podemos aumentar tus GB y regalarte 30 GB adicionales por 6 meses, manteniendo el mismo precio de tu',
            incompleto: true,
        },
    ],
    // CF 45.9
    B: [
        {
            etiqueta: NC,
            texto:
                'queremos darte más beneficios con tu plan Movistar: podemos cuadruplicar tus GB sin subir el precio.',
        },
        {
            etiqueta: CR,
            texto:
                '(Nombre del cliente), lamento mucho por los inconvenientes que pasaste y por tu permanencia, podemos cuadruplicar tus gb sin subir el precio.',
        },
    ],
    // CF 49.9 en adelante
    C: [
        {
            etiqueta: NC,
            texto:
                'queremos darte más beneficios con tu plan Movistar: podemos cuadruplicar tus GB sin subir el precio y, además, tendrás Movistar TV Lite y podrás elegir una suscripción entre Sony One, Inconcert, Tanoshi, Freeletics, PlayKids, Crehana o Babbel, sin costo por 24 meses.',
        },
        {
            etiqueta: CR,
            texto:
                '(Nombre del cliente), lamento mucho por los inconvenientes que pasaste y por tu permanencia, podemos cuadruplicar tus gb sin subir el precio y además podras acceder a Movistar TV Lite y podrás elegir una suscripción entre Sony One, Inconcert, Tanoshi, Freeletics, PlayKids, Crehana o Babbel, sin costo por 24 meses.',
        },
    ],
}

export const SPEECH_OFERTA_1: Speech = {
    etiqueta: 'Speech oferta 1 (si no acepta la REPO)',
    texto:
        'El día de hoy quiero compensarte y ayudarte para que pagues menos, te otorgo un XX% de dscto por 6 meses, así reduces tu gasto mensual. ¿Qué te parece?',
}

export const SPEECHS_CAPL: Speech[] = [
    {
        etiqueta: 'Con GB',
        texto:
            'Comprendo su situación y como ayuda extra te puedo a bajar tu tarifa a un plan de S/XX para que no pierdas tu número, y regalarte [XX] GB adicionales por 6 meses para que sigas disfrutando con los beneficios de tu plan con más GB y pagando menos ¿Té activamos el nuevo plan?',
    },
    {
        etiqueta: 'Sin GB',
        texto:
            'Comprendo su situación y como ayuda extra te puedo a bajar tu tarifa a un plan de S/XX para que no pierdas tu número y sigas disfrutando con los beneficios de tu plan con más GB y pagando menos. ¿Te activamos el nuevo plan?',
    },
]

/* ---------- Parrilla antigua (planes regulares) ---------- */
export type FilaAntigua = {
    cf: string
    antes: string
    ahora: string
    grupo: 'A' | 'B' | 'C'
    repo: string
    o1: string | null
    o2: string | null
    o3: string | null
}

const F = (
    cf: string,
    grupo: 'A' | 'B' | 'C',
    repo: string,
    o1: string | null,
    o2: string | null,
    o3: string | null,
): FilaAntigua => {
    const p = PARRILLA.find((x) => x.cf === cf)!
    return { cf, antes: p.antes, ahora: p.ahora, grupo, repo, o1, o2, o3 }
}

// null = celda combinada o ilegible en el PDF: se muestra "Por confirmar".
export const FILAS_ANTIGUA: FilaAntigua[] = [
    F('20.9', 'A', 'REPO + Bono 30GBx6m (Bono manual)', 'Bono 50GBx6m (Bono manual)', null, null),
    F('25.9', 'A', 'REPO + 30GBx6m', '20%x6m ó Bono 50GBx6m (Bono manual)', 'CAPL 20.9 (4GB del Plan Max.)', null),
    F('29.9', 'A', 'REPO + 30GBx6m', '20% x 6 m', 'CAPL 25.9 (10GB +30GBx6m del Plan Max)', null),
    F('35.9', 'A', 'REPO + 50GBx6m', null, 'CAPL 29.9 (20GB +30GBx6m del Plan Max)', null),
    F('39.9', 'A', 'REPO + 100GBx6m', 'REPO + 20% x 6 m', 'CAPL 35.9 (30GB +50GBx6m del Plan Max)', 'CAPL 29.9 (20GB +30GBx6m del Plan Max)'),
    F('45.9', 'B', 'REPO', null, 'CAPL 39.9 (125GB +100GBx6m del Plan Max)', null),
    F('49.9', 'C', 'REPO', null, 'CAPL 45.9 (170GB del Plan Max.)', 'CAPL 39.9 (125GB +100GBx6m del Plan Max)'),
    F('55.9', 'C', 'REPO', null, 'CAPL 49.9 (250GB del Plan Max.)', null),
    F('59.9', 'C', 'REPO', null, 'CAPL 55.9 (280GB del Plan Max.)', null),
    F('65.9', 'C', 'REPO', null, 'CAPL 59.9 (500GB del Plan Max.)', null),
    F('69.9', 'C', 'REPO', '30% x 6 m', 'CAPL 65.9 (600GB del Plan Max.)', null),
    F('74.9', 'C', 'REPO', null, 'CAPL 69.9 (650GB del Plan Max.)', null),
    F('79.9', 'C', 'REPO', null, 'CAPL 74.9 (700GB del Plan Max.)', null),
    F('85.9', 'C', 'REPO', null, 'CAPL 79.90 (GB Ilimitados del Plan Max)', null),
    F('99.9', 'C', 'REPO', null, null, null),
    F('114.9', 'C', 'REPO', null, null, null),
]

/* ---------- Plan adicional / Porta ---------- */
const SPEECH_ADIC_O1: Speech = {
    etiqueta: 'Speech oferta 1 (porcentaje por validar)',
    texto: 'El Mix indica REPO + 20% x 6 meses y, si no acepta REPO, descuento de S/5 x 6 meses. Confirma qué alternativa corresponde antes de comunicarla.',
}
const speechCapl = (precio: string, beneficio: string): Speech => ({
    etiqueta: 'Speech CAPL · S/' + precio,
    texto: 'Comprendo tu situación. Como alternativa, puedo ofrecerte un cambio a un plan de S/' + precio + ' con ' + beneficio + '. Así mantienes tu número y accedes a los beneficios de ese plan. ¿Te gustaría que revisemos la activación?',
})
const OFERTA_1_ADIC = 'REPO + 20% x 6 m. Si no acepta REPO solo Dscto S/5x6m'

export const CASOS_ADICIONAL: { id: string; titulo: string; bloques: Bloque[] }[] = [
    {
        id: 'adic-39',
        titulo: 'Plan adicional o Porta · 39.90 (en el PDF figura «CF=39.00»)',
        bloques: [
            {
                titulo: 'REPO',
                texto: 'REPO 39.9: 125 GB + 100GBx6m',
                speeches: [
                    {
                        etiqueta: NC,
                        texto:
                            '[Nombre del cliente], queremos darte una razón más para seguir disfrutando tu plan Movistar: regalarte 100 GB adicionales por 6 meses, 225 GB en total manteniendo el mismo precio de tu plan.',
                    },
                    {
                        etiqueta: CR,
                        texto:
                            '(Nombre del cliente), lamento mucho por los inconvenientes que pasaste y por tu permanencia, podemos regalarte 100 GB adicionales por 6 meses,225 GB en total manteniendo el',
                        incompleto: true,
                    },
                ],
            },
            { titulo: 'Oferta 1', texto: OFERTA_1_ADIC, speeches: [SPEECH_ADIC_O1] },
            { titulo: 'Oferta 2', texto: 'CAPL 29.9 (20GB +30GBx6m)', speeches: [speechCapl('29.90', '20 GB y 30 GB adicionales por 6 meses')] },
        ],
    },
    {
        id: 'adic-42',
        titulo: 'Plan adicional o Porta · CF=42.90',
        bloques: [
            {
                titulo: 'Oferta',
                texto: 'Dscto de S/3 soles ó CAPL 39.90 (125GB +100GBx6m)',
                speeches: [
                    {
                        etiqueta: 'Speech',
                        texto:
                            'El día de hoy queremos compensarte, te otorgo S/3 soles de descuento por 6 meses para que pagues menos. ¿Te parece? Si no acepta: Ya que no deseas el descuento, te compenso con 125GB + 100GB adicionales por 6 meses por S/39.90. ¿Lo activamos?',
                    },
                ],
            },
        ],
    },
    {
        id: 'porta-49',
        titulo: 'Plan Porta · CF=49.90',
        bloques: [
            {
                titulo: 'REPO',
                texto: 'REPO 49.90: 250 GB',
                speeches: [
                    {
                        etiqueta: NC,
                        texto:
                            '[Nombre del cliente], queremos darte más beneficios con tu plan Movistar: podemos aumentar tus GB de 135 a 250 GB sin subir el precio y, además, tendrás Movistar TV Lite y podrás elegir una suscripción entre Sony One, Inconcert, Tanoshi, Freeletics, PlayKids, Crehana o Babbel, sin costo por 24 meses.',
                    },
                    {
                        etiqueta: CR,
                        texto:
                            '(Nombre del cliente), lamento mucho por los inconvenientes que pasaste y por tu permanencia, podemos aumentar tus GB de 135 a 250 GB sin subir el precio y además podras acceder a Movistar TV Lite y podrás elegir una suscripción entre Sony One, Inconcert, Tanoshi, Freeletics, PlayKids, Crehana o Babbel, sin costo por 24 meses.',
                    },
                ],
            },
            { titulo: 'Oferta 1', texto: OFERTA_1_ADIC, speeches: [SPEECH_ADIC_O1] },
            { titulo: 'Oferta 2', texto: 'CAPL 39.90 (125GB +100GBx6m)', speeches: [speechCapl('39.90', '125 GB y 100 GB adicionales por 6 meses')] },
        ],
    },
    {
        id: 'porta-52',
        titulo: 'Plan Porta · CF=52.90',
        bloques: [
            {
                titulo: 'Oferta',
                texto: 'Dscto de S/3 soles ó CAPL 49.90 (250 GB del Plan Max)',
                speeches: [
                    {
                        etiqueta: 'Speech',
                        texto:
                            'El día de hoy queremos compensarte, te otorgo S/3 soles de descuento por 6 meses para que pagues menos. ¿Te parece?. Si no acepta: Ya que no deseas el descuento, te compenso con 250GB del Plan Max por S/49.90. ¿Lo activamos?',
                    },
                ],
            },
        ],
    },
]

/* ---------- Reglas ---------- */
export const REGLAS_ANTIGUA: string[] = [
    'Aplica REPO solo cuando el CF del plan actual coincide con el CF de un Plan Máximo de la parrilla nueva. Se ofrece REPO + beneficios adicionales según el clúster; si no acepta, ofertas 1, 2 y 3.',
    'Si el CF no coincide con ningún Plan Máximo, no aplica REPO: solo bonos o descuentos manuales según el Mix (ofertas 1, 2 y 3 en ese orden). No aplican bonos automáticos, porque están asociados a la REPO.',
    'No se combinan las ofertas entre ellas: se ofrecen por separado.',
    'Los downsell permitidos son únicamente los establecidos en el Mix de herramientas.',
    'Si el cliente tiene permanencia, proceder según el lineamiento vigente.',
    'Si el cliente dice explícitamente que no usa el servicio, recibe la REPO y, si no la acepta, REPO + Dscto.',
    'Cliente menciona IP: speech disuasivo de IP; si no acepta, descuento de S/2 o S/3; si no acepta, recién las ofertas del Mix.',
]

export const REGLAS_MAXIMO: string[] = [
    'No corresponde aplicar REPO: solo se ofrecen las ofertas 1, 2 y 3.',
    'Se puede ofrecer CAPL Upsell cuando el cliente solicita mayores beneficios o más gigas. El plan sale con el descuento correspondiente.',
    'Los downsell permitidos son únicamente los establecidos en el Mix de herramientas.',
    'Si el cliente tiene permanencia, proceder según el lineamiento vigente.',
    'No se combinan las ofertas entre ellas: se ofrecen por separado.',
    'Los bonos de los CF de S/ 25.90 a S/ 39.90 de la parrilla Plan Máximo son beneficios automáticos incluidos en el plan.',
    'CF S/ 39.90 Plan Mi Movistar retenido con oferta REPO + 20% x 6 meses: cambiar a la nueva parrilla destacando 125 GB + 100 GB adicionales x 6 meses (bono automático) y aplicar además 20% de descuento x 6 meses.',
]

export const REGLAS_ADICIONAL: string[] = [
    'Clientes con permanencia con plan adicional o porta: como primera opción, ofrecer un descuento de S/5 x 6 meses.',
    'Si no acepta, se pueden ofrecer las herramientas del cuadro e informar la activación de penalidad según lineamientos.',
]

export const MOTIVOS_REGLAS: { motivo: string; accion: string }[] = [
    {
        motivo: 'Incremento de precio',
        accion:
            'Disculparse por el IP y migrarlo al plan inicial antes del IP o algún plan similar. Si el cliente no desea, se puede ofrecer el MIX por cargo de origen.',
    },
    {
        motivo: 'Baja Postpago: no puede pagar el recibo emitido',
        accion: 'Si tiene un cargo origen de S/50 a más, brindar un ajuste de S/20.',
    },
    {
        motivo: 'Averías, problemas de navegación, internet o señal',
        accion: 'Brindar el reseteo como acompañamiento.',
    },
    {
        motivo: 'Facturación o reclamo no solucionado',
        accion: 'Brindar ajuste.',
    },
    {
        motivo: 'Hostigamiento telefónico u otro motivo',
        accion: 'Si solicita baja o migración, gestionar el cambio de número.',
    },
    {
        motivo: 'Mudanza y viaje',
        accion: 'Brindar suspensión temporal como última opción.',
    },
]

export const ULTIMA_OPCION: Bloque = {
    titulo: 'Como última opción (todos los motivos)',
    texto: 'Plan de S/20.90 con 4GB + bono de 30GB x 6 meses (Bono manual)',
    speeches: [
        {
            etiqueta: 'Speech',
            texto:
                'queremos que mantenga su linea y no pierda sus beneficios, solo por el día de hoy, le damos un nuevo plan de S/20.90 con 4GB y además te regalamos un bono de 30GB x 6 meses (Bono manual) y también seguirás contando con los beneficios exclusivos que le da',
            incompleto: true,
        },
    ],
}

export const IP_BLOQUE: Bloque = {
    titulo: 'Cliente menciona IP',
    texto:
        'Speech disuasivo de IP → si no acepta, descuento de S/2 o S/3 → si no acepta, recién las ofertas del Mix de herramientas.',
}