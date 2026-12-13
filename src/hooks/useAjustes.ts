import { useEffect } from 'react'
import { useLocalStorage } from './useLocalStorage'
import { AJUSTES_INICIALES } from '../types'
import type { Ajustes, TamanoTexto } from '../types'

const TAMANOS: Record<TamanoTexto, string> = {
    pequeno: '90%',
    normal: '100%',
    grande: '112%',
}

export function useAjustes() {
    const [ajustes, setAjustes] = useLocalStorage<Ajustes>(
        'retentool:ajustes',
        AJUSTES_INICIALES,
        (v) => ({ ...AJUSTES_INICIALES, ...v }),
    )

    useEffect(() => {
        const raiz = document.documentElement
        const sistema = window.matchMedia('(prefers-color-scheme: dark)')

        const aplicarTema = () => {
            const oscuro = ajustes.tema === 'oscuro' || (ajustes.tema === 'sistema' && sistema.matches)
            raiz.classList.toggle('dark', oscuro)
        }

        aplicarTema()
        sistema.addEventListener('change', aplicarTema)
        raiz.dataset.accent = ajustes.acento
        raiz.dataset.motion = ajustes.animaciones ? 'on' : 'off'
        raiz.style.fontSize = TAMANOS[ajustes.texto] ?? '100%'

        return () => sistema.removeEventListener('change', aplicarTema)
    }, [ajustes])

    return [ajustes, setAjustes] as const
}