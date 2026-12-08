import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Movie } from '../model/movie'
import type { UiKit } from './contract'
import { muiKit } from './mui'
import { plainKit } from './plain'

/**
 * Úroveň 2: testy komponent. Jedna sada testů běží nad OBĚMA implementacemi UiKit (plain i mui),
 * takže se obě varianty nemohou rozejít v chování, které stránky předpokládají.
 */
const kits: [string, UiKit][] = [
  ['plain', plainKit],
  ['mui', muiKit],
]

const alien: Movie = {
  id: 1,
  title: 'Alien',
  releaseYear: 1979,
  addedAt: '2026-01-01',
  addedByLogin: 'demo',
  rating: 4,
}
const matrix: Movie = { ...alien, id: 2, title: 'The Matrix', releaseYear: 1999, rating: 5 }

describe.each(kits)('UI varianta %s', (_name, kit) => {
  describe('MovieFormDialog', () => {
    const renderForm = (props: Partial<React.ComponentProps<UiKit['MovieFormDialog']>> = {}) => {
      const onSubmit = vi.fn()
      const onCancel = vi.fn()
      render(
        <kit.MovieFormDialog
          movie={null}
          submitting={false}
          serverFieldErrors={{}}
          formError={null}
          onSubmit={onSubmit}
          onCancel={onCancel}
          {...props}
        />,
      )
      return { onSubmit, onCancel }
    }

    it('přidání: prázdný formulář s nadpisem "Přidat film"', () => {
      renderForm()
      expect(screen.getByRole('dialog', { name: 'Přidat film' })).toBeInTheDocument()
      expect(screen.getByLabelText('Název')).toHaveValue('')
    })

    it('editace: stejný formulář je předvyplněný a má nadpis "Upravit film"', () => {
      renderForm({ movie: alien })
      expect(screen.getByRole('dialog', { name: 'Upravit film' })).toBeInTheDocument()
      expect(screen.getByLabelText('Název')).toHaveValue('Alien')
      expect(screen.getByLabelText('Rok vydání')).toHaveValue(1979)
      expect(screen.getByLabelText(/Hodnocení/)).toHaveValue(4)
    })

    it('neplatná data se neodešlou a zobrazí chyby u polí', async () => {
      const { onSubmit } = renderForm()
      const user = userEvent.setup()
      await user.clear(screen.getByLabelText('Rok vydání'))
      await user.click(screen.getByRole('button', { name: 'Uložit' }))

      expect(onSubmit).not.toHaveBeenCalled()
      expect(screen.getByText('Název je povinný.')).toBeInTheDocument()
      expect(screen.getByText('Zadejte rok jako celé číslo.')).toBeInTheDocument()
    })

    it('platná data se odešlou jako MovieInput', async () => {
      const { onSubmit } = renderForm()
      const user = userEvent.setup()
      await user.type(screen.getByLabelText('Název'), '  Dune ')
      await user.clear(screen.getByLabelText('Rok vydání'))
      await user.type(screen.getByLabelText('Rok vydání'), '2021')
      await user.clear(screen.getByLabelText(/Hodnocení/))
      await user.type(screen.getByLabelText(/Hodnocení/), '4')
      await user.click(screen.getByRole('button', { name: 'Uložit' }))

      expect(onSubmit).toHaveBeenCalledExactlyOnceWith({ title: 'Dune', releaseYear: 2021, rating: 4 })
    })

    it('zobrazí chyby polí vrácené serverem a obecnou chybu', () => {
      renderForm({ serverFieldErrors: { rating: 'Rating musí být 0-5' }, formError: 'Uložení selhalo' })
      expect(screen.getByText('Rating musí být 0-5')).toBeInTheDocument()
      expect(screen.getByText('Uložení selhalo')).toBeInTheDocument()
    })

    it('během ukládání nejde odeslat znovu', () => {
      renderForm({ submitting: true })
      expect(screen.getByRole('button', { name: /Ukládám/ })).toBeDisabled()
    })

    it('Zrušit zavolá onCancel', async () => {
      const { onCancel } = renderForm()
      await userEvent.setup().click(screen.getByRole('button', { name: 'Zrušit' }))
      expect(onCancel).toHaveBeenCalledOnce()
    })
  })

  describe('ConfirmDialog', () => {
    const renderConfirm = () => {
      const onConfirm = vi.fn()
      const onCancel = vi.fn()
      render(
        <kit.ConfirmDialog
          title="Smazat film"
          message="Opravdu?"
          confirmLabel="Smazat"
          cancelLabel="Zrušit"
          busy={false}
          onConfirm={onConfirm}
          onCancel={onCancel}
        />,
      )
      return { onConfirm, onCancel }
    }

    it('smazání proběhne až po potvrzení', async () => {
      const { onConfirm, onCancel } = renderConfirm()
      expect(screen.getByRole('dialog', { name: 'Smazat film' })).toBeInTheDocument()
      expect(onConfirm).not.toHaveBeenCalled()

      await userEvent.setup().click(screen.getByRole('button', { name: 'Smazat' }))

      expect(onConfirm).toHaveBeenCalledOnce()
      expect(onCancel).not.toHaveBeenCalled()
    })

    it('zrušení nic nesmaže', async () => {
      const { onConfirm, onCancel } = renderConfirm()
      await userEvent.setup().click(screen.getByRole('button', { name: 'Zrušit' }))
      expect(onCancel).toHaveBeenCalledOnce()
      expect(onConfirm).not.toHaveBeenCalled()
    })
  })

  describe('MovieTable', () => {
    const renderTable = (props: Partial<React.ComponentProps<UiKit['MovieTable']>> = {}) => {
      const handlers = {
        onRetry: vi.fn(),
        onSortChange: vi.fn(),
        onEdit: vi.fn(),
        onDelete: vi.fn(),
      }
      render(
        <kit.MovieTable
          status="ready"
          movies={[alien, matrix]}
          sort={{ column: 'title', direction: 'asc' }}
          refreshing={false}
          {...handlers}
          {...props}
        />,
      )
      return handlers
    }

    it('vykreslí řádky filmů', () => {
      renderTable()
      const rows = screen.getAllByRole('row')
      expect(rows).toHaveLength(3) // hlavička + 2 filmy
      expect(within(rows[1]).getByText('Alien')).toBeInTheDocument()
      expect(within(rows[2]).getByText('The Matrix')).toBeInTheDocument()
      expect(within(rows[2]).getByText('5 / 5')).toBeInTheDocument()
    })

    it('klik na hlavičku sloupce změní řazení', async () => {
      const { onSortChange } = renderTable()
      await userEvent.setup().click(screen.getByText('Rok'))
      expect(onSortChange).toHaveBeenCalledWith('releaseYear')
    })

    it('tlačítka Upravit a Smazat předají konkrétní film', async () => {
      const { onEdit, onDelete } = renderTable()
      const user = userEvent.setup()
      await user.click(screen.getByRole('button', { name: 'Upravit The Matrix' }))
      await user.click(screen.getByRole('button', { name: 'Smazat Alien' }))
      expect(onEdit).toHaveBeenCalledWith(matrix)
      expect(onDelete).toHaveBeenCalledWith(alien)
    })

    it('prázdný seznam zobrazí hlášku', () => {
      renderTable({ movies: [] })
      expect(screen.getByText('Žádné filmy neodpovídají hledání.')).toBeInTheDocument()
    })

    it('stav načítání', () => {
      renderTable({ status: 'loading', movies: [] })
      expect(screen.getByRole('status')).toBeInTheDocument()
      expect(screen.queryByRole('table')).not.toBeInTheDocument()
    })

    it('chyba načtení nabídne opakování', async () => {
      const { onRetry } = renderTable({ status: 'error', movies: [], errorMessage: 'Server je nedostupný' })
      expect(screen.getByText('Server je nedostupný')).toBeInTheDocument()
      await userEvent.setup().click(screen.getByRole('button', { name: 'Zkusit znovu' }))
      expect(onRetry).toHaveBeenCalledOnce()
    })
  })

  describe('Pager', () => {
    const renderPager = (pageIndex: number, totalItems = 40) => {
      const onPageChange = vi.fn()
      const onPageSizeChange = vi.fn()
      render(
        <kit.Pager
          pageIndex={pageIndex}
          pageSize={10}
          totalItems={totalItems}
          pageSizeOptions={[5, 10, 20]}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
        />,
      )
      return { onPageChange, onPageSizeChange }
    }

    it('Další a Předchozí posouvají stránky číslované od 0', async () => {
      const { onPageChange } = renderPager(1)
      const user = userEvent.setup()
      await user.click(screen.getByRole('button', { name: 'Další' }))
      await user.click(screen.getByRole('button', { name: 'Předchozí' }))
      expect(onPageChange).toHaveBeenNthCalledWith(1, 2)
      expect(onPageChange).toHaveBeenNthCalledWith(2, 0)
    })

    it('na první stránce nejde zpět, na poslední dopředu', () => {
      renderPager(0)
      expect(screen.getByRole('button', { name: 'Předchozí' })).toBeDisabled()
      expect(screen.getByRole('button', { name: 'Další' })).toBeEnabled()
    })

    it('na poslední stránce je Další zakázané', () => {
      renderPager(3)
      expect(screen.getByRole('button', { name: 'Další' })).toBeDisabled()
    })

    it('zobrazí rozsah položek', () => {
      renderPager(1)
      expect(screen.getByText('11–20 z 40')).toBeInTheDocument()
    })
  })

  describe('LoginForm', () => {
    it('prázdný formulář se neodešle a ukáže chyby', async () => {
      const onSubmit = vi.fn().mockResolvedValue(undefined)
      render(<kit.LoginForm onSubmit={onSubmit} error={null} />)
      await userEvent.setup().click(screen.getByRole('button', { name: 'Přihlásit' }))
      expect(onSubmit).not.toHaveBeenCalled()
      expect(screen.getByText('Zadejte login.')).toBeInTheDocument()
      expect(screen.getByText('Zadejte heslo.')).toBeInTheDocument()
    })

    it('odešle login a heslo', async () => {
      const onSubmit = vi.fn().mockResolvedValue(undefined)
      render(<kit.LoginForm onSubmit={onSubmit} error={null} />)
      const user = userEvent.setup()
      await user.type(screen.getByLabelText('Login'), 'demo')
      await user.type(screen.getByLabelText('Heslo'), 'tajne')
      await user.click(screen.getByRole('button', { name: 'Přihlásit' }))
      expect(onSubmit).toHaveBeenCalledWith('demo', 'tajne')
    })

    it('zobrazí chybu přihlášení', () => {
      render(<kit.LoginForm onSubmit={vi.fn()} error="Neplatný login nebo heslo" />)
      expect(screen.getByText('Neplatný login nebo heslo')).toBeInTheDocument()
    })
  })

  describe('SearchBox a Notifications', () => {
    it('SearchBox hlásí změny textu', async () => {
      const onChange = vi.fn()
      render(<kit.SearchBox label="Hledat v názvu" value="" onChange={onChange} />)
      await userEvent.setup().type(screen.getByLabelText('Hledat v názvu'), 'a')
      expect(onChange).toHaveBeenCalledWith('a')
    })

    it('Notifications zobrazí zprávy a umí je zavřít', async () => {
      const onDismiss = vi.fn()
      render(
        <kit.Notifications items={[{ id: 7, severity: 'success', message: 'Film byl přidán.' }]} onDismiss={onDismiss} />,
      )
      expect(screen.getByText('Film byl přidán.')).toBeInTheDocument()
      await userEvent.setup().click(screen.getByRole('button', { name: 'Zavřít zprávu' }))
      expect(onDismiss).toHaveBeenCalledWith(7)
    })
  })
})
