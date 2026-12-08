import { Link, useParams } from '@tanstack/react-router'
import { UI_VARIANTS } from '../ui/variants'

/** Odkaz na stejnou stránku v druhé variantě UI (/plain <-> /mui). */
export function VariantSwitch({ page }: { page: 'login' | 'movies' }) {
  const { ui } = useParams({ strict: false })
  const other = UI_VARIANTS.find((v) => v !== ui) ?? 'plain'
  return (
    <Link to={page === 'login' ? '/$ui/login' : '/$ui/movies'} params={{ ui: other }}>
      Přepnout na variantu „{other}“
    </Link>
  )
}
