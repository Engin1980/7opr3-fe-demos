import { createContext, useContext } from 'react'
import type { UiKit } from './contract'

export const UiContext = createContext<UiKit | null>(null)

/** Vrací sadu komponent aktuální varianty UI (plain / mui). */
export function useUi(): UiKit {
  const kit = useContext(UiContext)
  if (!kit) throw new Error('useUi musí být uvnitř UiContext.Provider')
  return kit
}
