/** Varianty UI vrstvy: stejná aplikace na různých cestách (/plain/... a /mui/...). */
export const UI_VARIANTS = ['plain', 'mui'] as const
export type UiVariant = (typeof UI_VARIANTS)[number]

export function isUiVariant(value: string): value is UiVariant {
  return (UI_VARIANTS as readonly string[]).includes(value)
}
