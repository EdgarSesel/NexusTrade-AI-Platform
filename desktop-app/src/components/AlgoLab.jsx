import React, { useState } from 'react';
import { 
  Box, Paper, Typography, TextField, Button, Slider, CircularProgress 
} from '@mui/material';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend 
} from 'recharts';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import Navbar from './Navbar';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import InfoIcon from '@mui/icons-material/Info';
import AutoModeIcon from '@mui/icons-material/AutoMode';
import { Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';

export default function AlgoLab() {
  const [config, setConfig] = useState({
    ticker: 'SIDE', 
    initial_capital: 10000,
    short_window: 10,
    long_window: 50
  });
  
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [optOpen, setOptOpen] = useState(false);
  const [optData, setOptData] = useState(null);
  const [optimizing, setOptimizing] = useState(false);

  const runOptimization = async () => {
  setOptimizing(true);
  setOptOpen(true); // Open modal immediately
  try {
    const res = await fetch('http://127.0.0.1:8000/backtest/optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticker: config.ticker, initial_capital: config.initial_capital })
    });
    const data = await res.json();
    setOptData(data);
  } catch (e) {
    alert("Optimization failed");
  }
  setOptimizing(false);
};

const applyBestParams = () => {
    if (optData) {
        setConfig({
            ...config, 
            short_window: optData.best_params.short,
            long_window: optData.best_params.long
        });
        setOptOpen(false);
    }
};

  const runBacktest = async () => {
    setLoading(true);
    try {
      console.log("Sending request to backend...");
      const res = await fetch('http://127.0.0.1:8000/backtest/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });
      const data = await res.json();
      console.log("Data received:", data);
      setResult(data);
    } catch (e) {
      console.error(e);
      alert("Simulation Failed. Check console for details.");
    }
    setLoading(false);
  };

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default', color: 'white' }}>
      <Navbar />
      
      {/* FLEX CONTAINER: Guarantees Side-by-Side Layout */}
      <Box sx={{ display: 'flex', flexGrow: 1, overflow: 'hidden', p: 3, gap: 3 }}>
        
        {/* LEFT SIDEBAR (Fixed Width) */}
        <Box sx={{ width: 320, flexShrink: 0, display: 'flex', flexDirection: 'column' }}>
          <Paper sx={{ p: 3, flexGrow: 1, bgcolor: 'background.paper', overflowY: 'auto' }}>
            <Typography variant="h6" color="primary" gutterBottom fontWeight="bold">Strategy Config</Typography>
            
            <TextField 
              label="Ticker Symbol" 
              fullWidth margin="normal" variant="filled"
              value={config.ticker}
              onChange={(e) => setConfig({...config, ticker: e.target.value})}
              InputProps={{ disableUnderline: true, style: { borderRadius: 8 } }}
            />
            
            <TextField 
              label="Initial Capital ($)" 
              type="number" fullWidth margin="normal" variant="filled"
              value={config.initial_capital}
              onChange={(e) => setConfig({...config, initial_capital: e.target.value})}
              InputProps={{ disableUnderline: true, style: { borderRadius: 8 } }}
            />

            <Box sx={{ mt: 3 }}>
                <Typography gutterBottom variant="body2" color="text.secondary">
                Short MA Window ({config.short_window} days)
                </Typography>
                <Slider 
                value={config.short_window} min={5} max={50}
                onChange={(e, v) => setConfig({...config, short_window: v})} 
                sx={{ mb: 2 }}
                />

                <Typography gutterBottom variant="body2" color="text.secondary">
                Long MA Window ({config.long_window} days)
                </Typography>
                <Slider 
                value={config.long_window} min={50} max={200}
                onChange={(e, v) => setConfig({...config, long_window: v})} 
                />
            </Box>

            <Button 
              variant="contained" 
              fullWidth 
              size="large"
              startIcon={loading ? <CircularProgress size={20} color="inherit"/> : <PlayArrowIcon />}
              onClick={runBacktest}
              sx={{ mt: 4, py: 1.5 }}
              disabled={loading}
            >
              {loading ? "Simulating..." : "Run Backtest"}
            </Button>
            <Button 
              variant="outlined" 
              fullWidth 
              size="large"
              startIcon={<AutoModeIcon />}
              onClick={runOptimization}
              sx={{ mt: 2, py: 1.5, borderColor: '#8b5cf6', color: '#8b5cf6' }}
            >
          Auto-Optimize
          </Button>
          </Paper>
        </Box>

        {/* RIGHT CONTENT (Takes remaining space) */}
        <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto', pr: 1 }}>
            
            {result ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, pb: 4 }}>
                    
                    {/* 1. SCENARIO BANNER */}
                    <Paper sx={{ p: 2, bgcolor: 'rgba(59, 130, 246, 0.1)', border: '1px solid #3b82f6', display: 'flex', alignItems: 'center', gap: 2 }}>
                        <InfoIcon color="primary" />
                        <Box>
                            <Typography variant="subtitle2" color="primary" fontWeight="bold">MARKET CONDITION DETECTED</Typography>
                            <Typography variant="body1">{result.stats.scenario}</Typography>
                        </Box>
                    </Paper>

                    {/* 2. METRIC CARDS */}
                    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 2 }}>
                        <MetricCard label="Total Return" value={`${result.stats.return_pct}%`} color={result.stats.return_pct >= 0 ? '#10b981' : '#ef4444'} />
                        <MetricCard label="Alpha (vs Market)" value={`${result.stats.alpha > 0 ? '+' : ''}${result.stats.alpha}%`} color={result.stats.alpha >= 0 ? '#10b981' : '#ef4444'} />
                        <MetricCard label="Max Drawdown" value={`-${result.stats.max_drawdown}%`} color="#f59e0b" />
                        <MetricCard label="Total Trades" value={result.stats.total_trades} color="white" />
                    </Box>

                    {/* 3. CHART */}
                    <Paper sx={{ p: 2, bgcolor: '#1e293b', height: 450, borderRadius: 2 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={result.chart_data}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                <XAxis dataKey="date" stroke="#94a3b8" tick={{fontSize: 12}} minTickGap={30}/>
                                <YAxis stroke="#94a3b8" domain={['auto', 'auto']} />
                                <Tooltip 
                                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }}
                                    itemStyle={{ color: '#e2e8f0' }}
                                />
                                <Legend verticalAlign="top" height={36}/>
                                <Line type="monotone" dataKey="strategy" stroke="#3b82f6" strokeWidth={3} name="My Strategy ($)" dot={false} activeDot={{ r: 8 }} />
                                <Line type="monotone" dataKey="market" stroke="#64748b" strokeWidth={2} strokeDasharray="5 5" name="Market Benchmark ($)" dot={false} />
                            </LineChart>
                        </ResponsiveContainer>
                    </Paper>

                    {/* 4. AI ANALYST VERDICT */}
                    <Paper sx={{ p: 3, bgcolor: 'background.paper', borderLeft: '4px solid #8b5cf6', boxShadow: 3 }}>
                        <Box display="flex" alignItems="center" gap={1} mb={1}>
                            <SmartToyIcon sx={{ color: '#8b5cf6' }} />
                            <Typography variant="subtitle1" fontWeight="bold" color="#8b5cf6">
                                Llama 3.2 Strategy Audit
                            </Typography>
                        </Box>
                        <Typography variant="body1" sx={{ lineHeight: 1.6, color: '#e2e8f0' }}>
                            {result.ai_analysis}
                        </Typography>
                    </Paper>

                </Box>
            ) : (
                <Box sx={{ 
                    height: '100%', display: 'flex', flexDirection: 'column', 
                    justifyContent: 'center', alignItems: 'center', 
                    bgcolor: 'rgba(30, 41, 59, 0.5)', borderRadius: 4, border: '2px dashed #334155' 
                }}>
                    <TrendingUpIcon sx={{ fontSize: 80, color: '#475569', mb: 2, opacity: 0.5 }} />
                    <Typography variant="h5" color="text.secondary" fontWeight="bold">Ready to Simulate</Typography>
                    <Typography variant="body1" color="text.secondary">Configure your parameters on the left to begin.</Typography>
                </Box>
            )}
        </Box>
      </Box>
      {/* OPTIMIZATION MODAL */}
<Dialog 
    open={optOpen} 
    onClose={() => setOptOpen(false)}
    PaperProps={{ sx: { bgcolor: '#1e293b', color: 'white', minWidth: 500 } }}
>
    <DialogTitle sx={{ borderBottom: '1px solid #334155', display: 'flex', alignItems: 'center', gap: 1 }}>
        <AutoModeIcon sx={{ color: '#8b5cf6' }}/> Strategy Optimizer (Grid Search)
    </DialogTitle>
    <DialogContent sx={{ mt: 2, textAlign: 'center' }}>
        {optimizing ? (
            <Box py={4}>
                <CircularProgress sx={{ color: '#8b5cf6' }} />
                <Typography mt={2}>Running multi-thread simulations...</Typography>
            </Box>
        ) : optData ? (
            <Box>
                <Typography color="text.secondary" gutterBottom>
                    Found optimal parameters for <b>{config.ticker}</b>:
                </Typography>
                <Box sx={{ my: 2, p: 2, bgcolor: 'rgba(16, 185, 129, 0.1)', border: '1px solid #10b981', borderRadius: 2 }}>
                    <Typography variant="h4" color="#10b981" fontWeight="bold">
                        {optData.best_params.return}% Return
                    </Typography>
                    <Typography>
                        Short: <b>{optData.best_params.short}</b> | Long: <b>{optData.best_params.long}</b>
                    </Typography>
                </Box>

                {/* HEATMAP VISUALIZATION */}
                <Typography variant="caption" display="block" align="left" mb={1}>Performance Heatmap (Short vs Long Window)</Typography>
                <Box sx={{ display: 'grid', gap: 0.5 }}>
                    {/* Header Row (Long Windows) */}
                    <Box sx={{ display: 'grid', gridTemplateColumns: `50px repeat(${optData.x_labels.length}, 1fr)` }}>
                        <Box></Box>
                        {optData.x_labels.map(l => <Typography key={l} variant="caption">{l}</Typography>)}
                    </Box>
                    {/* Data Rows */}
                    {optData.heatmap.map((row, i) => (
                        <Box key={i} sx={{ display: 'grid', gridTemplateColumns: `50px repeat(${row.results.length}, 1fr)`, alignItems: 'center' }}>
                            <Typography variant="caption" sx={{ fontWeight: 'bold' }}>{row.short}</Typography>
                            {row.results.map((val, j) => (
                                <Box 
                                    key={j}
                                    sx={{ 
                                        height: 30, 
                                        bgcolor: val === null ? 'transparent' : val > 0 ? `rgba(16, 185, 129, ${Math.min(val/50, 1)})` : `rgba(239, 68, 68, ${Math.min(Math.abs(val)/20, 1)})`,
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        borderRadius: 0.5,
                                        border: val === optData.best_params.return ? '2px solid white' : 'none'
                                    }}
                                >
                                    {val !== null && <Typography variant="caption" sx={{ fontSize: '0.65rem', textShadow: '0px 1px 2px black' }}>{val}%</Typography>}
                                </Box>
                            ))}
                        </Box>
                    ))}
                </Box>
            </Box>
        ) : null}
    </DialogContent>
    <DialogActions sx={{ borderTop: '1px solid #334155', p: 2 }}>
        <Button onClick={() => setOptOpen(false)} sx={{ color: '#94a3b8' }}>Close</Button>
        {!optimizing && (
            <Button variant="contained" onClick={applyBestParams} sx={{ bgcolor: '#8b5cf6', '&:hover': { bgcolor: '#7c3aed' } }}>
                Apply Optimized Settings
            </Button>
        )}
    </DialogActions>
    </Dialog>
    </Box>
  );
}

// Simple Sub-component for clean code
function MetricCard({ label, value, color }) {
    return (
        <Paper sx={{ p: 2, bgcolor: '#1e293b', textAlign: 'center', borderRadius: 2 }}>
            <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 1 }}>
                {label}
            </Typography>
            <Typography variant="h5" fontWeight="bold" color={color} sx={{ mt: 1 }}>
                {value}
            </Typography>
        </Paper>
    );
}