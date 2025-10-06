import { createTheme } from '@mui/material/styles';

export const adminTheme = createTheme({
  palette: {
    primary: {
      main: '#1a237e',
      light: '#283593', 
      dark: '#1a237e',
    },
    background: {
      default: '#f0f4f8',
      paper: '#ffffff'
    }
  },
  components: {
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: '#1a237e',
          backgroundImage: 'none'
        }
      }
    }
  }
});