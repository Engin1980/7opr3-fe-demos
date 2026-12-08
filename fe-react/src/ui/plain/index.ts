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

/** UI varianta bez knihovny: čisté HTML + vlastní CSS (plain.css, omezené na .plain-ui). */
export const plainKit: UiKit = {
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
