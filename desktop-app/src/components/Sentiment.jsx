import React, { useState } from 'react';
import { 
  Box, Grid, Paper, Typography, TextField, Button, Chip, CircularProgress, Link 
} from '@mui/material';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import Navbar from './Navbar';
import NewspaperIcon from '@mui/icons-material/Newspaper';
import PsychologyIcon from '@mui/icons-material/Psychology';
import SearchIcon from '@mui/icons-material/Search';

export default function Sentiment() {
  const [ticker, setTicker] = useState('TSLA');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const analyzeNews = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://127.0.0.1:8000/sentiment/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticker })
      });
      const json = await res.json();
      setData(json);
    } catch (e) {
      alert("Analysis Failed");
    }
    setLoading(false);
  };

  // Helper to get color based on label
  const getSentimentColor = (label) => {
    if (label === 'BULLISH') return '#10b981'; // Green
    if (label === 'BEARISH') return '#ef4444'; // Red
    return '#94a3b8'; // Grey
  };

  // Gauge Data Construction
  const gaugeData = data ? [
    { name: 'Score', value: data.fear_greed_index },
    { name: 'Remaining', value: 100 - data.fear_greed_index }
  ] : [];

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default', color: 'white', overflow: 'hidden' }}>
      <Navbar />
      
      <Box sx={{ p: 3, flexGrow: 1, overflowY: 'auto' }}>
        
        {/* Header / Search */}
        <Box display="flex" gap={2} alignItems="center" mb={4}>
            <NewspaperIcon sx={{ fontSize: 40, color: '#f472b6' }} />
            <Box>
                <Typography variant="h4" fontWeight="bold">Nexus Pulse</Typography>
                <Typography variant="body2" color="text.secondary">AI-Powered NLP News & Sentiment Engine</Typography>
            </Box>
            <Box sx={{ flexGrow: 1 }} />
            <TextField 
                variant="outlined" size="small" label="Ticker" 
                value={ticker} onChange={(e) => setTicker(e.target.value)}
                sx={{ bgcolor: 'background.paper', borderRadius: 1 }}
            />
            <Button 
                variant="contained" startIcon={<SearchIcon />} 
                onClick={analyzeNews} disabled={loading}
                sx={{ bgcolor: '#f472b6', '&:hover': { bgcolor: '#db2777' } }}
            >
                {loading ? "Scanning..." : "Analyze Sentiment"}
            </Button>
        </Box>

        {data && (
            <Grid container spacing={3}>
                
                {/* LEFT: GAUGE & AI */}
                <Grid item xs={12} md={4}>
                    {/* Gauge Chart */}
                    <Paper sx={{ p: 3, bgcolor: '#1e293b', mb: 3, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <Typography variant="h6" gutterBottom>Fear & Greed Index</Typography>
                        <Box sx={{ width: 200, height: 100, position: 'relative' }}>
                            <ResponsiveContainer>
                                <PieChart>
                                    <Pie
                                        data={gaugeData}
                                        cx="50%" cy="100%"
                                        startAngle={180} endAngle={0}
                                        innerRadius={60} outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        <Cell fill={data.fear_greed_index > 50 ? '#10b981' : '#ef4444'} />
                                        <Cell fill="#334155" />
                                    </Pie>
                                </PieChart>
                            </ResponsiveContainer>
                            <Typography 
                                variant="h4" fontWeight="bold" 
                                sx={{ position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)' }}
                            >
                                {data.fear_greed_index}
                            </Typography>
                        </Box>
                        <Typography variant="caption" color="text.secondary" mt={1}>
                            0 = Extreme Fear | 100 = Extreme Greed
                        </Typography>
                    </Paper>

                    {/* AI Summary */}
                    <Paper sx={{ p: 3, bgcolor: 'background.paper', borderLeft: '4px solid #f472b6' }}>
                        <Box display="flex" alignItems="center" gap={1} mb={1}>
                            <PsychologyIcon sx={{ color: '#f472b6' }} />
                            <Typography variant="subtitle1" fontWeight="bold" color="#f472b6">
                                AI News Synthesis
                            </Typography>
                        </Box>
                        <Typography variant="body1" sx={{ lineHeight: 1.6 }}>
                            {data.ai_summary}
                        </Typography>
                    </Paper>
                </Grid>

                {/* RIGHT: NEWS FEED */}
                <Grid item xs={12} md={8}>
                    <Typography variant="h6" gutterBottom>Real-Time News Stream</Typography>
                    <Box display="flex" flexDirection="column" gap={2}>
                        {data.news.map((item, index) => (
                            <Paper key={index} sx={{ p: 2, bgcolor: '#1e293b', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Box>
                                    <Typography variant="subtitle1" fontWeight="bold">
                                        {item.title}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        Source: {item.publisher}
                                    </Typography>
                                </Box>
                                <Box textAlign="right">
                                    <Chip 
                                        label={item.label} 
                                        size="small" 
                                        sx={{ 
                                            bgcolor: getSentimentColor(item.label) + '20', 
                                            color: getSentimentColor(item.label), 
                                            fontWeight: 'bold', mb: 0.5 
                                        }} 
                                    />
                                    <Typography variant="caption" display="block" color="text.secondary">
                                        NLP Score: {item.score}
                                    </Typography>
                                </Box>
                            </Paper>
                        ))}
                    </Box>
                </Grid>
            </Grid>
        )}
      </Box>
    </Box>
  );
}