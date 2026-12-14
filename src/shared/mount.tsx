import { type ComponentType, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/geist'
import DirectionSwitcher from './DirectionSwitcher'
import type { DirectionId } from './directions'

/** Renders a direction's page into #root, with the direction switcher on top. */
export function mountDirection(App: ComponentType, id: DirectionId) {
  const root = document.getElementById('root')
  if (!root) throw new Error('Missing #root element')
  createRoot(root).render(
    <StrictMode>
      <App />
      <DirectionSwitcher current={id} />
    </StrictMode>,
  )
}
