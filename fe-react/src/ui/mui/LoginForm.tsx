import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useLoginForm } from '../../services/forms/useLoginForm'
import type { LoginFormProps } from '../contract'

export function LoginForm({ onSubmit, error }: LoginFormProps) {
  const form = useLoginForm(onSubmit)
  return (
    <Paper sx={{ maxWidth: 360, mx: 'auto', mt: 8, p: 3 }}>
      <Box component="form" onSubmit={form.handleSubmit} noValidate>
        <Typography variant="h5" component="h2" gutterBottom>
          Přihlášení
        </Typography>
        <TextField
          label="Login"
          fullWidth
          margin="normal"
          autoComplete="username"
          value={form.values.login}
          onChange={(e) => form.setField('login', e.target.value)}
          error={!!form.errors.login}
          helperText={form.errors.login}
        />
        <TextField
          label="Heslo"
          type="password"
          fullWidth
          margin="normal"
          autoComplete="current-password"
          value={form.values.password}
          onChange={(e) => form.setField('password', e.target.value)}
          error={!!form.errors.password}
          helperText={form.errors.password}
        />
        {error && (
          <Alert severity="error" sx={{ mt: 1 }}>
            {error}
          </Alert>
        )}
        <Button type="submit" variant="contained" disabled={form.submitting} sx={{ mt: 2 }}>
          {form.submitting ? 'Přihlašuji…' : 'Přihlásit'}
        </Button>
      </Box>
    </Paper>
  )
}
