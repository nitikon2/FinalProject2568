import { createTheme } from '@mui/material/styles';

// Professional Admin Theme
const professionalAdminTheme = createTheme({
  palette: {
    primary: {
      main: '#1a4f8b',       // Professional Navy Blue
      light: '#2d6baf',      // Lighter Blue
      dark: '#0d2b4d',       // Dark Blue
      contrastText: '#ffffff'
    },
    secondary: {
      main: '#2c7a7b',       // Teal accent
      light: '#38a3a5',      // Light Teal
      dark: '#1d5354',       // Dark Teal
      contrastText: '#ffffff'
    },
    background: {
      default: '#f8fafc',    // Light Gray Background
      paper: '#ffffff',      // White
      secondary: '#f1f5f9'   // Secondary Background
    },
    text: {
      primary: '#1e293b',    // Dark Slate
      secondary: '#475569',  // Medium Slate
      disabled: '#94a3b8'    // Light Slate
    },
    success: {
      main: '#059669',       // Green
      light: '#10b981',
      dark: '#047857'
    },
    warning: {
      main: '#d97706',       // Orange
      light: '#f59e0b',
      dark: '#b45309'
    },
    error: {
      main: '#dc2626',       // Red
      light: '#ef4444',
      dark: '#b91c1c'
    },
    info: {
      main: '#0284c7',       // Sky Blue
      light: '#0ea5e9',
      dark: '#0369a1'
    }
  },
  typography: {
    fontFamily: '"Inter", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 700,
      fontSize: '2.5rem'
    },
    h2: {
      fontWeight: 600,
      fontSize: '2rem'
    },
    h3: {
      fontWeight: 600,
      fontSize: '1.75rem'
    },
    h4: {
      fontWeight: 600,
      fontSize: '1.5rem'
    },
    h5: {
      fontWeight: 600,
      fontSize: '1.25rem'
    },
    h6: {
      fontWeight: 600,
      fontSize: '1rem'
    }
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: '8px',
          textTransform: 'none',
          fontWeight: 500
        },
        contained: {
          boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
          '&:hover': {
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
          }
        }
      }
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: '12px',
          boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06)',
          '&:hover': {
            boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -2px rgba(0,0,0,0.05)'
          }
        }
      }
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none'
        }
      }
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
        }
      }
    }
  },
  shape: {
    borderRadius: 8
  }
});

export default professionalAdminTheme;