import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box, IconButton } from '@mui/material';
import TerminalIcon from '@mui/icons-material/Terminal';
import LogoutIcon from '@mui/icons-material/Logout';
import { useNavigate } from 'react-router-dom';
import ScienceIcon from '@mui/icons-material/Science';
import NewspaperIcon from '@mui/icons-material/Newspaper';

export default function Navbar() {
  const navigate = useNavigate();
  const userEmail = localStorage.getItem('userEmail') || 'Trader';

  const handleLogout = () => {
    localStorage.removeItem('userEmail');
    navigate('/');
  };

  return (
    <AppBar position="static" color="transparent" elevation={0} sx={{ borderBottom: '1px solid #334155' }}>
      <Toolbar>
        <IconButton edge="start" color="primary" sx={{ mr: 1 }}>
          <TerminalIcon />
        </IconButton>
        <Typography variant="h6" sx={{ flexGrow: 1, color: 'white' }}>
          NexusTrade <span style={{ color: '#94a3b8', fontSize: '0.8em' }}>PRO</span>
        </Typography>
        
        <Box display="flex" alignItems="center" gap={2}>
          <Typography variant="body2" color="text.secondary">
            {userEmail}
          </Typography>
          <Button color="inherit" onClick={() => navigate('/dashboard')}>Market Chat</Button>
          <Button color="inherit" onClick={() => navigate('/portfolio')}>Portfolio</Button>
          <Button 
            startIcon={<ScienceIcon />} 
            onClick={() => navigate('/algolab')}
            sx={{ color: 'white' }}
        >
            Algo Lab
          </Button>
          <Button 
            startIcon={<NewspaperIcon />} 
            onClick={() => navigate('/sentiment')}
            sx={{ color: 'white' }}
        >
            Pulse
          </Button>
          <Button 
            variant="outlined" 
            color="error" 
            size="small" 
            startIcon={<LogoutIcon />} 
            onClick={handleLogout}
          >
            Logout
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
}