import { createTheme } from '@mui/material/styles'

// MUI v4-style keys (`overrides`, `palette.type`, `typography.useNextVariants`) were
// ignored by MUI 5 and had no effect on the live site, so they are not carried over.
const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      light: '#ceead6',
      main: '#1e8e3e',
      dark: '#137333',
      contrastText: '#fff',
    },
    contrastThreshold: 3,
    tonalOffset: 0.2,
    background: {
      default: '#fff',
    },
  },
})

export default theme
