import { useEffect } from 'react'

export function useEscape(alPresionar: () => void) {
    useEffect(() => {
        const manejar = (e: KeyboardEvent) => {
            if (e.key === 'Escape') alPresionar()
        }
        window.addEventListener('keydown', manejar)
        return () => window.removeEventListener('keydown', manejar)
    }, [alPresionar])
}