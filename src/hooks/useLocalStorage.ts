import { useEffect, useState } from 'react'

export function useLocalStorage<T>(clave: string, inicial: T, alCargar?: (v: T) => T) {
    const [valor, setValor] = useState<T>(() => {
        try {
            const guardado = localStorage.getItem(clave)
            if (!guardado) return inicial
            const dato = JSON.parse(guardado) as T
            return alCargar ? alCargar(dato) : dato
        } catch {
            return inicial
        }
    })

    useEffect(() => {
        try {
            localStorage.setItem(clave, JSON.stringify(valor))
        } catch {
            // almacenamiento no disponible: se ignora
        }
    }, [clave, valor])

    return [valor, setValor] as const
}