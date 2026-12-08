import { useId } from 'react'
import type { PagerProps } from '../contract'
import './plain.css'
import { Button } from './Button'

export function Pager({
  pageIndex,
  pageSize,
  totalItems,
  pageSizeOptions,
  onPageChange,
  onPageSizeChange,
}: PagerProps) {
  const id = useId()
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const from = totalItems === 0 ? 0 : pageIndex * pageSize + 1
  const to = Math.min(totalItems, (pageIndex + 1) * pageSize)
  return (
    <nav className="plain-ui p-pager" aria-label="Stránkování">
      <label htmlFor={id}>Na stránku</label>
      <select
        id={id}
        className="p-input"
        value={pageSize}
        onChange={(e) => onPageSizeChange(Number(e.target.value))}
      >
        {pageSizeOptions.map((n) => (
          <option key={n} value={n}>
            {n}
          </option>
        ))}
      </select>
      <span>
        {from}–{to} z {totalItems}
      </span>
      <Button disabled={pageIndex <= 0} onClick={() => onPageChange(pageIndex - 1)}>
        Předchozí
      </Button>
      <span>
        Strana {pageIndex + 1} / {totalPages}
      </span>
      <Button disabled={pageIndex + 1 >= totalPages} onClick={() => onPageChange(pageIndex + 1)}>
        Další
      </Button>
    </nav>
  )
}
