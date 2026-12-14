import { useCallback, useMemo } from 'react'
import { useLocalStorage } from './useLocalStorage'
import { purgarHistorial } from '../lib/historial'
import type { EntradaHistorial } from '../types'

export function useHistorial() {
    const [guardadas, setGuardadas] = useLocalStorage<EntradaHistorial[]>(
        'retentool:historial',
        [],
        (v) => (Array.isArray(v) ? purgarHistorial(v) : []),
    )

    const entradas = useMemo(() => purgarHistorial(guardadas), [guardadas])

    const agregar = useCallback(
        (nueva: Omit<EntradaHistorial, 'id' | 'fecha'>) => {
            setGuardadas((prev) => {
                const vigentes = purgarHistorial(prev)
                const ultima = vigentes[0]
                // Repetir la copia sin cambios no debe crear otra llamada.
                if (ultima && ((nueva.huella && ultima.huella === nueva.huella) || (!nueva.huella && ultima.texto === nueva.texto))) return vigentes
                return [
                    {
                        ...nueva,
                        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                        fecha: new Date().toISOString(),
                    },
                    ...vigentes,
                ]
            })
        },
        [setGuardadas],
    )

    const eliminar = useCallback(
        (id: string) => setGuardadas((prev) => prev.filter((e) => e.id !== id)),
        [setGuardadas],
    )

    const vaciar = useCallback(() => setGuardadas([]), [setGuardadas])

    return { entradas, agregar, eliminar, vaciar }
}