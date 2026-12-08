import TablePagination from '@mui/material/TablePagination'
import type { PagerProps } from '../contract'

/** MUI TablePagination používá stejně jako náš backend číslování stránek od 0. */
export function Pager({
  pageIndex,
  pageSize,
  totalItems,
  pageSizeOptions,
  onPageChange,
  onPageSizeChange,
}: PagerProps) {
  return (
    <TablePagination
      component="div"
      count={totalItems}
      page={pageIndex}
      rowsPerPage={pageSize}
      rowsPerPageOptions={[...pageSizeOptions]}
      onPageChange={(_, page) => onPageChange(page)}
      onRowsPerPageChange={(e) => onPageSizeChange(Number(e.target.value))}
      labelRowsPerPage="Na stránku"
      labelDisplayedRows={({ from, to, count }) => `${from}–${to} z ${count}`}
      getItemAriaLabel={(type) => (type === 'next' ? 'Další' : type === 'previous' ? 'Předchozí' : type === 'first' ? 'První' : 'Poslední')}
      slotProps={{ actions: { previousButton: { title: 'Předchozí' }, nextButton: { title: 'Další' } } }}
    />
  )
}
