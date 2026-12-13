import { useState } from 'react'
import AjustesPanel from './components/AjustesPanel'
import Header from './components/Header'
import HistorialPanel from './components/HistorialPanel'
import Inicio from './components/Inicio'
import Tipificaciones from './components/Tipificaciones'
import { useAjustes } from './hooks/useAjustes'
import { useHistorial } from './hooks/useHistorial'
import { AJUSTES_INICIALES, DATOS_GENERAL_INICIAL, DATOS_NO_APLICA_INICIAL } from './types'
import type { DatosGeneral, DatosNoAplica, Seccion } from './types'
import Herramientas from './components/Herramientas'
import AsistenteRetenciones from './components/AsistenteRetenciones'

type Panel = 'ajustes' | 'historial' | null

export default function App() {
  const [seccion, setSeccion] = useState<Seccion>('inicio')
  const [general, setGeneral] = useState<DatosGeneral>(DATOS_GENERAL_INICIAL)
  const [noAplica, setNoAplica] = useState<DatosNoAplica>(DATOS_NO_APLICA_INICIAL)
  const [panel, setPanel] = useState<Panel>(null)
  const [ajustes, setAjustes] = useAjustes()
  const historial = useHistorial()

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header
        seccion={seccion}
        onNavegar={setSeccion}
        onAbrirHistorial={() => setPanel('historial')}
        onAbrirAjustes={() => setPanel('ajustes')}
        totalHistorial={historial.entradas.length}
      />
      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
        {seccion === 'inicio' && <Inicio onComenzar={() => setSeccion('tipificaciones')} onHerramientas={() => setSeccion('herramientas')} onCopiloto={() => setSeccion('copiloto')} totalHistorial={historial.entradas.length} />}
        {seccion === 'tipificaciones' && (
          <Tipificaciones
            general={general}
            setGeneral={setGeneral}
            noAplica={noAplica}
            setNoAplica={setNoAplica}
            onCopiada={historial.agregar}
          />
        )}
        {seccion === 'herramientas' && <Herramientas />}
        {seccion === 'copiloto' && <AsistenteRetenciones />}
      </main>

      {panel === 'ajustes' && (
        <AjustesPanel
          ajustes={ajustes}
          onChange={(cambios) => setAjustes((prev) => ({ ...prev, ...cambios }))}
          onRestablecer={() => setAjustes(AJUSTES_INICIALES)}
          onCerrar={() => setPanel(null)}
        />
      )}
      {panel === 'historial' && (
        <HistorialPanel
          entradas={historial.entradas}
          onEliminar={historial.eliminar}
          onVaciar={historial.vaciar}
          onCerrar={() => setPanel(null)}
        />
      )}
    </div>
  )
}