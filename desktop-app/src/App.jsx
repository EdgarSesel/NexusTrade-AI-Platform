import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { darkTheme } from './theme'; // Import the theme we made in Step 2
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Portfolio from './components/Portfolio';
import AlgoLab from './components/AlgoLab';
import Sentiment from './components/Sentiment';

function App() {
  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline /> {/* Normalizes CSS and applies Dark Background */}
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/portfolio" element={<Portfolio />} />
          <Route path="/algolab" element={<AlgoLab />} />
          <Route path="/sentiment" element={<Sentiment />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}
export default App;