import type { UiKit } from '../contract'
import { Button } from './Button'
import { ConfirmDialog } from './ConfirmDialog'
import { Layout } from './Layout'
import { LoginForm } from './LoginForm'
import { MovieFormDialog } from './MovieFormDialog'
import { MovieTable } from './MovieTable'
import { Notifications } from './Notifications'
import { Pager } from './Pager'
import { SearchBox } from './SearchBox'

/** UI varianta s MUI: stejné rozhraní jako ui/plain, jiné vykreslení. */
export const muiKit: UiKit = {
  Layout,
  LoginForm,
  Button,
  SearchBox,
  MovieTable,
  Pager,
  MovieFormDialog,
  ConfirmDialog,
  Notifications,
}
