import type { UiKit } from './contract'
import type { UiVariant } from './variants'

/** Kit se načítá líně, takže varianta /plain nestahuje MUI (a naopak). */
export function loadKit(variant: UiVariant): Promise<UiKit> {
  return variant === 'plain'
    ? import('./plain').then((m) => m.plainKit)
    : import('./mui').then((m) => m.muiKit)
}
