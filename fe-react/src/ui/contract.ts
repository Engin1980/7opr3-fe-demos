import type { ComponentType, ReactNode } from 'react'
import type { AppNotification } from '../model/notification'
import type { Movie, MovieInput, MovieSortColumn, SortDirection } from '../model/movie'

/**
 * Rozhraní UI vrstvy. Stránky (src/pages) znají jen tyto komponenty a jejich props; implementace
 * je v ui/plain (čisté HTML + CSS) a ui/mui (MUI). Logika formulářů je sdílená v services/forms,
 * takže UI vrstva jen vykresluje.
 */

export interface LayoutProps {
  title: string
  /** Login přihlášeného uživatele (null na přihlašovací stránce). */
  userLogin: string | null
  onLogout?: () => void
  /** Prostor pro doplňkové ovládání v hlavičce (např. přepínač variant UI). */
  headerExtra?: ReactNode
  children: ReactNode
}

export interface LoginFormProps {
  onSubmit: (login: string, password: string) => Promise<void>
  /** Obecná chyba přihlášení (např. špatné heslo). */
  error: string | null
}

export interface ButtonProps {
  variant?: 'primary' | 'secondary'
  type?: 'button' | 'submit'
  disabled?: boolean
  onClick?: () => void
  children: ReactNode
}

export interface SearchBoxProps {
  label: string
  value: string
  onChange: (value: string) => void
}

export interface MovieTableProps {
  status: 'loading' | 'error' | 'ready'
  movies: Movie[]
  errorMessage?: string
  onRetry: () => void
  sort: { column: MovieSortColumn; direction: SortDirection }
  onSortChange: (column: MovieSortColumn) => void
  onEdit: (movie: Movie) => void
  onDelete: (movie: Movie) => void
  /** Probíhá načítání další stránky nebo nového hledání (stará data jsou zatím vidět). */
  refreshing: boolean
}

export interface PagerProps {
  /** Číslováno od 0. */
  pageIndex: number
  pageSize: number
  totalItems: number
  pageSizeOptions: readonly number[]
  onPageChange: (pageIndex: number) => void
  onPageSizeChange: (pageSize: number) => void
}

export interface MovieFormDialogProps {
  /** null = přidání nového filmu, jinak editace daného filmu (stejný formulář). */
  movie: Movie | null
  submitting: boolean
  /** Chyby polí z backendu (validační chyba 400). */
  serverFieldErrors: Record<string, string>
  /** Obecná chyba uložení. */
  formError: string | null
  onSubmit: (input: MovieInput) => void
  onCancel: () => void
}

export interface ConfirmDialogProps {
  title: string
  message: string
  confirmLabel: string
  cancelLabel: string
  busy: boolean
  onConfirm: () => void
  onCancel: () => void
}

export interface NotificationsProps {
  items: AppNotification[]
  onDismiss: (id: number) => void
}

export interface UiKit {
  Layout: ComponentType<LayoutProps>
  LoginForm: ComponentType<LoginFormProps>
  Button: ComponentType<ButtonProps>
  SearchBox: ComponentType<SearchBoxProps>
  MovieTable: ComponentType<MovieTableProps>
  Pager: ComponentType<PagerProps>
  MovieFormDialog: ComponentType<MovieFormDialogProps>
  ConfirmDialog: ComponentType<ConfirmDialogProps>
  Notifications: ComponentType<NotificationsProps>
}
