import React, { useState } from 'react';
import { 
  Box, 
  Button, 
  TextField, 
  Typography, 
  Paper, 
  Alert, 
  Snackbar,
  CircularProgress
} from '@mui/material';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  // State Management
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Notification State (Snackbar)
  const [toast, setToast] = useState({ 
    open: false, 
    msg: '', 
    severity: 'info' // 'success' | 'error' | 'info'
  });

  const navigate = useNavigate();

  // Helper to show notifications
  const showToast = (msg, severity = 'error') => {
    setToast({ open: true, msg, severity });
  };

  const handleCloseToast = () => {
    setToast({ ...toast, open: false });
  };

  // Client-Side Validation
  const validateInput = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showToast("Please enter a valid email address.", "warning");
      return false;
    }
    if (password.length < 6) {
      showToast("Password must be at least 6 characters long.", "warning");
      return false;
    }
    return true;
  };

  const handleAuth = async () => {
    if (!validateInput()) return;

    setLoading(true);
    const endpoint = isRegister ? '/register' : '/login';

    try {
      // Direct IP connection to bypass potential localhost resolution issues
      const res = await fetch(`http://127.0.0.1:8000${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();

      if (!res.ok) {
        // Handle Pydantic validation errors (Arrays) or simple strings
        const errorMessage = data.detail && Array.isArray(data.detail) 
          ? data.detail[0].msg 
          : data.detail || "Authentication failed";
        throw new Error(errorMessage);
      }

      if (isRegister) {
        // Registration Success Flow
        showToast("Registration successful! Please log in.", "success");
        setIsRegister(false); // Switch back to login screen
        setPassword(''); // Clear password for security
      } else {
        // Login Success Flow
        localStorage.setItem('userEmail', email); // Save user for Navbar
        navigate('/dashboard');
      }

    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box 
      display="flex" 
      justifyContent="center" 
      alignItems="center" 
      minHeight="100vh" 
      bgcolor="background.default"
    >
      <Paper 
        elevation={6} 
        sx={{ 
          p: 4, 
          width: 400, 
          bgcolor: 'background.paper', 
          borderRadius: 3 
        }}
      >
        <Typography variant="h5" color="primary" align="center" gutterBottom fontWeight="bold">
          NexusTrade {isRegister ? "Register" : "Portal"}
        </Typography>
        
        <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 3 }}>
          {isRegister ? "Create your institutional account" : "Secure access for authorized personnel"}
        </Typography>

        <TextField 
          fullWidth 
          label="Email Address" 
          variant="filled" 
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          sx={{ mb: 2 }}
          InputProps={{ disableUnderline: true, style: { borderRadius: 8 } }}
        />
        
        <TextField 
          fullWidth 
          label="Password" 
          type="password" 
          variant="filled" 
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleAuth()}
          sx={{ mb: 3 }}
          InputProps={{ disableUnderline: true, style: { borderRadius: 8 } }}
        />

        <Button 
          fullWidth 
          variant="contained" 
          size="large" 
          onClick={handleAuth}
          disabled={loading}
          sx={{ py: 1.5, mb: 2, fontSize: '1rem' }}
        >
          {loading ? <CircularProgress size={24} color="inherit" /> : (isRegister ? "Create Account" : "Access Terminal")}
        </Button>

        <Button 
          fullWidth 
          variant="text" 
          onClick={() => setIsRegister(!isRegister)}
          sx={{ textTransform: 'none', color: 'text.secondary' }}
        >
          {isRegister ? "Already have an account? Log in" : "Need an account? Register"}
        </Button>
      </Paper>

      {/* Professional Notification System */}
      <Snackbar 
        open={toast.open} 
        autoHideDuration={6000} 
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert 
          onClose={handleCloseToast} 
          severity={toast.severity} 
          variant="filled" 
          sx={{ width: '100%', boxShadow: 3 }}
        >
          {toast.msg}
        </Alert>
      </Snackbar>
    </Box>
  );
}