import AppBar from '@mui/material/AppBar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import ScopedCssBaseline from '@mui/material/ScopedCssBaseline'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import type { LayoutProps } from '../contract'

/** ScopedCssBaseline: reset stylů platí jen uvnitř této komponenty, takže neovlivní variantu plain. */
export function Layout({ title, userLogin, onLogout, headerExtra, children }: LayoutProps) {
  return (
    <ScopedCssBaseline>
      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
        <AppBar position="static">
          <Toolbar sx={{ gap: 2 }}>
            <Typography variant="h6" component="h1" sx={{ flexGrow: 1 }}>
              {title}
            </Typography>
            <Box sx={{ '& a': { color: 'inherit' } }}>{headerExtra}</Box>
            {userLogin && <Typography variant="body2">Přihlášen: {userLogin}</Typography>}
            {userLogin && onLogout && (
              <Button color="inherit" variant="outlined" onClick={onLogout}>
                Odhlásit
              </Button>
            )}
          </Toolbar>
        </AppBar>
        <Container component="main" maxWidth="lg" sx={{ py: 3 }}>
          {children}
        </Container>
      </Box>
    </ScopedCssBaseline>
  )
}
