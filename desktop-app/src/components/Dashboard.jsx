import React, { useState, useEffect } from 'react';
import { Box, Paper, Typography, TextField, IconButton, Grid, Chip } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import Navbar from './Navbar';

export default function Dashboard() {
  const [marketData, setMarketData] = useState({ price: 0, change: 0 });
  const [messages, setMessages] = useState([
    { sender: 'ai', text: 'Market connection established. How can I help you analyze the ticker today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  // 1. Auto-fetch market data every 5 seconds (Real-time feel)
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('http://127.0.0.1:8000/market-data');
        const data = await res.json();
        setMarketData(data);
      } catch (e) { console.error("Market Data Error"); }
    };
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  // 2. Handle Chat
  const handleSend = async () => {
    if (!input.trim()) return;
    
    // Add User Message
    const userMsg = { sender: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      // Call Python Backend
      const res = await fetch('http://127.0.0.1:8000/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg.text })
      });
      const data = await res.json();
      
      // Add AI Response
      setMessages(prev => [...prev, { sender: 'ai', text: data.response }]);
    } catch (err) {
      setMessages(prev => [...prev, { sender: 'ai', text: "Error connecting to Neural Engine." }]);
    }
    setLoading(false);
  };

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      <Navbar />

      {/* Market Ticker Bar */}
      <Box sx={{ p: 2, borderBottom: '1px solid #334155', display: 'flex', gap: 3, alignItems: 'center' }}>
        <Chip label="AAPL" color="primary" />
        <Typography variant="h5" fontWeight="bold">${marketData.price}</Typography>
        <Typography 
          variant="body1" 
          color={marketData.change >= 0 ? '#10b981' : '#ef4444'}
          fontWeight="bold"
        >
          {marketData.change > 0 ? '+' : ''}{marketData.change}%
        </Typography>
        <Typography variant="caption" color="text.secondary">REAL-TIME DATA STREAM</Typography>
      </Box>

      {/* Chat Area */}
      <Box sx={{ flexGrow: 1, p: 3, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {messages.map((msg, index) => (
          <Box 
            key={index} 
            sx={{ 
              alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
              maxWidth: '70%'
            }}
          >
            <Paper sx={{ 
              p: 2, 
              bgcolor: msg.sender === 'user' ? 'primary.main' : 'background.paper',
              color: msg.sender === 'user' ? 'white' : 'text.primary',
              borderRadius: 2
            }}>
              <Typography variant="body1">{msg.text}</Typography>
            </Paper>
            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block', textAlign: msg.sender === 'user' ? 'right' : 'left' }}>
              {msg.sender === 'user' ? 'You' : 'Llama 3.2'}
            </Typography>
          </Box>
        ))}
        {loading && <Typography variant="caption" sx={{ ml: 2, color: 'primary.main' }}>AI is typing...</Typography>}
      </Box>

      {/* Input Area */}
      <Box sx={{ p: 2, bgcolor: 'background.paper', borderTop: '1px solid #334155' }}>
        <Grid container spacing={2}>
          <Grid item xs>
            <TextField 
              fullWidth 
              placeholder="Ask the AI Analyst about market trends..." 
              variant="outlined" 
              size="small"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              disabled={loading}
            />
          </Grid>
          <Grid item>
            <IconButton color="primary" onClick={handleSend} disabled={loading}>
              <SendIcon />
            </IconButton>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
}