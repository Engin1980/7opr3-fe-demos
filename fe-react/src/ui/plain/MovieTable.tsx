import type { MovieSortColumn } from '../../model/movie'
import type { MovieTableProps } from '../contract'
import './plain.css'
import { Button } from './Button'

const COLUMNS: { key: MovieSortColumn; label: string }[] = [
  { key: 'title', label: 'Název' },
  { key: 'releaseYear', label: 'Rok' },
  { key: 'rating', label: 'Hodnocení' },
  { key: 'addedAt', label: 'Přidáno' },
  { key: 'addedBy', label: 'Přidal' },
]

export function MovieTable({
  status,
  movies,
  errorMessage,
  onRetry,
  sort,
  onSortChange,
  onEdit,
  onDelete,
  refreshing,
}: MovieTableProps) {
  if (status === 'loading') {
    return (
      <div className="plain-ui p-state" role="status">
        Načítání…
      </div>
    )
  }
  if (status === 'error') {
    return (
      <div className="plain-ui p-state" role="alert">
        <p className="p-error">{errorMessage ?? 'Seznam se nepodařilo načíst.'}</p>
        <Button onClick={onRetry}>Zkusit znovu</Button>
      </div>
    )
  }
  return (
    <div className="plain-ui p-table-wrap" aria-busy={refreshing}>
      <table className="p-table">
        <thead>
          <tr>
            {COLUMNS.map((c) => (
              <th
                key={c.key}
                scope="col"
                aria-sort={
                  sort.column === c.key
                    ? sort.direction === 'asc'
                      ? 'ascending'
                      : 'descending'
                    : 'none'
                }
              >
                <button type="button" className="p-sort" onClick={() => onSortChange(c.key)}>
                  {c.label}
                  {sort.column === c.key && (sort.direction === 'asc' ? ' ▲' : ' ▼')}
                </button>
              </th>
            ))}
            <th scope="col">Akce</th>
          </tr>
        </thead>
        <tbody>
          {movies.map((m) => (
            <tr key={m.id}>
              <td>{m.title}</td>
              <td>{m.releaseYear}</td>
              <td>{m.rating} / 5</td>
              <td>{m.addedAt}</td>
              <td>{m.addedByLogin}</td>
              <td>
                <div className="p-actions">
                  <button
                    type="button"
                    className="p-btn p-btn-small"
                    aria-label={`Upravit ${m.title}`}
                    onClick={() => onEdit(m)}
                  >
                    Upravit
                  </button>
                  <button
                    type="button"
                    className="p-btn p-btn-small p-btn-danger"
                    aria-label={`Smazat ${m.title}`}
                    onClick={() => onDelete(m)}
                  >
                    Smazat
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {movies.length === 0 && <div className="p-state">Žádné filmy neodpovídají hledání.</div>}
    </div>
  )
}
