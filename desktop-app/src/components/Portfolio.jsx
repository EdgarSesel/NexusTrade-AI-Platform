import React, { useState, useEffect } from 'react';
import { Box, Button, TextField, Paper, Typography, Grid, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import Navbar from './Navbar';
import AddIcon from '@mui/icons-material/Add';
import AnalyticsIcon from '@mui/icons-material/Analytics';

export default function Portfolio() {
  const [rows, setRows] = useState([]);
  const [open, setOpen] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState("");
  
  // Form State
  const [newItem, setNewItem] = useState({ symbol: '', shares: '', avg_price: '' });
  
  const userEmail = localStorage.getItem('userEmail');

  // Columns for the DataGrid
  const columns = [
    { field: 'symbol', headerName: 'Ticker', width: 130 },
    { field: 'shares', headerName: 'Shares', width: 130 },
    { field: 'avg_price', headerName: 'Avg Price ($)', width: 130 },
    { 
      field: 'total', 
      headerName: 'Total Value', 
      width: 150,
      valueGetter: (value, row) => `$${row.shares * row.avg_price}`
    },
    {
      field: 'action',
      headerName: 'Action',
      width: 120,
      renderCell: (params) => (
        <Button color="error" size="small" onClick={() => handleDelete(params.row.id)}>Sell</Button>
      )
    }
  ];

  useEffect(() => {
    fetchPortfolio();
  }, []);

  const fetchPortfolio = async () => {
    const res = await fetch(`http://127.0.0.1:8000/portfolio/${userEmail}`);
    const data = await res.json();
    setRows(data);
  };

  const handleAdd = async () => {
    await fetch('http://127.0.0.1:8000/portfolio/add', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...newItem, email: userEmail })
    });
    setOpen(false);
    fetchPortfolio();
  };

  const handleDelete = async (id) => {
    await fetch(`http://127.0.0.1:8000/portfolio/${id}`, { method: 'DELETE' });
    fetchPortfolio();
  };

  const runAnalysis = async () => {
    setAiAnalysis("Analyzing portfolio composition...");
    const res = await fetch('http://127.0.0.1:8000/portfolio/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: userEmail })
    });
    const data = await res.json();
    setAiAnalysis(data.response);
  };

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      <Navbar />
      
      <Box sx={{ p: 4, flexGrow: 1 }}>
        <Box display="flex" justifyContent="space-between" mb={3}>
            <Typography variant="h4" color="white" fontWeight="bold">My Holdings</Typography>
            <Box>
                <Button variant="contained" startIcon={<AnalyticsIcon />} onClick={runAnalysis} sx={{ mr: 2, bgcolor: 'secondary.main' }}>
                    AI Risk Audit
                </Button>
                <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpen(true)}>
                    Add Position
                </Button>
            </Box>
        </Box>

        {/* AI Insight Box */}
        {aiAnalysis && (
            <Paper sx={{ p: 2, mb: 3, bgcolor: 'rgba(16, 185, 129, 0.1)', border: '1px solid #10b981', color: '#10b981' }}>
                <Typography variant="subtitle2" fontWeight="bold">Llama 3.2 Risk Assessment:</Typography>
                <Typography variant="body1">{aiAnalysis}</Typography>
            </Paper>
        )}

        {/* Data Grid */}
        <Paper sx={{ height: 400, width: '100%', bgcolor: 'background.paper' }}>
          <DataGrid
            rows={rows}
            columns={columns}
            pageSize={5}
            rowsPerPageOptions={[5]}
            checkboxSelection
            sx={{ color: 'white', border: 'none' }}
          />
        </Paper>
      </Box>

      {/* Add Stock Modal */}
      <Dialog open={open} onClose={() => setOpen(false)}>
        <DialogTitle>Add New Position</DialogTitle>
        <DialogContent>
            <TextField label="Symbol (e.g. NVDA)" fullWidth margin="dense" onChange={(e) => setNewItem({...newItem, symbol: e.target.value})} />
            <TextField label="Shares" type="number" fullWidth margin="dense" onChange={(e) => setNewItem({...newItem, shares: e.target.value})} />
            <TextField label="Avg Price" type="number" fullWidth margin="dense" onChange={(e) => setNewItem({...newItem, avg_price: e.target.value})} />
        </DialogContent>
        <DialogActions>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleAdd}>Confirm Trade</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}