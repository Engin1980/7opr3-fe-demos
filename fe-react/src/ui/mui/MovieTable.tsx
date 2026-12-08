import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Paper from '@mui/material/Paper'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TableSortLabel from '@mui/material/TableSortLabel'
import type { MovieSortColumn } from '../../model/movie'
import type { MovieTableProps } from '../contract'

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
      <Box role="status" sx={{ p: 4, textAlign: 'center' }}>
        <CircularProgress aria-label="Načítání" />
      </Box>
    )
  }
  if (status === 'error') {
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" size="small" onClick={onRetry}>
            Zkusit znovu
          </Button>
        }
      >
        {errorMessage ?? 'Seznam se nepodařilo načíst.'}
      </Alert>
    )
  }
  return (
    <TableContainer component={Paper} aria-busy={refreshing} sx={{ opacity: refreshing ? 0.6 : 1 }}>
      <Table>
        <TableHead>
          <TableRow>
            {COLUMNS.map((c) => (
              <TableCell
                key={c.key}
                sortDirection={sort.column === c.key ? sort.direction : false}
              >
                <TableSortLabel
                  active={sort.column === c.key}
                  direction={sort.column === c.key ? sort.direction : 'asc'}
                  onClick={() => onSortChange(c.key)}
                >
                  {c.label}
                </TableSortLabel>
              </TableCell>
            ))}
            <TableCell>Akce</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {movies.map((m) => (
            <TableRow key={m.id} hover>
              <TableCell>{m.title}</TableCell>
              <TableCell>{m.releaseYear}</TableCell>
              <TableCell>{m.rating} / 5</TableCell>
              <TableCell>{m.addedAt}</TableCell>
              <TableCell>{m.addedByLogin}</TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>
                <Button size="small" onClick={() => onEdit(m)} aria-label={`Upravit ${m.title}`}>
                  Upravit
                </Button>
                <Button
                  size="small"
                  color="error"
                  onClick={() => onDelete(m)}
                  aria-label={`Smazat ${m.title}`}
                >
                  Smazat
                </Button>
              </TableCell>
            </TableRow>
          ))}
          {movies.length === 0 && (
            <TableRow>
              <TableCell colSpan={COLUMNS.length + 1} align="center" sx={{ py: 4 }}>
                Žádné filmy neodpovídají hledání.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  )
}
