import React from 'react';
import { Box } from '@mui/material';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import AdminSidebar from '../admin/AdminSidebar';

// Forest Green Theme
const darkTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#2F5233',
      light: '#3D6B43',
      dark: '#1E351F',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#f9c74f',
      light: '#fbd36b',
      dark: '#f8bc21',
      contrastText: '#2f4b3f',
    },
    background: {
      default: '#f7f5f3',
      paper: '#ffffff',
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          textTransform: 'none',
          fontWeight: 600,
        },
        contained: {
          boxShadow: 'none',
          '&:hover': {
            boxShadow: '0 4px 12px rgba(47, 75, 63, 0.2)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0 4px 6px rgba(47, 75, 63, 0.1)',
        },
      },
    },
  },
});

const AdminLayout = ({ children }) => {
  return (
    <ThemeProvider theme={darkTheme}>
      <Box sx={{ display: 'flex', minHeight: '100vh' }}>
        <AdminSidebar />
        <Box
          sx={{
            flexGrow: 1,
            marginLeft: '280px',
            minHeight: '100vh',
            background: 'linear-gradient(180deg, #f8fafc 0%, #f0f4f8 100%)',
            position: 'relative',
            zIndex: 1,
            overflow: 'hidden',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: '`url(\"data:image/svg+xml,<svg xmlns=\\\"http://www.w3.org/2000/svg\\\" viewBox=\\\"0 0 100 100\\\"><circle cx=\\\"90\\\" cy=\\\"10\\\" r=\\\"1\\\" fill=\\\"%23ffffff\\\" opacity=\\\"0.1\\\"/><circle cx=\\\"20\\\" cy=\\\"80\\\" r=\\\"1.5\\\" fill=\\\"%23ffffff\\\" opacity=\\\"0.08\\\"/><circle cx=\\\"70\\\" cy=\\\"50\\\" r=\\\"0.8\\\" fill=\\\"%23ffffff\\\" opacity=\\\"0.12\\\"/><circle cx=\\\"10\\\" cy=\\\"30\\\" r=\\\"1.2\\\" fill=\\\"%23ffffff\\\" opacity=\\\"0.06\\\"/></svg>\") repeat`',
              backgroundSize: '150px 150px',
              opacity: 0.3,
              animation: 'furniFloat 30s ease-in-out infinite',
              pointerEvents: 'none',
              zIndex: 1
            }
          }}
        >
          <Box
            sx={{
              width: '100%',
              minHeight: '100vh',
              overflow: 'auto',
              position: 'relative',
              zIndex: 2,
              padding: 0
            }}
            className="furni-scrollbar"
          >
            {children}
          </Box>
        </Box>
      </Box>
    </ThemeProvider>
  );
};

export default AdminLayout;
